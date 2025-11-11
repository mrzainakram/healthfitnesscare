using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos.Tracking;

public class WorkoutLogRequest
{
    [Required]
    public DateTime LoggedAtUtc { get; set; } = DateTime.UtcNow;

    [Required]
    [MaxLength(128)]
    public string WorkoutType { get; set; } = string.Empty;

    [Range(0, 1440)]
    public int DurationMinutes { get; set; }

    [Range(0, 10000)]
    public int CaloriesBurned { get; set; }

    [MaxLength(64)]
    public string Intensity { get; set; } = "medium";

    [MaxLength(1024)]
    public string Notes { get; set; } = string.Empty;
}

