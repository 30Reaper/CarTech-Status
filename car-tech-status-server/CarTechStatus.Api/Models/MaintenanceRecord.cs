namespace CarTechStatus.Api.Models;

public class MaintenanceRecord
{
    public int Id { get; set; }

    public int CarId { get; set; }
    public Car Car { get; set; } = null!;

    public DateTime Date { get; set; }

    public string Title { get; set; } = string.Empty;

    // low | medium | high
    public string Priority { get; set; } = "medium";

    // чи користувач запросив ремонт
    public bool Requested { get; set; } = false;

    // чи виконано
    public bool Completed { get; set; } = false;
}
