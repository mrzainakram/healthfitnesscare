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
public class SleepController(ApplicationDbContext dbContext, IMapper mapper, DashboardNotifier notifier) : ControllerBase
{
    private readonly ApplicationDbContext _dbContext = dbContext;
    private readonly IMapper _mapper = mapper;
    private readonly DashboardNotifier _notifier = notifier;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SleepLogResponse>>> GetSleep([FromQuery] DateTime? from, [FromQuery] DateTime? to, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var query = _dbContext.SleepLogs.AsNoTracking().Where(s => s.UserId == userId);

        if (from.HasValue)
        {
            query = query.Where(s => s.StartUtc >= from.Value);
        }

        if (to.HasValue)
        {
            query = query.Where(s => s.EndUtc <= to.Value);
        }

        var sessions = await query.OrderByDescending(s => s.StartUtc).ToListAsync(cancellationToken);
        return Ok(_mapper.Map<IEnumerable<SleepLogResponse>>(sessions));
    }

    [HttpPost]
    public async Task<ActionResult<SleepLogResponse>> CreateSleep([FromBody] SleepLogRequest request, CancellationToken cancellationToken)
    {
        if (request.EndUtc <= request.StartUtc)
        {
            return BadRequest("End time must be after start time");
        }

        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var sleep = new SleepLog
        {
            UserId = userId,
            StartUtc = request.StartUtc,
            EndUtc = request.EndUtc,
            SleepQualityScore = request.SleepQualityScore,
            Notes = request.Notes
        };

        _dbContext.SleepLogs.Add(sleep);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var response = _mapper.Map<SleepLogResponse>(sleep);
        await _notifier.BroadcastSleepAsync(userId, response, cancellationToken);

        return CreatedAtAction(nameof(GetSleep), new { id = sleep.Id }, response);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteSleep(Guid id, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var sleep = await _dbContext.SleepLogs.FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId, cancellationToken);
        if (sleep is null)
        {
            return NotFound();
        }

        _dbContext.SleepLogs.Remove(sleep);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return NoContent();
    }
}

