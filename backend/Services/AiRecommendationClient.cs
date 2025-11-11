using System.Collections.Generic;
using System.Linq;
using System.Net.Http.Json;
using Backend.Data;
using Backend.Dtos.Recommendations;
using Backend.Entities;
using Backend.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace Backend.Services;

public class AiRecommendationClient : IAiRecommendationClient
{
    private readonly HttpClient _httpClient;
    private readonly ApplicationDbContext _dbContext;

    public AiRecommendationClient(HttpClient httpClient, ApplicationDbContext dbContext, IOptions<AiServiceOptions> options)
    {
        _httpClient = httpClient;
        _httpClient.BaseAddress = new Uri(options.Value.BaseUrl.TrimEnd('/'));
        _dbContext = dbContext;
    }

    public async Task<RecommendationResponseDto> GenerateRecommendationsAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var user = await _dbContext.Users
            .Include(u => u.Goals)
            .Include(u => u.Workouts)
            .FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);

        if (user is null)
        {
            throw new InvalidOperationException("User not found");
        }

        var payload = new
        {
            user_id = user.Id.ToString(),
            goals = user.Goals.Select(g => g.GoalType).ToList(),
            recent_workouts = user.Workouts
                .OrderByDescending(w => w.LoggedAtUtc)
                .Take(5)
                .Select(w => w.WorkoutType)
                .ToList(),
            dietary_preferences = new List<string>()
        };

        var response = await _httpClient.PostAsJsonAsync("/recommendations", payload, cancellationToken);
        response.EnsureSuccessStatusCode();

        var aiResult = await response.Content.ReadFromJsonAsync<AiRecommendationResponse>(cancellationToken: cancellationToken)
            ?? throw new InvalidOperationException("AI service returned an invalid payload");

        var recommendation = new Recommendation
        {
            UserId = user.Id,
            CalorieTarget = aiResult.calories,
            Workouts = aiResult.workouts,
            NutritionTips = aiResult.nutrition_tips
        };

        _dbContext.Recommendations.Add(recommendation);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return new RecommendationResponseDto
        {
            RecommendationId = recommendation.Id,
            UserId = recommendation.UserId,
            CreatedAtUtc = recommendation.CreatedAtUtc,
            CalorieTarget = recommendation.CalorieTarget,
            Workouts = recommendation.Workouts,
            NutritionTips = recommendation.NutritionTips
        };
    }

    private sealed class AiRecommendationResponse
    {
        public List<string> workouts { get; set; } = [];
        public int calories { get; set; }
        public List<string> nutrition_tips { get; set; } = [];
    }
}

