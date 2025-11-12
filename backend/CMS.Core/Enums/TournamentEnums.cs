namespace CMS.Core.Enums;

/// <summary>
/// Trạng thái giải đấu
/// </summary>
public enum TournamentStatus
{
    /// <summary>Sắp diễn ra</summary>
    Upcoming = 0,

    /// <summary>Đang diễn ra</summary>
    Ongoing = 1,

    /// <summary>Đã hoàn thành</summary>
    Completed = 2,

    /// <summary>Đã hủy</summary>
    Cancelled = 3
}

/// <summary>
/// Định dạng giải đấu
/// </summary>
public enum TournamentFormat
{
    /// <summary>Loại trực tiếp (Single Elimination)</summary>
    SingleElimination = 0,

    /// <summary>Loại kép (Double Elimination)</summary>
    DoubleElimination = 1,

    /// <summary>Vòng tròn (Round Robin)</summary>
    RoundRobin = 2
}

/// <summary>
/// Trạng thái trận đấu
/// </summary>
public enum MatchStatus
{
    /// <summary>Đã lên lịch</summary>
    Scheduled = 0,

    /// <summary>Đang diễn ra</summary>
    InProgress = 1,

    /// <summary>Đã hoàn thành</summary>
    Completed = 2,

    /// <summary>Walkover (đối thủ không tham gia)</summary>
    Walkover = 3
}
