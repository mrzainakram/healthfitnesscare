namespace Backend.Dtos.Recommendations;

public class RecommendationResponseDto
{
    public Guid RecommendationId { get; set; }
    public Guid UserId { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public int CalorieTarget { get; set; }
    public List<string> Workouts { get; set; } = [];
    public List<string> NutritionTips { get; set; } = [];
}

