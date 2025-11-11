using System;

namespace Backend.Entities;

public class SleepLog
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid UserId { get; set; }
    public User? User { get; set; }
    public DateTime StartUtc { get; set; }
    public DateTime EndUtc { get; set; }
    public int SleepQualityScore { get; set; }
    public string Notes { get; set; } = string.Empty;

    public double TotalHours => (EndUtc - StartUtc).TotalHours;
}

