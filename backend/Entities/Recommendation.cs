using System;

namespace Backend.Entities;

public class Recommendation
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public int CalorieTarget { get; set; }
    public List<string> Workouts { get; set; } = [];
    public List<string> NutritionTips { get; set; } = [];
}

