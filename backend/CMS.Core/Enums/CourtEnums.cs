namespace CMS.Core.Enums;

public enum CourtType
{
    Pickleball = 1,
    Tennis = 2
}

public enum SurfaceType
{
    Indoor = 1,
    Outdoor = 2,
    Covered = 3
}

public enum CourtStatus
{
    Available = 1,
    Occupied = 2,
    Maintenance = 3,
    Reserved = 4
}

public enum PricingType
{
    Standard = 1,
    Peak = 2,
    OffPeak = 3,
    Weekend = 4,
    Holiday = 5
}

public enum MaintenanceType
{
    Routine = 1,
    Emergency = 2,
    Repair = 3,
    Upgrade = 4,
    Cleaning = 5
}

public enum MaintenanceStatus
{
    Scheduled = 1,
    InProgress = 2,
    Completed = 3,
    Cancelled = 4
}
