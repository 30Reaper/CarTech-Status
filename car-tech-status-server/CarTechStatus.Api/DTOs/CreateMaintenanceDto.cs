namespace CarTechStatus.Api.DTOs;

public class CreateMaintenanceDto
{
    public string Title { get; set; } = string.Empty;
    public string Priority { get; set; } = "medium";
}
