using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos.Recommendations;

public class RecommendationRequestDto
{
    [Required]
    public Guid UserId { get; set; }
}

