using Microsoft.Extensions.FileProviders;

var builder=WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls("http://localhost:8080");
builder.Services.AddCors(o=>o.AddDefaultPolicy(p=>p.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
builder.Services.AddReverseProxy().LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

var app=builder.Build();
var uiPath=Path.GetFullPath(Path.Combine(app.Environment.ContentRootPath,"..","..","..","Frontend","pickmyvenue","dist"));
if(Directory.Exists(uiPath)) {
    var uiFiles=new PhysicalFileProvider(uiPath);
    app.UseDefaultFiles(new DefaultFilesOptions { FileProvider=uiFiles });
    app.UseStaticFiles(new StaticFileOptions { FileProvider=uiFiles });
}
app.UseCors();
app.MapGet("/health",()=>Results.Ok(new { status="healthy", service="PickMyVenue API Gateway" }));
app.MapReverseProxy();
app.Run();
