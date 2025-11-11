using Backend.Data;
using Backend.Dtos.Recommendations;
using Backend.Services;
using Backend.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class RecommendationsController(ApplicationDbContext dbContext, IAiRecommendationClient aiClient, DashboardNotifier notifier) : ControllerBase
{
    private readonly ApplicationDbContext _dbContext = dbContext;
    private readonly IAiRecommendationClient _aiClient = aiClient;
    private readonly DashboardNotifier _notifier = notifier;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<RecommendationResponseDto>>> GetHistory(CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var recommendations = await _dbContext.Recommendations
            .AsNoTracking()
            .Where(r => r.UserId == userId)
            .OrderByDescending(r => r.CreatedAtUtc)
            .Select(r => new RecommendationResponseDto
            {
                RecommendationId = r.Id,
                UserId = r.UserId,
                CreatedAtUtc = r.CreatedAtUtc,
                CalorieTarget = r.CalorieTarget,
                Workouts = r.Workouts,
                NutritionTips = r.NutritionTips
            })
            .ToListAsync(cancellationToken);

        return Ok(recommendations);
    }

    [HttpPost]
    public async Task<ActionResult<RecommendationResponseDto>> Generate(CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var recommendation = await _aiClient.GenerateRecommendationsAsync(userId, cancellationToken);
        await _notifier.BroadcastRecommendationAsync(userId, recommendation, cancellationToken);
        return Ok(recommendation);
    }
}

