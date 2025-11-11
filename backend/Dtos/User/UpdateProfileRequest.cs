using System.ComponentModel.DataAnnotations;

namespace Backend.Dtos.User;

public class UpdateProfileRequest
{
    [Required]
    [MaxLength(256)]
    public string FullName { get; set; } = string.Empty;

    public DateTime? DateOfBirth { get; set; }
    public double? HeightCm { get; set; }
    public double? WeightKg { get; set; }
    public string ActivityLevel { get; set; } = string.Empty;
    public string PrimaryGoal { get; set; } = string.Empty;
}

