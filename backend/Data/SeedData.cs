using Backend.Entities;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public static class SeedData
{
    public static async Task EnsureAdminUserAsync(this ApplicationDbContext context, CancellationToken cancellationToken = default)
    {
        if (await context.Users.AnyAsync(u => u.Role == "admin", cancellationToken))
        {
            return;
        }

        var admin = new User
        {
            Email = "admin@healthfitnesscare.local",
            FullName = "System Admin",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Role = "admin"
        };

        context.Users.Add(admin);
        await context.SaveChangesAsync(cancellationToken);
    }
}

