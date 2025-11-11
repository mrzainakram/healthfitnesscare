using System.Text;
using Backend.Data;
using Backend.Utils;
using Microsoft.EntityFrameworkCore;

namespace Backend.Services;

public class ReportService(ApplicationDbContext dbContext)
{
    private readonly ApplicationDbContext _dbContext = dbContext;

    public async Task<string> GenerateWeeklyReportAsync(Guid userId, DateTime? asOf = null, CancellationToken cancellationToken = default)
    {
        var end = asOf ?? DateTime.UtcNow;
        var start = end.AddDays(-7);

        var mealsTask = _dbContext.MealLogs
            .Where(m => m.UserId == userId && m.LoggedAtUtc >= start && m.LoggedAtUtc <= end)
            .ToListAsync(cancellationToken);

        var workoutsTask = _dbContext.WorkoutLogs
            .Where(w => w.UserId == userId && w.LoggedAtUtc >= start && w.LoggedAtUtc <= end)
            .ToListAsync(cancellationToken);

        var sleepTask = _dbContext.SleepLogs
            .Where(s => s.UserId == userId && s.StartUtc >= start && s.EndUtc <= end)
            .ToListAsync(cancellationToken);

        await Task.WhenAll(mealsTask, workoutsTask, sleepTask);

        var meals = mealsTask.Result;
        var workouts = workoutsTask.Result;
        var sleep = sleepTask.Result;

        var totalCalories = meals.Sum(m => m.Calories);
        var totalWorkoutMinutes = workouts.Sum(w => w.DurationMinutes);
        var totalSleepHours = sleep.Sum(s => (s.EndUtc - s.StartUtc).TotalHours);

        var builder = new StringBuilder();
        builder.AppendLine($"Weekly Report ({start:yyyy-MM-dd} - {end:yyyy-MM-dd})");
        builder.AppendLine($"Total Calories: {totalCalories}");
        builder.AppendLine($"Workouts: {workouts.Count} sessions ({totalWorkoutMinutes} minutes)");
        builder.AppendLine($"Average Sleep: {(sleep.Count == 0 ? 0 : totalSleepHours / sleep.Count):F1} hours");

        return builder.ToString();
    }
}

