namespace CMS.Core.Enums;

/// <summary>
/// Trạng thái thuê thiết bị
/// </summary>
public enum RentalStatus
{
    Active = 0,    // Đang thuê
    Returned = 1,  // Đã trả
    Overdue = 2,   // Quá hạn
    Lost = 3       // Mất
}
