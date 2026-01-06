namespace CarTechStatus.Api.DTOs;

public class MaintenanceResponseDto
{
    public int Id { get; set; }
    public int CarId { get; set; }
    public DateTime Date { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Priority { get; set; } = string.Empty;
    public bool Requested { get; set; }
    public bool Completed { get; set; }
}
