using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos.Tracking;

public class SleepLogRequest
{
    [Required]
    public DateTime StartUtc { get; set; }

    [Required]
    public DateTime EndUtc { get; set; }

    [Range(0, 100)]
    public int SleepQualityScore { get; set; }

    [MaxLength(1024)]
    public string Notes { get; set; } = string.Empty;
}

