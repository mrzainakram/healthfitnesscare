using System;

namespace Backend.Entities;

public class WorkoutLog
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public DateTime LoggedAtUtc { get; set; } = DateTime.UtcNow;
    public string WorkoutType { get; set; } = string.Empty;
    public int DurationMinutes { get; set; }
    public int CaloriesBurned { get; set; }
    public string Intensity { get; set; } = "medium";
    public string Notes { get; set; } = string.Empty;
}

