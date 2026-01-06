namespace CarTechStatus.Api.DTOs;

public class CreateCarDto
{
    public string Brand { get; set; } = null!;
    public string Model { get; set; } = null!;
    public int Year { get; set; }
    public int Mileage { get; set; }

    public string? Vin { get; set; }
    public string? LicensePlate { get; set; }
    public string? ImageUrl { get; set; }
}
