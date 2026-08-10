# PickMyVenue .NET migration

ASP.NET Core 8 reimplementation of the Spring services. It retains the MySQL `pickmyvenue` schema, endpoint paths, ports, JWT HMAC secret/24-hour lifetime, HttpOnly login cookie, and React CORS origin.

Run `dotnet restore PickMyVenue.sln`, then start `Pmv.Auth` (8081), `Pmv.Business` (8082), `Pmv.Transaction` (8083), and `Pmv.Gateway` (8080). Configure database credentials through `ConnectionStrings__PickMyVenue`; the development default matches the Java properties (`root`/`root`). The Java Eureka discovery server is replaced by explicit local gateway destinations, which preserves request behavior without a .NET Eureka dependency.
