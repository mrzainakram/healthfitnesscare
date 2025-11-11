using System;
using System.Collections.Generic;

namespace Backend.Entities;

public class User
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public DateTime? DateOfBirth { get; set; }
    public double? HeightCm { get; set; }
    public double? WeightKg { get; set; }
    public string ActivityLevel { get; set; } = "moderate";
    public string PrimaryGoal { get; set; } = "maintain";
    public string Role { get; set; } = "user";
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAtUtc { get; set; } = DateTime.UtcNow;

    public ICollection<MealLog> Meals { get; set; } = new List<MealLog>();
    public ICollection<WorkoutLog> Workouts { get; set; } = new List<WorkoutLog>();
    public ICollection<SleepLog> SleepSessions { get; set; } = new List<SleepLog>();
    public ICollection<UserGoal> Goals { get; set; } = new List<UserGoal>();
    public ICollection<Recommendation> Recommendations { get; set; } = new List<Recommendation>();
}

