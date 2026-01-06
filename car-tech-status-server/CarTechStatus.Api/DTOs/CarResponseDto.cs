namespace CarTechStatus.Api.DTOs;

public class CarResponseDto
{
    public int Id { get; set; }

    public string Brand { get; set; } = string.Empty;
    public string Model { get; set; } = string.Empty;

    public int Year { get; set; }
    public int Mileage { get; set; }

    public string? Vin { get; set; }
    public string? LicensePlate { get; set; }
    public string? ImageUrl { get; set; }

    public int UserId { get; set; }
}
