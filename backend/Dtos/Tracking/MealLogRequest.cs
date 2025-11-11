using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos.Tracking;

public class MealLogRequest
{
    [Required]
    public DateTime LoggedAtUtc { get; set; } = DateTime.UtcNow;

    [Required]
    public string MealType { get; set; } = string.Empty;

    [Range(0, 10000)]
    public int Calories { get; set; }

    [Range(0, 1000)]
    public double ProteinGrams { get; set; }

    [Range(0, 1000)]
    public double CarbsGrams { get; set; }

    [Range(0, 1000)]
    public double FatGrams { get; set; }

    [MaxLength(1024)]
    public string Description { get; set; } = string.Empty;
}

