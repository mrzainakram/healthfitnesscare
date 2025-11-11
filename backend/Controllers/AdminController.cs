using Backend.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Backend.Controllers;

[ApiController]
[Authorize(Roles = "admin")]
[Route("api/[controller]")]
public class AdminController(ApplicationDbContext dbContext) : ControllerBase
{
    private readonly ApplicationDbContext _dbContext = dbContext;

    [HttpGet("users")]
    public async Task<ActionResult<IEnumerable<object>>> GetUsers(CancellationToken cancellationToken)
    {
        var users = await _dbContext.Users
            .AsNoTracking()
            .OrderBy(u => u.Email)
            .Select(u => new
            {
                u.Id,
                u.Email,
                u.FullName,
                u.Role,
                u.CreatedAtUtc,
                u.UpdatedAtUtc
            })
            .ToListAsync(cancellationToken);

        return Ok(users);
    }

    [HttpGet("analytics")]
    public async Task<ActionResult<object>> GetAnalytics(CancellationToken cancellationToken)
    {
        var totalUsers = await _dbContext.Users.LongCountAsync(cancellationToken);
        var activeLastWeek = await _dbContext.WorkoutLogs
            .Where(w => w.LoggedAtUtc >= DateTime.UtcNow.AddDays(-7))
            .Select(w => w.UserId)
            .Distinct()
            .CountAsync(cancellationToken);

        return Ok(new
        {
            totalUsers,
            activeUsersLast7Days = activeLastWeek
        });
    }
}

