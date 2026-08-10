using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Pmv.Shared;

var builder=WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls("http://localhost:8083");
var cs=builder.Configuration.GetConnectionString("PickMyVenue");
builder.Services.AddDbContext<PmvDbContext>(o=>o.UseMySql(cs,ServerVersion.AutoDetect(cs)));
builder.Services.AddSingleton<JwtService>();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o=>{o.MapInboundClaims=false;o.TokenValidationParameters=new JwtService(builder.Configuration).ValidationParameters;});
builder.Services.AddAuthorization();
builder.Services.AddCors(o=>o.AddDefaultPolicy(p=>p.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
var app=builder.Build(); app.UseCors(); app.UseAuthentication(); app.UseAuthorization();

var bookings=app.MapGroup("/api/bookings");
bookings.MapGet("",async(PmvDbContext db)=>await Enrich(await db.Bookings.ToListAsync(),db));
bookings.MapGet("/all",async(PmvDbContext db)=>await Enrich(await db.Bookings.ToListAsync(),db));
bookings.MapGet("/user/{id:int}",async(int id,HttpContext ctx,PmvDbContext db)=>{if(!await OwnsUser(ctx,id,db))return Results.Forbid();return Results.Ok(await Enrich(await db.Bookings.Where(x=>x.userid==id).ToListAsync(),db));}).RequireAuthorization();
bookings.MapGet("/my-bookings",async(HttpContext ctx,PmvDbContext db)=>{var user=await CurrentUser(ctx,db);return user is null?Results.Unauthorized():Results.Ok(await Enrich(await db.Bookings.Where(x=>x.userid==user.userid).ToListAsync(),db));}).RequireAuthorization();
bookings.MapGet("/vendor",async(HttpContext ctx,PmvDbContext db)=>{if(!ctx.User.IsInRole("VENDOR"))return Results.Forbid();var user=await CurrentUser(ctx,db);var venueIds=await db.Venues.Where(v=>v.userid==user!.userid).Select(v=>v.venueid).ToListAsync();return Results.Ok(await Enrich(await db.Bookings.Where(b=>b.venueid!=null&&venueIds.Contains(b.venueid)).ToListAsync(),db));}).RequireAuthorization();
bookings.MapGet("/{id:int}",async(int id,HttpContext ctx,PmvDbContext db)=>{var b=await db.Bookings.FindAsync(id);if(b is null)return Results.NotFound(new{message=$"Booking not found with id {id}"});if(!await CanAccessBooking(ctx,b,db))return Results.Forbid();return Results.Ok((await Enrich([b],db))[0]);}).RequireAuthorization();
bookings.MapPost("",async(CreateBookingRequest request,HttpContext ctx,PmvDbContext db)=>{
    var user=await CurrentUser(ctx,db); if(user is null)return Results.Unauthorized();
    if(request.venueid is null||request.slotid is null||request.bookingdate is null)return Results.BadRequest(new{message="Venue, booking date, and time slot are required"});
    if(request.bookingdate<DateOnly.FromDateTime(DateTime.Today))return Results.BadRequest(new{message="Booking date must be today or in the future"});
    var venue=await db.Venues.FindAsync(request.venueid);if(venue is null)return Results.NotFound(new{message="Venue not found"});
    if(!await db.TimeSlots.AnyAsync(s=>s.slotid==request.slotid&&s.venueid==request.venueid))return Results.BadRequest(new{message="Selected time slot does not belong to this venue"});
    await using var transaction=await db.Database.BeginTransactionAsync();
    var unavailable=await db.Bookings.AnyAsync(b=>b.venueid==request.venueid&&b.slotid==request.slotid&&b.bookingdate==request.bookingdate&&b.bookingstatus==true&&b.bookingworkflowstatus!="rejected"&&b.bookingworkflowstatus!="cancelled");
    if(unavailable)return Results.Conflict(new{message="This venue is already booked for the selected date and time slot"});
    var booking=new Booking {userid=user.userid,venueid=request.venueid,slotid=request.slotid,bookingdate=request.bookingdate,bookingstatus=true,bookingworkflowstatus="pending"};
    db.Bookings.Add(booking);await db.SaveChangesAsync();
    if(request.totalamount is > 0){db.Payments.Add(new Payment {bookingid=booking.bookingid,userid=user.userid,totalamount=request.totalamount,paymentdate=DateOnly.FromDateTime(DateTime.Today)});await db.SaveChangesAsync();}
    await transaction.CommitAsync();return Results.Created($"/api/bookings/{booking.bookingid}",booking);
}).RequireAuthorization();
bookings.MapPut("/{id:int}/cancel",async(int id,HttpContext ctx,PmvDbContext db)=>{var b=await db.Bookings.FindAsync(id);if(b is null)return Results.NotFound();if(!await OwnsUser(ctx,b.userid,db))return Results.Forbid();if(b.bookingdate<DateOnly.FromDateTime(DateTime.Today))return Results.BadRequest(new{message="Past bookings cannot be cancelled"});if(b.bookingworkflowstatus is "completed" or "cancelled")return Results.BadRequest(new{message="This booking cannot be cancelled"});b.bookingstatus=false;b.bookingworkflowstatus="cancelled";await db.SaveChangesAsync();return Results.Ok(b);}).RequireAuthorization();
bookings.MapPut("/{id:int}/vendor-status",async(int id,StatusRequest request,HttpContext ctx,PmvDbContext db)=>{if(!ctx.User.IsInRole("VENDOR"))return Results.Forbid();if(request.status is not("accepted" or "rejected"))return Results.BadRequest(new{message="Vendor status must be accepted or rejected"});var b=await db.Bookings.FindAsync(id);if(b is null)return Results.NotFound();var vendor=await CurrentUser(ctx,db);if(!await db.Venues.AnyAsync(v=>v.venueid==b.venueid&&v.userid==vendor!.userid))return Results.Forbid();if(b.bookingworkflowstatus!="pending")return Results.BadRequest(new{message="Only pending bookings can be handled"});b.bookingworkflowstatus=request.status;b.bookingstatus=request.status=="accepted";await db.SaveChangesAsync();return Results.Ok(b);}).RequireAuthorization();
bookings.MapPut("/{id:int}/admin-status",async(int id,StatusRequest request,HttpContext ctx,PmvDbContext db)=>{if(!ctx.User.IsInRole("ADMIN"))return Results.Forbid();if(request.status is not("accepted" or "rejected" or "completed"))return Results.BadRequest(new{message="Invalid admin booking status"});var b=await db.Bookings.FindAsync(id);if(b is null)return Results.NotFound();b.bookingworkflowstatus=request.status;b.bookingstatus=request.status!="rejected";await db.SaveChangesAsync();return Results.Ok(b);}).RequireAuthorization();

var payments=app.MapGroup("/api/payments");
payments.MapGet("",async(HttpContext c,PmvDbContext db)=>!c.User.IsInRole("ADMIN")?Results.Forbid():Results.Ok(await db.Payments.ToListAsync())).RequireAuthorization();
payments.MapGet("/booking/{id:int}",async(int id,HttpContext c,PmvDbContext db)=>{var booking=await db.Bookings.FindAsync(id);if(booking is null)return Results.NotFound();if(!await CanAccessBooking(c,booking,db))return Results.Forbid();return Results.Ok(await db.Payments.Where(p=>p.bookingid==id).ToListAsync());}).RequireAuthorization();
payments.MapPost("",async(Payment p,HttpContext c,PmvDbContext db)=>{
    var user=await CurrentUser(c,db);if(user is null)return Results.Unauthorized();
    var booking=await db.Bookings.FindAsync(p.bookingid);if(booking is null||booking.userid!=user.userid)return Results.Forbid();
    if(booking.bookingworkflowstatus is "cancelled" or "rejected")return Results.BadRequest(new{message="A cancelled or rejected booking cannot be paid."});
    if(await db.Payments.AnyAsync(x=>x.bookingid==booking.bookingid))return Results.Conflict(new{message="A payment already exists for this booking."});
    var venue=await db.Venues.FindAsync(booking.venueid);if(venue?.priceperday is null)return Results.BadRequest(new{message="The venue price is unavailable."});
    p.userid=user.userid;p.totalamount=decimal.Round(venue.priceperday.Value*1.18m,2);p.paymentdate=DateOnly.FromDateTime(DateTime.Today);
    db.Payments.Add(p);await db.SaveChangesAsync();return Results.Created($"/api/payments/{p.paymentid}",p);
}).RequireAuthorization();
app.Run();

static async Task<User?> CurrentUser(HttpContext c,PmvDbContext db)=>string.IsNullOrWhiteSpace(c.User.Identity?.Name)?null:await db.Users.FirstOrDefaultAsync(u=>u.username==c.User.Identity!.Name);
static async Task<bool> OwnsUser(HttpContext c,int? userId,PmvDbContext db)=>c.User.IsInRole("ADMIN")||(await CurrentUser(c,db))?.userid==userId;
static async Task<bool> CanAccessBooking(HttpContext c,Booking b,PmvDbContext db){if(await OwnsUser(c,b.userid,db))return true;if(!c.User.IsInRole("VENDOR"))return false;var u=await CurrentUser(c,db);return await db.Venues.AnyAsync(v=>v.venueid==b.venueid&&v.userid==u!.userid);}
static async Task<List<Dictionary<string,object?>>> Enrich(List<Booking> bookings,PmvDbContext db){var venues=await db.Venues.ToListAsync();var payments=await db.Payments.ToListAsync();return bookings.Select(b=>{var p=payments.FirstOrDefault(x=>x.bookingid==b.bookingid);return new Dictionary<string,object?>{{"bookingid",b.bookingid},{"userid",b.userid},{"venueid",b.venueid},{"bookingdate",b.bookingdate},{"bookingstatus",b.bookingstatus},{"bookingworkflowstatus",b.bookingworkflowstatus},{"slotid",b.slotid},{"venue",venues.FirstOrDefault(v=>v.venueid==b.venueid)},{"totalamount",p?.totalamount},{"paymentid",p?.paymentid},{"paymentdate",p?.paymentdate}};}).ToList();}
record CreateBookingRequest(int? venueid,DateOnly? bookingdate,int? slotid,decimal? totalamount);
record StatusRequest(string? status);
