using Microsoft.EntityFrameworkCore;
using Pmv.Shared;
using ServiceProvider = Pmv.Shared.ServiceProvider;

namespace Pmv.Business;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(PmvDbContext db)
    {
        // This is additive: it leaves the legacy boolean bookingstatus intact for the React client.
        if (!await ColumnExistsAsync(db, "booking", "bookingworkflowstatus"))
            await db.Database.ExecuteSqlRawAsync("ALTER TABLE booking ADD COLUMN bookingworkflowstatus VARCHAR(30) NOT NULL DEFAULT 'pending'");
        if (!await ColumnExistsAsync(db, "payment", "userid"))
            await db.Database.ExecuteSqlRawAsync("ALTER TABLE payment ADD COLUMN userid INT NULL");
        if (!await IndexExistsAsync(db, "venue", "ux_venue_registrationnumber"))
            await db.Database.ExecuteSqlRawAsync("CREATE UNIQUE INDEX ux_venue_registrationnumber ON venue (registrationnumber)");

        var accounts = new[] {
            ("admin", "admin123", 1, "System", "Admin", "admin@pickmyvenue.local", "9000000001"),
            ("vender12", "vender123", 3, "Venue", "Owner", "vender12@pickmyvenue.local", "9000000002"),
            ("provider", "provider123", 4, "Service", "Provider", "provider@pickmyvenue.local", "9000000003"),
            ("customer1", "user123", 2, "Event", "Customer", "customer1@pickmyvenue.local", "9000000004")
        };
        foreach (var a in accounts)
            if (!await db.Users.AnyAsync(u => u.username == a.Item1))
                db.Users.Add(new User { username=a.Item1, password=BCrypt.Net.BCrypt.HashPassword(a.Item2), roleid=a.Item3, firstname=a.Item4, lastname=a.Item5, email=a.Item6, contactnumber=a.Item7 });
        await db.SaveChangesAsync();

        var states = new[] { "Maharashtra", "Karnataka", "Delhi", "Gujarat", "Rajasthan", "Tamil Nadu" };
        foreach (var name in states) if (!await db.States.AnyAsync(s => s.statename == name)) db.States.Add(new State { statename=name });
        await db.SaveChangesAsync();
        var stateIds = (await db.States.ToListAsync()).ToDictionary(s => s.statename!, s => s.stateid!.Value, StringComparer.OrdinalIgnoreCase);
        var cities = new[] { ("Pune","Maharashtra"), ("Mumbai","Maharashtra"), ("Nashik","Maharashtra"), ("Bengaluru","Karnataka"), ("Mysuru","Karnataka"), ("New Delhi","Delhi"), ("Ahmedabad","Gujarat"), ("Jaipur","Rajasthan"), ("Chennai","Tamil Nadu") };
        foreach (var c in cities) if (!await db.Cities.AnyAsync(x => x.cityname == c.Item1 && x.stateid == stateIds[c.Item2])) db.Cities.Add(new City { cityname=c.Item1, stateid=stateIds[c.Item2] });
        var venueTypes = new[] { "Banquet Hall", "Wedding Lawn", "Resort", "Convention Centre", "Rooftop Venue", "Farmhouse" };
        foreach (var name in venueTypes) if (!await db.VenueTypes.AnyAsync(x => x.venuetypename == name)) db.VenueTypes.Add(new VenueType { venuetypename=name });
        var services = new[] { "Catering", "Decoration", "Photography", "DJ & Sound", "Lighting", "Security", "Transport", "Makeup" };
        foreach (var name in services) if (!await db.ServiceTypes.AnyAsync(x => x.servicename == name)) db.ServiceTypes.Add(new ServiceType { servicename=name });
        await db.SaveChangesAsync();

        var vendorId=(await db.Users.SingleAsync(u=>u.username=="vender12")).userid!.Value;
        var cityIds=(await db.Cities.ToListAsync()).ToDictionary(c=>c.cityname!,c=>c.cityid!.Value, StringComparer.OrdinalIgnoreCase);
        var typeIds=(await db.VenueTypes.ToListAsync()).ToDictionary(t=>t.venuetypename!,t=>t.venuetypeid!.Value, StringComparer.OrdinalIgnoreCase);
        var venues = new[] {
            ("Royal Orchid Banquet","Pune","Banquet Hall",450,85000m,"Koregaon Park, Pune","venue1"), ("Sunset Garden Lawns","Pune","Wedding Lawn",800,125000m,"Kalyani Nagar, Pune","venue2"),
            ("Harbour Grand Ballroom","Mumbai","Banquet Hall",600,175000m,"Bandra West, Mumbai","venue3"), ("Palm Grove Resort","Mumbai","Resort",350,140000m,"Gorai Beach, Mumbai","venue1"),
            ("Deccan Heritage Hall","Nashik","Convention Centre",500,78000m,"College Road, Nashik","venue2"), ("Emerald Convention Centre","Bengaluru","Convention Centre",1000,190000m,"Whitefield, Bengaluru","venue3"),
            ("Mysore Palace Gardens","Mysuru","Wedding Lawn",700,110000m,"Near Palace, Mysuru","venue1"), ("Capital Crown Rooftop","New Delhi","Rooftop Venue",250,130000m,"Connaught Place, New Delhi","venue2"),
            ("Sabarmati Celebration Hall","Ahmedabad","Banquet Hall",550,95000m,"SG Highway, Ahmedabad","venue3"), ("Pink City Heritage Farm","Jaipur","Farmhouse",650,105000m,"Amer Road, Jaipur","venue1"),
            ("Marina Bay Event Hall","Chennai","Banquet Hall",480,115000m,"Marina Beach Road, Chennai","venue2"), ("Bluebell Retreat","Pune","Resort",300,98000m,"Mulshi, Pune","venue3") };
        foreach (var v in venues) if (!await db.Venues.AnyAsync(x=>x.venuename==v.Item1)) db.Venues.Add(new Venue { venuename=v.Item1, cityid=cityIds[v.Item2], venuetypeid=typeIds[v.Item3], userid=vendorId, capacity=v.Item4, priceperday=v.Item5, address=v.Item6, registrationnumber=$"PMV-{v.Item7}-{v.Item4}", gstno="27AABCP1234A1Z5", imageurl=$"/images/{v.Item7}.png" });
        await db.SaveChangesAsync();
        foreach (var venue in await db.Venues.Where(v=>v.userid==vendorId).ToListAsync()) {
            if (!await db.TimeSlots.AnyAsync(s=>s.venueid==venue.venueid)) db.TimeSlots.AddRange(new TimeSlot {venueid=venue.venueid,starttime=new TimeOnly(9,0),endtime=new TimeOnly(13,0)},new TimeSlot {venueid=venue.venueid,starttime=new TimeOnly(14,0),endtime=new TimeOnly(18,0)},new TimeSlot {venueid=venue.venueid,starttime=new TimeOnly(19,0),endtime=new TimeOnly(23,0)});
        }
        var providerUser=(await db.Users.SingleAsync(u=>u.username=="provider")).userid!.Value;
        var provider=await db.ServiceProviders.FirstOrDefaultAsync(p=>p.userid==providerUser);
        if(provider is null) { provider=new ServiceProvider { userid=providerUser, providername="Provider123 Event Services", gstno="27AABCP5678A1Z5", cityid=cityIds["Pune"] }; db.ServiceProviders.Add(provider); await db.SaveChangesAsync(); }
        var serviceTypes=await db.ServiceTypes.ToListAsync();
        foreach(var type in serviceTypes) if(!await db.ServiceProviderTypes.AnyAsync(x=>x.providerid==provider.providerid&&x.servicetypeid==type.servicetypeid)) db.ServiceProviderTypes.Add(new ServiceProviderType {providerid=provider.providerid,servicetypeid=type.servicetypeid,cost=15000m});
        await db.SaveChangesAsync();
    }

    private static async Task<bool> ColumnExistsAsync(PmvDbContext db, string table, string column)
    {
        var connection=db.Database.GetDbConnection();
        await connection.OpenAsync();
        try {
            await using var command=connection.CreateCommand();
            command.CommandText="SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = @table AND COLUMN_NAME = @column";
            var p1=command.CreateParameter(); p1.ParameterName="@table"; p1.Value=table; command.Parameters.Add(p1);
            var p2=command.CreateParameter(); p2.ParameterName="@column"; p2.Value=column; command.Parameters.Add(p2);
            return Convert.ToInt32(await command.ExecuteScalarAsync())>0;
        } finally { await connection.CloseAsync(); }
    }

    private static async Task<bool> IndexExistsAsync(PmvDbContext db, string table, string index)
    {
        var connection=db.Database.GetDbConnection();
        await connection.OpenAsync();
        try {
            await using var command=connection.CreateCommand();
            command.CommandText="SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = @table AND INDEX_NAME = @index";
            var p1=command.CreateParameter(); p1.ParameterName="@table"; p1.Value=table; command.Parameters.Add(p1);
            var p2=command.CreateParameter(); p2.ParameterName="@index"; p2.Value=index; command.Parameters.Add(p2);
            return Convert.ToInt32(await command.ExecuteScalarAsync())>0;
        } finally { await connection.CloseAsync(); }
    }
}
