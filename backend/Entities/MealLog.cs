using System;

namespace Backend.Entities;

public class MealLog
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public DateTime LoggedAtUtc { get; set; } = DateTime.UtcNow;
    public string MealType { get; set; } = "breakfast";
    public int Calories { get; set; }
    public double ProteinGrams { get; set; }
    public double CarbsGrams { get; set; }
    public double FatGrams { get; set; }
    public string Description { get; set; } = string.Empty;
}

