using Backend.Dtos.Recommendations;

namespace Backend.Services;

public interface IAiRecommendationClient
{
    Task<RecommendationResponseDto> GenerateRecommendationsAsync(Guid userId, CancellationToken cancellationToken = default);
}

