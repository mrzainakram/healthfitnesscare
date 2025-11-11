using Backend.Dtos.Recommendations;
using Backend.Dtos.Tracking;
using Microsoft.AspNetCore.SignalR;
using Backend.SignalR;

namespace Backend.Services;

public class DashboardNotifier(IHubContext<DashboardHub> hubContext)
{
    private readonly IHubContext<DashboardHub> _hubContext = hubContext;

    public Task BroadcastMealAsync(Guid userId, MealLogResponse meal, CancellationToken cancellationToken = default)
        => _hubContext.Clients.Group($"user-{userId}").SendAsync("mealLogged", meal, cancellationToken);

    public Task BroadcastWorkoutAsync(Guid userId, WorkoutLogResponse workout, CancellationToken cancellationToken = default)
        => _hubContext.Clients.Group($"user-{userId}").SendAsync("workoutLogged", workout, cancellationToken);

    public Task BroadcastSleepAsync(Guid userId, SleepLogResponse sleep, CancellationToken cancellationToken = default)
        => _hubContext.Clients.Group($"user-{userId}").SendAsync("sleepLogged", sleep, cancellationToken);

    public Task BroadcastRecommendationAsync(Guid userId, RecommendationResponseDto recommendation, CancellationToken cancellationToken = default)
        => _hubContext.Clients.Group($"user-{userId}").SendAsync("recommendationCreated", recommendation, cancellationToken);
}

