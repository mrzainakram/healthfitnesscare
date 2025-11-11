using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Backend.SignalR;

[Authorize]
public class DashboardHub : Hub
{
    public override Task OnConnectedAsync()
    {
        var userId = Context.User?.FindFirst("sub")?.Value;
        if (!string.IsNullOrEmpty(userId))
        {
            Groups.AddToGroupAsync(Context.ConnectionId, $"user-{userId}");
        }

        return base.OnConnectedAsync();
    }
}

