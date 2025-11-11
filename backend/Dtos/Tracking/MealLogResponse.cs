namespace Backend.Dtos.Tracking;

public class MealLogResponse
{
    public Guid Id { get; set; }
    public DateTime LoggedAtUtc { get; set; }
    public string MealType { get; set; } = string.Empty;
    public int Calories { get; set; }
    public double ProteinGrams { get; set; }
    public double CarbsGrams { get; set; }
    public double FatGrams { get; set; }
    public string Description { get; set; } = string.Empty;
}

