namespace Backend.Dtos.Tracking;

public class WorkoutLogResponse
{
    public Guid Id { get; set; }
    public DateTime LoggedAtUtc { get; set; }
    public string WorkoutType { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public int CaloriesBurned { get; set; }
    public string Intensity { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
}

