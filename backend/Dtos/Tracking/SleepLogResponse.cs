namespace Backend.Dtos.Tracking;

public class SleepLogResponse
{
    public Guid Id { get; set; }
    public DateTime StartUtc { get; set; }
    public DateTime EndUtc { get; set; }
    public int SleepQualityScore { get; set; }
    public double TotalHours { get; set; }
    public string Notes { get; set; } = string.Empty;
}

