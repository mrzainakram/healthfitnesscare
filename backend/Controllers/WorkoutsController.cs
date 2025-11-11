using AutoMapper;
using Backend.Data;
using Backend.Dtos.Tracking;
using Backend.Entities;
using Backend.Services;
using Backend.Utils;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class WorkoutsController(ApplicationDbContext dbContext, IMapper mapper, DashboardNotifier notifier) : ControllerBase
{
    private readonly ApplicationDbContext _dbContext = dbContext;
    private readonly IMapper _mapper = mapper;
    private readonly DashboardNotifier _notifier = notifier;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<WorkoutLogResponse>>> GetWorkouts([FromQuery] DateTime? from, [FromQuery] DateTime? to, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var query = _dbContext.WorkoutLogs.AsNoTracking().Where(w => w.UserId == userId);

        if (from.HasValue)
        {
            query = query.Where(w => w.LoggedAtUtc >= from.Value);
        }

        if (to.HasValue)
        {
            query = query.Where(w => w.LoggedAtUtc <= to.Value);
        }

        var workouts = await query.OrderByDescending(w => w.LoggedAtUtc).ToListAsync(cancellationToken);
        return Ok(_mapper.Map<IEnumerable<WorkoutLogResponse>>(workouts));
    }

    [HttpPost]
    public async Task<ActionResult<WorkoutLogResponse>> CreateWorkout([FromBody] WorkoutLogRequest request, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var workout = new WorkoutLog
        {
            UserId = userId,
            LoggedAtUtc = request.LoggedAtUtc,
            WorkoutType = request.WorkoutType,
            DurationMinutes = request.DurationMinutes,
            CaloriesBurned = request.CaloriesBurned,
            Intensity = request.Intensity,
            Notes = request.Notes
        };

        _dbContext.WorkoutLogs.Add(workout);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var response = _mapper.Map<WorkoutLogResponse>(workout);
        await _notifier.BroadcastWorkoutAsync(userId, response, cancellationToken);

        return CreatedAtAction(nameof(GetWorkouts), new { id = workout.Id }, response);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteWorkout(Guid id, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var workout = await _dbContext.WorkoutLogs.FirstOrDefaultAsync(w => w.Id == id && w.UserId == userId, cancellationToken);
        if (workout is null)
        {
            return NotFound();
        }

        _dbContext.WorkoutLogs.Remove(workout);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return NoContent();
    }
}

