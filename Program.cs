using System.Globalization;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
var configured = builder.Configuration.GetConnectionString("Museums");
const string demo = @"Server=(localdb)\MSSQLLocalDB;Database=CityMuseumCatalogDemo;Integrated Security=true;TrustServerCertificate=true";
var connection = configured ?? demo;
var database = new SqlConnectionStringBuilder(connection).InitialCatalog;
var mappings = builder.Configuration.GetSection("Catalog:TableMappings").GetSection(database);
builder.Services.AddSingleton(new CatalogTableNames(mappings["Exhibit"] ?? "Exhibit",
    mappings["EventExhibit"] ?? "EventExhibit"));
builder.Services.AddDbContext<CatalogDb>(options => options.UseSqlServer(connection));
var app = builder.Build();
if (configured is null)
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<CatalogDb>();
    await db.Database.EnsureCreatedAsync();
    using var source = typeof(CatalogDb).Assembly.GetManifestResourceStream("MuseumCatalog.sql.demo.sql")!;
    using var reader = new StreamReader(source);
    await db.Database.ExecuteSqlRawAsync(await reader.ReadToEndAsync());
}
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapGet("/api/config", () => new { city = app.Configuration["Catalog:City"] });
app.MapGet("/api/categories", (CatalogDb db, CancellationToken ct) =>
    db.Categories.OrderBy(c => c.Name).Select(c => new { c.Id, c.Name }).ToListAsync(ct));

app.MapGet("/api/museums", async (string? search, int? categoryId, CatalogDb db, CancellationToken ct) =>
{
    var query = db.Museums.AsQueryable();
    if (!string.IsNullOrWhiteSpace(search))
    {
        var term = search.Trim();
        query = query.Where(m => m.Name.Contains(term) || m.Address.Contains(term));
    }
    if (categoryId.HasValue)
        query = query.Where(m => db.Exhibits.Any(e => e.MuseumId == m.Id && e.CategoryId == categoryId));
    return await query.OrderBy(m => m.Name).ThenBy(m => m.Id)
        .Select(m => new { m.Id, m.Name, m.Address, m.Description }).ToListAsync(ct);
});

app.MapGet("/api/museums/{id:int}", async (int id, CatalogDb db, CancellationToken ct) =>
{
    var museum = await db.Museums.Where(m => m.Id == id).Select(m => new {
        m.Id, m.Name, m.Address, m.Description, m.Phone, m.Director,
        Halls = db.Halls.Where(h => h.MuseumId == id).OrderBy(h => h.Name)
            .Select(h => new { h.Id, h.Name, h.Place }).ToList()
    }).SingleOrDefaultAsync(ct);
    return museum is null ? Results.NotFound() : Results.Ok(museum);
});

app.MapGet("/api/museums/{id:int}/exhibits", async (int id, CatalogDb db, CancellationToken ct) =>
{
    if (!await db.Museums.AnyAsync(m => m.Id == id, ct)) return Results.NotFound();
    return Results.Ok(await db.Exhibits.Where(e => e.MuseumId == id).OrderBy(e => e.Name)
        .Select(e => new { e.Id, e.Name, e.Description, Hall = e.Hall.Name, Category = e.Category.Name })
        .ToListAsync(ct));
});

app.MapGet("/api/museums/{id:int}/events", async (int id, string? date, CatalogDb db, CancellationToken ct) =>
{
    var query = db.Events.Where(e => e.MuseumId == id);
    if (date is not null)
    {
        if (!DateOnly.TryParseExact(date, "yyyy-MM-dd", CultureInfo.InvariantCulture,
            DateTimeStyles.None, out var day)) return Results.BadRequest(new { message = "Укажите дату в формате ГГГГ-ММ-ДД." });
        query = query.Where(e => e.DateStart <= day && e.DateEnd >= day);
    }
    if (!await db.Museums.AnyAsync(m => m.Id == id, ct)) return Results.NotFound();
    var today = DateOnly.FromDateTime(DateTime.Today);
    return Results.Ok(await query.OrderBy(e => e.DateEnd < today)
        .ThenBy(e => e.DateEnd >= today ? (DateOnly?)e.DateStart : null)
        .ThenByDescending(e => e.DateEnd).ThenBy(e => e.Id)
        .Select(e => new { e.Id, e.Name, e.Description, e.Place, e.DateStart, e.DateEnd,
            Exhibits = db.EventExhibits.Where(link => link.EventId == e.Id)
                .OrderBy(link => link.Exhibit.Name).Select(link => new { link.Exhibit.Id, link.Exhibit.Name }).ToList()
        }).ToListAsync(ct));
});
app.Run();
