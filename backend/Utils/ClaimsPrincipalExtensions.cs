using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace Backend.Utils;

public static class ClaimsPrincipalExtensions
{
    public static Guid GetUserId(this ClaimsPrincipal principal)
    {
        var idValue = principal.FindFirstValue(ClaimTypes.NameIdentifier) ?? principal.FindFirstValue(JwtRegisteredClaimNames.Sub);
        return Guid.TryParse(idValue, out var id) ? id : Guid.Empty;
    }
}

