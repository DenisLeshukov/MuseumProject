using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public sealed record CatalogTableNames(string Exhibit, string EventExhibit);

public sealed class CatalogDb(DbContextOptions<CatalogDb> options, CatalogTableNames tables) : DbContext(options)
{
    protected override void OnModelCreating(ModelBuilder model)
    {
        model.UseCollation("Cyrillic_General_100_CI_AS");
        model.Entity<Exhibit>().ToTable(tables.Exhibit, "dbo");
        model.Entity<EventExhibit>().ToTable(tables.EventExhibit, "dbo");
        foreach (var foreignKey in model.Model.GetEntityTypes().SelectMany(t => t.GetForeignKeys()))
            foreignKey.DeleteBehavior = DeleteBehavior.NoAction;
    }

    public DbSet<Museum> Museums => Set<Museum>();
    public DbSet<Hall> Halls => Set<Hall>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Condition> Conditions => Set<Condition>();
    public DbSet<Exhibit> Exhibits => Set<Exhibit>();
    public DbSet<Event> Events => Set<Event>();
    public DbSet<EventExhibit> EventExhibits => Set<EventExhibit>();
}

[Table("Museum", Schema = "dbo")]
public sealed class Museum
{
    [Key] [Column("museumId", TypeName = "int")]
    public int Id { get; set; }
    [Column("Name", TypeName = "nvarchar(50)")]
    public string Name { get; set; } = "";
    [Column("Address", TypeName = "nvarchar(50)")]
    public string Address { get; set; } = "";
    [Column("Description", TypeName = "nvarchar(50)")]
    public string Description { get; set; } = "";
    [Column("Phone", TypeName = "nvarchar(50)")]
    public string Phone { get; set; } = "";
    [Column("director", TypeName = "nvarchar(50)")]
    public string Director { get; set; } = "";

}

[Table("Hall", Schema = "dbo")]
public sealed class Hall
{
    [Key] [Column("hallId", TypeName = "int")]
    public int Id { get; set; }
    [Column("museumId", TypeName = "int")]
    public int MuseumId { get; set; }
    [Column("Name", TypeName = "nvarchar(50)")]
    public string Name { get; set; } = "";
    [Column("Place", TypeName = "nvarchar(50)")]
    public string Place { get; set; } = "";
    [ForeignKey(nameof(MuseumId))]
    public Museum Museum { get; set; } = null!;
}

[Table("Category", Schema = "dbo")]
public sealed class Category
{
    [Key] [Column("categoryId", TypeName = "int")]
    public int Id { get; set; }
    [Column("Name", TypeName = "nvarchar(50)")]
    public string Name { get; set; } = "";
    [Column("Description", TypeName = "text")]
    public string Description { get; set; } = "";

}

[Table("Condition", Schema = "dbo")]
public sealed class Condition
{
    [Key] [Column("conditionId", TypeName = "int")]
    public int Id { get; set; }
    [Column("Name", TypeName = "nvarchar(50)")]
    public string Name { get; set; } = "";

}

[Table("Exhibit", Schema = "dbo")]
public sealed class Exhibit
{
    [Key] [Column("exhibitId", TypeName = "int")]
    public int Id { get; set; }
    [Column("categoryId", TypeName = "int")]
    public int CategoryId { get; set; }
    [Column("conditionId", TypeName = "int")]
    public int ConditionId { get; set; }
    [Column("InventoryNumber", TypeName = "int")]
    public int InventoryNumber { get; set; }
    [Column("hallId", TypeName = "int")]
    public int HallId { get; set; }
    [Column("museumId", TypeName = "int")]
    public int MuseumId { get; set; }
    [Column("Name", TypeName = "nvarchar(50)")]
    public string Name { get; set; } = "";
    [Column("Description", TypeName = "nvarchar(50)")]
    public string Description { get; set; } = "";
    [Column("Date", TypeName = "date")]
    public DateOnly Date { get; set; }
    [Column("DateOfFind", TypeName = "date")]
    public DateOnly DateOfFind { get; set; }
    [ForeignKey(nameof(MuseumId))]
    public Museum Museum { get; set; } = null!;
    [ForeignKey(nameof(HallId))]
    public Hall Hall { get; set; } = null!;
    [ForeignKey(nameof(ConditionId))]
    public Condition Condition { get; set; } = null!;
    [ForeignKey(nameof(CategoryId))]
    public Category Category { get; set; } = null!;
}

[Table("Event", Schema = "dbo")]
public sealed class Event
{
    [Key] [Column("eventId", TypeName = "int")]
    public int Id { get; set; }
    [Column("Name", TypeName = "nvarchar(50)")]
    public string Name { get; set; } = "";
    [Column("Description", TypeName = "text")]
    public string Description { get; set; } = "";
    [Column("Place", TypeName = "nvarchar(50)")]
    public string Place { get; set; } = "";
    [Column("DateStart", TypeName = "date")]
    public DateOnly DateStart { get; set; }
    [Column("DateEnd", TypeName = "date")]
    public DateOnly DateEnd { get; set; }
    [Column("museumId", TypeName = "int")]
    public int MuseumId { get; set; }
    [ForeignKey(nameof(MuseumId))]
    public Museum Museum { get; set; } = null!;
}

[Table("EventExhibit", Schema = "dbo")]
public sealed class EventExhibit
{
    [Key] [Column("eventExhibitId", TypeName = "int")]
    public int Id { get; set; }
    [Column("eventId", TypeName = "int")]
    public int EventId { get; set; }
    [Column("exhibitId", TypeName = "int")]
    public int ExhibitId { get; set; }
    [Column("DateReservation", TypeName = "date")]
    public DateOnly DateReservation { get; set; }
    [Column("Result", TypeName = "nvarchar(50)")]
    public string Result { get; set; } = "";
    [ForeignKey(nameof(EventId))]
    public Event Event { get; set; } = null!;
    [ForeignKey(nameof(ExhibitId))]
    public Exhibit Exhibit { get; set; } = null!;
}
