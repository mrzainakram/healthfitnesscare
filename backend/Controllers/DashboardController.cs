using Backend.Data;
using Backend.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class DashboardController(ApplicationDbContext dbContext) : ControllerBase
{
    private readonly ApplicationDbContext _dbContext = dbContext;

    [HttpGet("summary")]
    public async Task<ActionResult<object>> GetSummary([FromQuery] DateTime? from, [FromQuery] DateTime? to, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var start = from ?? DateTime.UtcNow.AddDays(-7);
        var end = to ?? DateTime.UtcNow;

        var mealsQuery = _dbContext.MealLogs.AsNoTracking().Where(m => m.UserId == userId && m.LoggedAtUtc >= start && m.LoggedAtUtc <= end);
        var workoutsQuery = _dbContext.WorkoutLogs.AsNoTracking().Where(w => w.UserId == userId && w.LoggedAtUtc >= start && w.LoggedAtUtc <= end);
        var sleepQuery = _dbContext.SleepLogs.AsNoTracking().Where(s => s.UserId == userId && s.StartUtc >= start && s.EndUtc <= end);

        var totalCalories = await mealsQuery.SumAsync(m => (int?)m.Calories, cancellationToken) ?? 0;
        var totalWorkouts = await workoutsQuery.CountAsync(cancellationToken);
        var totalWorkoutMinutes = await workoutsQuery.SumAsync(w => (int?)w.DurationMinutes, cancellationToken) ?? 0;
        var totalSleepHours = await sleepQuery.SumAsync(s => (double?)(s.EndUtc - s.StartUtc).TotalHours, cancellationToken) ?? 0d;

        return Ok(new
        {
            periodStart = start,
            periodEnd = end,
            totalCalories,
            totalWorkouts,
            totalWorkoutMinutes,
            totalSleepHours
        });
    }
}

