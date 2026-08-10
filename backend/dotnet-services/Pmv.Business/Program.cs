using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Pmv.Business;
using Pmv.Shared;
using ServiceProvider = Pmv.Shared.ServiceProvider;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls("http://localhost:8082");
var connectionString = builder.Configuration.GetConnectionString("PickMyVenue")
    ?? throw new InvalidOperationException("ConnectionStrings:PickMyVenue is required.");
builder.Services.AddDbContext<PmvDbContext>(options => options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString)));
builder.Services.AddSingleton<JwtService>();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => { options.MapInboundClaims = false; options.TokenValidationParameters = new JwtService(builder.Configuration).ValidationParameters; });
builder.Services.AddAuthorization();
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var app = builder.Build();
app.UseExceptionHandler(errorApp => errorApp.Run(async context =>
{
    var exception = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerFeature>()?.Error;
    app.Logger.LogError(exception, "Unhandled request failure for {Method} {Path}", context.Request.Method, context.Request.Path);
    context.Response.StatusCode = StatusCodes.Status500InternalServerError;
    await context.Response.WriteAsJsonAsync(new { message = "The request could not be completed. Please try again." });
}));
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
var uploadsPath = Path.Combine(app.Environment.ContentRootPath, "wwwroot", "uploads");
Directory.CreateDirectory(uploadsPath);
app.UseStaticFiles();
using (var scope = app.Services.CreateScope()) await DatabaseSeeder.SeedAsync(scope.ServiceProvider.GetRequiredService<PmvDbContext>());

var users = app.MapGroup("/api/users").RequireAuthorization();
users.MapGet("", async (HttpContext context, PmvDbContext db) =>
    context.User.IsInRole("ADMIN") ? Results.Ok((await db.Users.AsNoTracking().ToListAsync()).Select(PublicUser)) : Results.Forbid());
users.MapGet("/{id:int}", async (int id, HttpContext context, PmvDbContext db) =>
{
    if (!await OwnsUser(context, id, db)) return Results.Forbid();
    var user = await db.Users.FindAsync(id);
    return user is null ? Results.NotFound(new { message = "User not found" }) : Results.Ok(PublicUser(user));
});
users.MapPut("/{id:int}", async (int id, User changes, HttpContext context, PmvDbContext db) =>
{
    if (!await OwnsUser(context, id, db)) return Results.Forbid();
    var user = await db.Users.FindAsync(id);
    if (user is null) return Results.NotFound(new { message = "User not found" });
    if (!string.IsNullOrWhiteSpace(changes.email) && await db.Users.AnyAsync(u => u.userid != id && u.email == changes.email.Trim()))
        return Results.Conflict(new { message = "Email address is already registered" });
    user.firstname = changes.firstname?.Trim(); user.lastname = changes.lastname?.Trim(); user.email = changes.email?.Trim(); user.contactnumber = changes.contactnumber?.Trim();
    if (context.User.IsInRole("ADMIN") && changes.roleid is not null) user.roleid = changes.roleid;
    await db.SaveChangesAsync();
    return Results.Ok(PublicUser(user));
});
users.MapDelete("/{id:int}", async (int id, HttpContext context, PmvDbContext db) =>
{
    if (!context.User.IsInRole("ADMIN")) return Results.Forbid();
    var user = await db.Users.FindAsync(id);
    if (user is null) return Results.NotFound(new { message = "User not found" });
    db.Users.Remove(user); await db.SaveChangesAsync(); return Results.NoContent();
});

var venues = app.MapGroup("/api/venues");
venues.MapGet("", async (PmvDbContext db) => await VenueList(db));
venues.MapGet("/{id:int}", async (int id, PmvDbContext db) => await db.Venues.AsNoTracking().FirstOrDefaultAsync(v => v.venueid == id) is Venue venue ? Results.Ok(venue) : Results.NotFound(new { message = "Venue not found" }));
venues.MapPost("", async (HttpRequest request, HttpContext context, PmvDbContext db) =>
{
    if (!context.User.IsInRole("VENDOR")) return Results.Forbid();
    var owner = await CurrentUser(context, db); if (owner is null) return Results.Unauthorized();
    var parsed = await VenueForm.ReadAsync(request, uploadsPath, null);
    if (parsed.Error is not null) return Results.BadRequest(new { message = parsed.Error });
    var duplicate = await db.Venues.AnyAsync(v => v.registrationnumber == parsed.Venue!.registrationnumber);
    if (duplicate) return Results.Conflict(new { message = "A venue with this registration number already exists" });
    parsed.Venue!.userid = owner.userid;
    db.Venues.Add(parsed.Venue); await db.SaveChangesAsync();
    return Results.Created($"/api/venues/{parsed.Venue.venueid}", parsed.Venue);
}).RequireAuthorization();
venues.MapPut("/{id:int}", async (int id, HttpRequest request, HttpContext context, PmvDbContext db) =>
{
    if (!context.User.IsInRole("VENDOR")) return Results.Forbid();
    var owner = await CurrentUser(context, db); var existing = await db.Venues.FindAsync(id);
    if (owner is null) return Results.Unauthorized();
    if (existing is null) return Results.NotFound(new { message = "Venue not found" });
    if (existing.userid != owner.userid) return Results.Forbid();
    var parsed = await VenueForm.ReadAsync(request, uploadsPath, existing.imageurl, imageRequired: false);
    if (parsed.Error is not null) return Results.BadRequest(new { message = parsed.Error });
    if (await db.Venues.AnyAsync(v => v.venueid != id && v.registrationnumber == parsed.Venue!.registrationnumber)) return Results.Conflict(new { message = "A venue with this registration number already exists" });
    CopyVenue(parsed.Venue!, existing); await db.SaveChangesAsync(); return Results.Ok(existing);
}).RequireAuthorization();
venues.MapDelete("/{id:int}", async (int id, HttpContext context, PmvDbContext db) =>
{
    if (!context.User.IsInRole("VENDOR")) return Results.Forbid();
    var owner = await CurrentUser(context, db); var venue = await db.Venues.FindAsync(id);
    if (owner is null) return Results.Unauthorized();
    if (venue is null) return Results.NotFound(new { message = "Venue not found" });
    if (venue.userid != owner.userid) return Results.Forbid();
    if (await db.Bookings.AnyAsync(b => b.venueid == id && b.bookingworkflowstatus != "cancelled" && b.bookingworkflowstatus != "rejected"))
        return Results.Conflict(new { message = "A venue with active bookings cannot be deleted" });
    db.Venues.Remove(venue); await db.SaveChangesAsync(); return Results.NoContent();
}).RequireAuthorization();

app.MapGet("/api/cities", async (PmvDbContext db) => await db.Cities.AsNoTracking().ToListAsync());
app.MapGet("/api/master/cities", async (PmvDbContext db) => await db.Cities.AsNoTracking().ToListAsync());
app.MapGet("/api/states", async (PmvDbContext db) => await db.States.AsNoTracking().ToListAsync());
app.MapGet("/api/master/states", async (PmvDbContext db) => await db.States.AsNoTracking().ToListAsync());
app.MapGet("/api/venuetypes", async (PmvDbContext db) => await db.VenueTypes.AsNoTracking().ToListAsync());
app.MapGet("/api/master/venue-types", async (PmvDbContext db) => await db.VenueTypes.AsNoTracking().ToListAsync());
app.MapGet("/api/timeslots/venue/{id:int}", async (int id, PmvDbContext db) => await db.TimeSlots.Where(s => s.venueid == id).AsNoTracking().ToListAsync());

var reviews = app.MapGroup("/api/reviews");
reviews.MapGet("", async (PmvDbContext db) => await db.Reviews.AsNoTracking().ToListAsync());
reviews.MapGet("/user/{id:int}", async (int id, HttpContext context, PmvDbContext db) => !await OwnsUser(context, id, db) ? Results.Forbid() : Results.Ok(await db.Reviews.Where(r => r.userid == id).AsNoTracking().ToListAsync())).RequireAuthorization();
reviews.MapPost("", async (Review review, HttpContext context, PmvDbContext db) =>
{
    var user = await CurrentUser(context, db); if (user is null) return Results.Unauthorized();
    if (review.venueid is null || !await db.Venues.AnyAsync(v => v.venueid == review.venueid) || review.rating is < 1 or > 5) return Results.BadRequest(new { message = "A valid venue and rating from 1 to 5 are required" });
    review.userid = user.userid; review.reviewdate = DateTime.UtcNow; db.Reviews.Add(review); await db.SaveChangesAsync(); return Results.Created($"/api/reviews/{review.reviewid}", review);
}).RequireAuthorization();

app.MapPost("/api/ai/event-plan", async (AiPlanRequest request, PmvDbContext db) =>
{
    var venues = db.Venues.AsNoTracking().AsQueryable();
    if (!string.IsNullOrWhiteSpace(request.city)) {
        var cityIds = await db.Cities.Where(c => c.cityname == request.city).Select(c => c.cityid).ToListAsync();
        venues = venues.Where(v => cityIds.Contains(v.cityid));
    }
    if (request.budget is > 0) venues = venues.Where(v => v.priceperday <= request.budget);
    if (request.guestCapacity is > 0) venues = venues.Where(v => v.capacity >= request.guestCapacity);
    var matches = await venues.OrderBy(v => v.priceperday).ThenByDescending(v => v.capacity).Take(4).ToListAsync();
    return Results.Ok(new { source = "database-matcher", suggestedVenues = matches, message = matches.Count == 0 ? "No venues match the selected constraints." : "Recommendations are matched against live venue data." });
});

var vendor = app.MapGroup("/api/vendors").RequireAuthorization();
vendor.MapGet("/my-venues", async (HttpContext context, PmvDbContext db) =>
{
    if (!context.User.IsInRole("VENDOR")) return Results.Forbid();
    var owner = await CurrentUser(context, db); return owner is null ? Results.Unauthorized() : Results.Ok(await db.Venues.Where(v => v.userid == owner.userid).AsNoTracking().ToListAsync());
});

var admin = app.MapGroup("/api/admin").RequireAuthorization();
admin.MapGet("/dashboard", async (HttpContext context, PmvDbContext db) =>
{
    if (!context.User.IsInRole("ADMIN")) return Results.Forbid();
    return Results.Ok(new { users = await db.Users.CountAsync(), venues = await db.Venues.CountAsync(), payments = await db.Payments.CountAsync() });
});

app.Run();

static object PublicUser(User user) => new { user.userid, user.username, user.firstname, user.lastname, user.email, user.contactnumber, user.roleid };
static async Task<User?> CurrentUser(HttpContext context, PmvDbContext db) => string.IsNullOrEmpty(context.User.Identity?.Name) ? null : await db.Users.FirstOrDefaultAsync(u => u.username == context.User.Identity.Name);
static async Task<bool> OwnsUser(HttpContext context, int id, PmvDbContext db) => context.User.IsInRole("ADMIN") || (await CurrentUser(context, db))?.userid == id;
static void CopyVenue(Venue source, Venue destination) { destination.venuename = source.venuename; destination.address = source.address; destination.capacity = source.capacity; destination.priceperday = source.priceperday; destination.cityid = source.cityid; destination.venuetypeid = source.venuetypeid; destination.registrationnumber = source.registrationnumber; destination.gstno = source.gstno; destination.imageurl = source.imageurl; }
static async Task<List<object>> VenueList(PmvDbContext db) { var cities = await db.Cities.AsNoTracking().ToDictionaryAsync(c => c.cityid!.Value); var types = await db.VenueTypes.AsNoTracking().ToDictionaryAsync(t => t.venuetypeid!.Value); return (await db.Venues.AsNoTracking().ToListAsync()).Select(v => (object)new { v.venueid, v.venuetypeid, venueTypeName = types.GetValueOrDefault(v.venuetypeid ?? -1)?.venuetypename, v.userid, v.cityid, cityName = cities.GetValueOrDefault(v.cityid ?? -1)?.cityname, v.venuename, v.address, v.capacity, v.priceperday, v.registrationnumber, v.gstno, v.imageurl }).ToList(); }

sealed record VenueFormResult(Venue? Venue, string? Error);
sealed record AiPlanRequest(string? city, decimal? budget, int? guestCapacity, string? eventType);
static class VenueForm
{
    private const long MaxImageBytes = 5 * 1024 * 1024;
    public static async Task<VenueFormResult> ReadAsync(HttpRequest request, string uploadsPath, string? existingImage, bool imageRequired = true)
    {
        if (!request.HasFormContentType) return new(null, "Venue data must be submitted as multipart/form-data.");
        var form = await request.ReadFormAsync();
        var venue = new Venue { venuename = form["venuename"].ToString().Trim(), address = form["address"].ToString().Trim(), registrationnumber = form["registrationnumber"].ToString().Trim(), gstno = form["gstno"].ToString().Trim() };
        if (!int.TryParse(form["capacity"], out var capacity) || capacity is < 10 or > 10000) return new(null, "Guest capacity must be between 10 and 10,000.");
        if (!decimal.TryParse(form["priceperday"], out var price) || price < 1000) return new(null, "Price per day must be at least 1,000.");
        if (!int.TryParse(form["cityid"], out var cityId) || !int.TryParse(form["venuetypeid"], out var typeId)) return new(null, "A valid city and venue type are required.");
        if (venue.venuename?.Length < 3 || venue.address?.Length < 5 || venue.registrationnumber?.Length < 3 || venue.gstno?.Length < 5) return new(null, "Please complete all required venue fields.");
        venue.capacity = capacity; venue.priceperday = price; venue.cityid = cityId; venue.venuetypeid = typeId; venue.imageurl = existingImage;
        var file = form.Files.GetFile("image");
        if (file is null || file.Length == 0) return imageRequired ? new(null, "A venue image is required.") : new(venue, null);
        if (file.Length > MaxImageBytes || !IsAcceptedImage(file)) return new(null, "Image must be a JPG, PNG, or WEBP file no larger than 5 MB.");
        var extension = Path.GetExtension(file.FileName).ToLowerInvariant(); var fileName = $"{Guid.NewGuid():N}{extension}";
        await using var output = File.Create(Path.Combine(uploadsPath, fileName)); await file.CopyToAsync(output);
        venue.imageurl = $"/uploads/{fileName}"; return new(venue, null);
    }
    private static bool IsAcceptedImage(IFormFile file) => file.ContentType.ToLowerInvariant() is "image/jpeg" or "image/png" or "image/webp" && Path.GetExtension(file.FileName).ToLowerInvariant() is ".jpg" or ".jpeg" or ".png" or ".webp";
}
