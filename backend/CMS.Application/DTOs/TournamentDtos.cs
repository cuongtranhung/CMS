using CMS.Core.Enums;

namespace CMS.Application.DTOs;

/// <summary>
/// DTO hiển thị thông tin giải đấu
/// </summary>
public class TournamentDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public TournamentFormat Format { get; set; }
    public TournamentStatus Status { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public DateTime RegistrationDeadline { get; set; }
    public decimal EntryFee { get; set; }
    public int MaxParticipants { get; set; }
    public int CurrentParticipants { get; set; }
    public decimal TotalPrizePool { get; set; }
    public Guid? VenueId { get; set; }
    public string? VenueName { get; set; }
    public DateTime CreatedAt { get; set; }
}

/// <summary>
/// DTO tạo giải đấu mới
/// </summary>
public class CreateTournamentDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public TournamentFormat Format { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public DateTime RegistrationDeadline { get; set; }
    public decimal EntryFee { get; set; }
    public int MaxParticipants { get; set; } = 32;
    public decimal TotalPrizePool { get; set; }
    public Guid? VenueId { get; set; }
}

/// <summary>
/// DTO cập nhật giải đấu
/// </summary>
public class UpdateTournamentDto
{
    public string? Name { get; set; }
    public string? Description { get; set; }
    public TournamentFormat? Format { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public DateTime? RegistrationDeadline { get; set; }
    public decimal? EntryFee { get; set; }
    public int? MaxParticipants { get; set; }
    public decimal? TotalPrizePool { get; set; }
}

/// <summary>
/// DTO query tìm kiếm giải đấu
/// </summary>
public class TournamentQueryDto
{
    public TournamentStatus? Status { get; set; }
    public TournamentFormat? Format { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public Guid? VenueId { get; set; }
}

/// <summary>
/// DTO dashboard giải đấu
/// </summary>
public class TournamentDashboardDto
{
    public Guid TournamentId { get; set; }
    public string TournamentName { get; set; } = string.Empty;
    public int CurrentParticipants { get; set; }
    public int MaxParticipants { get; set; }
    public decimal TotalRevenue { get; set; }
    public int TotalMatches { get; set; }
    public int CompletedMatches { get; set; }
    public double? AverageCSAT { get; set; }
    public int TotalPhotos { get; set; }
}

/// <summary>
/// DTO thông tin vận động viên tham gia
/// </summary>
public class ParticipantDto
{
    public Guid Id { get; set; }
    public Guid TournamentId { get; set; }
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string? UserPhone { get; set; }
    public int? SeedNumber { get; set; }
    public bool PaymentCompleted { get; set; }
    public DateTime RegisteredAt { get; set; }
}

/// <summary>
/// DTO đăng ký tham gia giải đấu
/// </summary>
public class RegisterParticipantDto
{
    public Guid UserId { get; set; }
    public Guid PaymentMethodId { get; set; }
    public string? Notes { get; set; }
}

/// <summary>
/// DTO cập nhật seeding
/// </summary>
public class UpdateSeedDto
{
    public int SeedNumber { get; set; }
}

/// <summary>
/// DTO bracket (bảng đấu)
/// </summary>
public class BracketDto
{
    public Guid TournamentId { get; set; }
    public TournamentFormat Format { get; set; }
    public List<RoundDto> Rounds { get; set; } = new();
}

/// <summary>
/// DTO vòng đấu
/// </summary>
public class RoundDto
{
    public int RoundNumber { get; set; }
    public string RoundName { get; set; } = string.Empty;
    public List<MatchDto> Matches { get; set; } = new();
}

/// <summary>
/// DTO trận đấu
/// </summary>
public class MatchDto
{
    public Guid Id { get; set; }
    public Guid TournamentId { get; set; }
    public int RoundNumber { get; set; }
    public int MatchNumber { get; set; }
    public Guid? Participant1Id { get; set; }
    public string? Participant1Name { get; set; }
    public Guid? Participant2Id { get; set; }
    public string? Participant2Name { get; set; }
    public int? Participant1Score { get; set; }
    public int? Participant2Score { get; set; }
    public Guid? WinnerId { get; set; }
    public string? WinnerName { get; set; }
    public MatchStatus Status { get; set; }
    public DateTime? ScheduledTime { get; set; }
    public Guid? CourtId { get; set; }
    public string? CourtName { get; set; }
}

/// <summary>
/// DTO cập nhật tỷ số
/// </summary>
public class UpdateScoreDto
{
    public int Participant1Score { get; set; }
    public int Participant2Score { get; set; }
}

/// <summary>
/// DTO lịch thi đấu
/// </summary>
public class MatchScheduleDto
{
    public DateTime Date { get; set; }
    public List<MatchDto> Matches { get; set; } = new();
}

/// <summary>
/// DTO bảng xếp hạng (cho Round Robin)
/// </summary>
public class StandingDto
{
    public Guid ParticipantId { get; set; }
    public string ParticipantName { get; set; } = string.Empty;
    public int MatchesPlayed { get; set; }
    public int Wins { get; set; }
    public int Losses { get; set; }
    public int Points { get; set; }
    public int Rank { get; set; }
}

/// <summary>
/// DTO kết quả giải đấu
/// </summary>
public class TournamentResultDto
{
    public Guid TournamentId { get; set; }
    public string TournamentName { get; set; } = string.Empty;
    public Guid? ChampionId { get; set; }
    public string? ChampionName { get; set; }
    public Guid? RunnerUpId { get; set; }
    public string? RunnerUpName { get; set; }
    public List<Guid>? ThirdPlaceIds { get; set; }
    public List<string>? ThirdPlaceNames { get; set; }
}

/// <summary>
/// DTO cấu trúc giải thưởng
/// </summary>
public class PrizeDto
{
    public Guid Id { get; set; }
    public Guid TournamentId { get; set; }
    public int Position { get; set; }
    public string PositionName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public Guid? WinnerId { get; set; }
    public string? WinnerName { get; set; }
    public bool Distributed { get; set; }
}

/// <summary>
/// DTO thiết lập giải thưởng
/// </summary>
public class SetupPrizeDto
{
    public int Position { get; set; }
    public string PositionName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
}

/// <summary>
/// DTO phân phối giải thưởng
/// </summary>
public class DistributePrizesDto
{
    public List<PrizeDistributionDto> Distributions { get; set; } = new();
}

public class PrizeDistributionDto
{
    public Guid PrizeId { get; set; }
    public Guid WinnerId { get; set; }
}

/// <summary>
/// DTO ảnh giải đấu
/// </summary>
public class TournamentPhotoDto
{
    public Guid Id { get; set; }
    public Guid TournamentId { get; set; }
    public string Url { get; set; } = string.Empty;
    public string? Caption { get; set; }
    public DateTime UploadedAt { get; set; }
    public string? UploadedBy { get; set; }
}

/// <summary>
/// DTO upload ảnh
/// </summary>
public class UploadPhotoDto
{
    public string Url { get; set; } = string.Empty;
    public string? Caption { get; set; }
}

/// <summary>
/// DTO phân tích giải đấu
/// </summary>
public class TournamentAnalyticsDto
{
    public Guid TournamentId { get; set; }
    public string TournamentName { get; set; } = string.Empty;
    public decimal TotalRevenue { get; set; }
    public int TotalParticipants { get; set; }
    public int TotalMatches { get; set; }
    public double? AverageCSAT { get; set; }
    public int TotalPhotos { get; set; }
    public Dictionary<string, int> ParticipantsBySkillLevel { get; set; } = new();
    public Dictionary<DateTime, int> MatchesByDate { get; set; } = new();
}
