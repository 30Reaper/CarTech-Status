namespace CarTechStatus.Api.Models;

public class Car
{
    public int Id { get; set; }

    public string Brand { get; set; } = null!;
    public string Model { get; set; } = null!;
    public int Year { get; set; }
    public int Mileage { get; set; }

    public string? Vin { get; set; }
    public string? LicensePlate { get; set; }
    public string? ImageUrl { get; set; }

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public ICollection<MaintenanceRecord> MaintenanceRecords { get; set; } = new List<MaintenanceRecord>();
}

