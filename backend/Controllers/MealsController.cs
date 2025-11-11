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
public class MealsController(ApplicationDbContext dbContext, IMapper mapper, DashboardNotifier notifier) : ControllerBase
{
    private readonly ApplicationDbContext _dbContext = dbContext;
    private readonly IMapper _mapper = mapper;
    private readonly DashboardNotifier _notifier = notifier;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MealLogResponse>>> GetMeals([FromQuery] DateTime? from, [FromQuery] DateTime? to, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var query = _dbContext.MealLogs.AsNoTracking().Where(m => m.UserId == userId);

        if (from.HasValue)
        {
            query = query.Where(m => m.LoggedAtUtc >= from.Value);
        }

        if (to.HasValue)
        {
            query = query.Where(m => m.LoggedAtUtc <= to.Value);
        }

        var meals = await query.OrderByDescending(m => m.LoggedAtUtc).ToListAsync(cancellationToken);
        return Ok(_mapper.Map<IEnumerable<MealLogResponse>>(meals));
    }

    [HttpPost]
    public async Task<ActionResult<MealLogResponse>> CreateMeal([FromBody] MealLogRequest request, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var meal = new MealLog
        {
            UserId = userId,
            LoggedAtUtc = request.LoggedAtUtc,
            MealType = request.MealType,
            Calories = request.Calories,
            ProteinGrams = request.ProteinGrams,
            CarbsGrams = request.CarbsGrams,
            FatGrams = request.FatGrams,
            Description = request.Description
        };

        _dbContext.MealLogs.Add(meal);
        await _dbContext.SaveChangesAsync(cancellationToken);

        var response = _mapper.Map<MealLogResponse>(meal);
        await _notifier.BroadcastMealAsync(userId, response, cancellationToken);

        return CreatedAtAction(nameof(GetMeals), new { id = meal.Id }, response);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteMeal(Guid id, CancellationToken cancellationToken)
    {
        var userId = User.GetUserId();
        if (userId == Guid.Empty)
        {
            return Unauthorized();
        }

        var meal = await _dbContext.MealLogs.FirstOrDefaultAsync(m => m.Id == id && m.UserId == userId, cancellationToken);
        if (meal is null)
        {
            return NotFound();
        }

        _dbContext.MealLogs.Remove(meal);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return NoContent();
    }
}

