using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos.Auth;

public class RegisterRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(6)]
    public string Password { get; set; } = string.Empty;

    [Required]
    [MaxLength(256)]
    public string FullName { get; set; } = string.Empty;

    public DateTime? DateOfBirth { get; set; }
    public double? HeightCm { get; set; }
    public double? WeightKg { get; set; }
    public string ActivityLevel { get; set; } = "moderate";
    public string PrimaryGoal { get; set; } = "maintain";
}

