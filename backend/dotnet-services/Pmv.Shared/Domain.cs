using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace Pmv.Shared;

// Property names deliberately match the existing Spring JSON contract and SQL columns.
public class User { public int? userid { get; set; } public string? username { get; set; } public string? password { get; set; } public string? firstname { get; set; } public string? lastname { get; set; } public string? email { get; set; } public string? contactnumber { get; set; } public int? roleid { get; set; } }
public class State { public int? stateid { get; set; } public string? statename { get; set; } }
public class City { public int? cityid { get; set; } public int? stateid { get; set; } public string? cityname { get; set; } }
public class VenueType { public int? venuetypeid { get; set; } public string? venuetypename { get; set; } }
public class Venue { public int? venueid { get; set; } public int? venuetypeid { get; set; } public int? userid { get; set; } public int? cityid { get; set; } public string? venuename { get; set; } public string? address { get; set; } public int? capacity { get; set; } public decimal? priceperday { get; set; } public string? registrationnumber { get; set; } public string? gstno { get; set; } public string? imageurl { get; set; } }
public class TimeSlot { public int? slotid { get; set; } public int? venueid { get; set; } public TimeOnly? starttime { get; set; } public TimeOnly? endtime { get; set; } }
public class Booking { public int? bookingid { get; set; } public int? userid { get; set; } public int? venueid { get; set; } public DateOnly? bookingdate { get; set; } public bool? bookingstatus { get; set; } public string? bookingworkflowstatus { get; set; } public int? slotid { get; set; } }
public class Payment { public int? paymentid { get; set; } public int? bookingid { get; set; } public int? userid { get; set; } public decimal? totalamount { get; set; } public DateOnly? paymentdate { get; set; } }
public class Review { public int? reviewid { get; set; } public int? userid { get; set; } public int? venueid { get; set; } public int? rating { get; set; } public string? reviewtext { get; set; } public DateTime? reviewdate { get; set; } }
public class ServiceType { public int? servicetypeid { get; set; } public string? servicename { get; set; } }
public class ServiceProvider { public int? providerid { get; set; } public string? providername { get; set; } public int? userid { get; set; } public string? gstno { get; set; } public int? cityid { get; set; } }
public class ServiceProviderType { public int? serviceprovidertypeid { get; set; } public int? servicetypeid { get; set; } public int? providerid { get; set; } public decimal? cost { get; set; } }
public class ServiceDetails { public int? servicedetailsid { get; set; } public int? userid { get; set; } public int? bookingid { get; set; } public int? providerid { get; set; } public string? requeststatus { get; set; } }

public class PmvDbContext(DbContextOptions<PmvDbContext> options) : DbContext(options) {
 public DbSet<User> Users => Set<User>(); public DbSet<State> States => Set<State>(); public DbSet<City> Cities => Set<City>(); public DbSet<VenueType> VenueTypes => Set<VenueType>(); public DbSet<Venue> Venues => Set<Venue>(); public DbSet<TimeSlot> TimeSlots => Set<TimeSlot>(); public DbSet<Booking> Bookings => Set<Booking>(); public DbSet<Payment> Payments => Set<Payment>(); public DbSet<Review> Reviews => Set<Review>(); public DbSet<ServiceType> ServiceTypes => Set<ServiceType>(); public DbSet<ServiceProvider> ServiceProviders => Set<ServiceProvider>(); public DbSet<ServiceProviderType> ServiceProviderTypes => Set<ServiceProviderType>(); public DbSet<ServiceDetails> ServiceDetails => Set<ServiceDetails>();
 protected override void OnModelCreating(ModelBuilder b) { foreach(var e in b.Model.GetEntityTypes()) { e.SetTableName(e.ClrType.Name switch { nameof(User)=>"users", nameof(State)=>"state", nameof(City)=>"city", nameof(VenueType)=>"venuetype", nameof(Venue)=>"venue", nameof(TimeSlot)=>"timeslot", nameof(Booking)=>"booking", nameof(Payment)=>"payment", nameof(Review)=>"review", nameof(ServiceType)=>"servicetype", nameof(ServiceProvider)=>"serviceprovider", nameof(ServiceProviderType)=>"serviceprovidertype", _=>"servicedetails" }); var pk=e.ClrType.GetProperties().FirstOrDefault(p=>p.Name.EndsWith("id") && p.Name is not "userid" || (e.ClrType==typeof(User)&&p.Name=="userid")); if(pk!=null) b.Entity(e.ClrType).HasKey(pk.Name); } b.Entity<Venue>().Property(x=>x.priceperday).HasPrecision(10,2); b.Entity<Payment>().Property(x=>x.totalamount).HasPrecision(10,2); b.Entity<ServiceProviderType>().Property(x=>x.cost).HasPrecision(10,2); }
}
public class JwtService(IConfiguration c) { readonly string secret=c["Jwt:Secret"] ?? "PickMyVenueSuperSecretSigningKeyForJWTAuthentication2026SecureKey"; public string Create(string username,string role) { var key=new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret)); return new JwtSecurityTokenHandler().WriteToken(new JwtSecurityToken(claims:[new(ClaimTypes.Name,username),new("role",role)],expires:DateTime.UtcNow.AddDays(1),signingCredentials:new(key,SecurityAlgorithms.HmacSha256))); } public TokenValidationParameters ValidationParameters => new(){ValidateIssuerSigningKey=true,IssuerSigningKey=new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret)),ValidateIssuer=false,ValidateAudience=false,ValidateLifetime=true,NameClaimType=ClaimTypes.Name,RoleClaimType="role",ClockSkew=TimeSpan.Zero}; }
