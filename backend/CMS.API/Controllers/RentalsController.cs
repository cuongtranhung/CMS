using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;
using CMS.Core.Enums;

namespace CMS.API.Controllers;

/// <summary>
/// Controller quản lý cho thuê thiết bị
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class RentalsController : ControllerBase
{
    private readonly ILogger<RentalsController> _logger;

    public RentalsController(ILogger<RentalsController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách tất cả cho thuê
    /// </summary>
    /// <param name="query">Bộ lọc (status, customerId, equipmentId)</param>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<RentalDto>>>> GetAllRentals([FromQuery] RentalQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            var rentals = new List<RentalDto>
            {
                new RentalDto
                {
                    Id = Guid.NewGuid(),
                    CustomerId = Guid.NewGuid(),
                    CustomerName = "Nguyễn Văn A",
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Vợt Pickleball Selkirk",
                    RentalDate = DateTime.UtcNow.AddDays(-2),
                    ExpectedReturnDate = DateTime.UtcNow.AddDays(1),
                    Status = RentalStatus.Active,
                    RentalPrice = 150000,
                    DepositAmount = 300000,
                    ConditionAtRental = EquipmentCondition.Good,
                    VenueId = Guid.NewGuid(),
                    CreatedAt = DateTime.UtcNow.AddDays(-2)
                },
                new RentalDto
                {
                    Id = Guid.NewGuid(),
                    CustomerId = Guid.NewGuid(),
                    CustomerName = "Trần Thị B",
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = "Giày Nike Air Zoom",
                    RentalDate = DateTime.UtcNow.AddDays(-5),
                    ExpectedReturnDate = DateTime.UtcNow.AddDays(-1),
                    Status = RentalStatus.Overdue,
                    RentalPrice = 90000,
                    DepositAmount = 180000,
                    LateFee = 20000,
                    ConditionAtRental = EquipmentCondition.Good,
                    VenueId = Guid.NewGuid(),
                    CreatedAt = DateTime.UtcNow.AddDays(-5)
                }
            };

            // Apply filters
            if (query.Status.HasValue)
            {
                rentals = rentals.Where(r => r.Status == query.Status.Value).ToList();
            }

            if (query.CustomerId.HasValue)
            {
                rentals = rentals.Where(r => r.CustomerId == query.CustomerId.Value).ToList();
            }

            if (query.EquipmentId.HasValue)
            {
                rentals = rentals.Where(r => r.EquipmentId == query.EquipmentId.Value).ToList();
            }

            return Ok(ApiResponse<IEnumerable<RentalDto>>.SuccessResponse(
                rentals,
                $"Lấy danh sách {rentals.Count} cho thuê thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách cho thuê");
            return StatusCode(500, ApiResponse<IEnumerable<RentalDto>>.ErrorResponse(
                "Lỗi khi lấy danh sách cho thuê"
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết cho thuê
    /// </summary>
    /// <param name="id">ID cho thuê</param>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<RentalDto>>> GetRentalById(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            var rental = new RentalDto
            {
                Id = id,
                CustomerId = Guid.NewGuid(),
                CustomerName = "Nguyễn Văn A",
                EquipmentId = Guid.NewGuid(),
                EquipmentName = "Vợt Pickleball Selkirk Vanguard Power Air",
                RentalDate = DateTime.UtcNow.AddDays(-2),
                ExpectedReturnDate = DateTime.UtcNow.AddDays(1),
                Status = RentalStatus.Active,
                RentalPrice = 150000,
                DepositAmount = 300000,
                ConditionAtRental = EquipmentCondition.Good,
                Notes = "Khách hàng thân thiết",
                VenueId = Guid.NewGuid(),
                CreatedAt = DateTime.UtcNow.AddDays(-2)
            };

            return Ok(ApiResponse<RentalDto>.SuccessResponse(
                rental,
                "Lấy chi tiết cho thuê thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết cho thuê {RentalId}", id);
            return StatusCode(500, ApiResponse<RentalDto>.ErrorResponse(
                "Lỗi khi lấy chi tiết cho thuê"
            ));
        }
    }

    /// <summary>
    /// Lấy danh sách cho thuê đang hoạt động (38 items)
    /// </summary>
    [HttpGet("active")]
    public async Task<ActionResult<ApiResponse<IEnumerable<RentalDto>>>> GetActiveRentals()
    {
        try
        {
            await Task.CompletedTask;
            var rentals = new List<RentalDto>();

            // Generate 38 active rentals
            for (int i = 0; i < 38; i++)
            {
                rentals.Add(new RentalDto
                {
                    Id = Guid.NewGuid(),
                    CustomerId = Guid.NewGuid(),
                    CustomerName = $"Khách hàng {i + 1}",
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = i % 3 == 0 ? "Vợt Pickleball" : i % 3 == 1 ? "Giày Nike" : "Bóng Dura",
                    RentalDate = DateTime.UtcNow.AddDays(-1 * (i % 5)),
                    ExpectedReturnDate = DateTime.UtcNow.AddDays(1 + (i % 3)),
                    Status = RentalStatus.Active,
                    RentalPrice = 50000 + (i * 1000),
                    DepositAmount = 100000 + (i * 2000),
                    ConditionAtRental = EquipmentCondition.Good,
                    VenueId = Guid.NewGuid(),
                    CreatedAt = DateTime.UtcNow.AddDays(-1 * (i % 5))
                });
            }

            return Ok(ApiResponse<IEnumerable<RentalDto>>.SuccessResponse(
                rentals,
                $"Lấy danh sách {rentals.Count} cho thuê đang hoạt động"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy cho thuê đang hoạt động");
            return StatusCode(500, ApiResponse<IEnumerable<RentalDto>>.ErrorResponse(
                "Lỗi khi lấy cho thuê đang hoạt động"
            ));
        }
    }

    /// <summary>
    /// Lấy danh sách cho thuê quá hạn (5 alerts)
    /// </summary>
    [HttpGet("overdue")]
    public async Task<ActionResult<ApiResponse<IEnumerable<RentalDto>>>> GetOverdueRentals()
    {
        try
        {
            await Task.CompletedTask;
            var rentals = new List<RentalDto>();

            // Generate 5 overdue rentals
            for (int i = 0; i < 5; i++)
            {
                rentals.Add(new RentalDto
                {
                    Id = Guid.NewGuid(),
                    CustomerId = Guid.NewGuid(),
                    CustomerName = $"Khách quá hạn {i + 1}",
                    EquipmentId = Guid.NewGuid(),
                    EquipmentName = $"Thiết bị {i + 1}",
                    RentalDate = DateTime.UtcNow.AddDays(-7 - i),
                    ExpectedReturnDate = DateTime.UtcNow.AddDays(-2 - i),
                    Status = RentalStatus.Overdue,
                    RentalPrice = 100000,
                    DepositAmount = 200000,
                    LateFee = 20000 * (i + 1),
                    ConditionAtRental = EquipmentCondition.Good,
                    VenueId = Guid.NewGuid(),
                    CreatedAt = DateTime.UtcNow.AddDays(-7 - i)
                });
            }

            return Ok(ApiResponse<IEnumerable<RentalDto>>.SuccessResponse(
                rentals,
                $"Có {rentals.Count} cho thuê quá hạn cần xử lý"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy cho thuê quá hạn");
            return StatusCode(500, ApiResponse<IEnumerable<RentalDto>>.ErrorResponse(
                "Lỗi khi lấy cho thuê quá hạn"
            ));
        }
    }

    /// <summary>
    /// Tạo cho thuê mới (multi-item cart, deposit 2x price)
    /// </summary>
    /// <param name="dto">Thông tin cho thuê</param>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<RentalDto>>> CreateRental([FromBody] CreateRentalDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // Calculate total price and deposit (2x)
            decimal totalPrice = dto.Items.Count * 50000; // Simplified calculation
            decimal depositAmount = totalPrice * 2;

            var rental = new RentalDto
            {
                Id = Guid.NewGuid(),
                CustomerId = dto.CustomerId,
                CustomerName = "Khách hàng mới",
                EquipmentId = dto.Items.First().EquipmentId,
                EquipmentName = "Thiết bị",
                RentalDate = dto.RentalDate,
                ExpectedReturnDate = dto.ExpectedReturnDate,
                Status = RentalStatus.Active,
                RentalPrice = totalPrice,
                DepositAmount = depositAmount,
                ConditionAtRental = dto.Items.First().ConditionAtRental,
                Notes = dto.Notes,
                VenueId = dto.VenueId,
                CreatedAt = DateTime.UtcNow
            };

            _logger.LogInformation("Đã tạo cho thuê mới: {RentalId}, Số lượng: {ItemCount}, Tổng: {TotalPrice}đ, Cọc: {Deposit}đ",
                rental.Id, dto.Items.Count, totalPrice, depositAmount);

            return CreatedAtAction(
                nameof(GetRentalById),
                new { id = rental.Id },
                ApiResponse<RentalDto>.SuccessResponse(
                    rental,
                    $"Tạo cho thuê thành công. Cọc: {depositAmount:N0}đ (2x giá thuê)"
                )
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo cho thuê mới");
            return StatusCode(500, ApiResponse<RentalDto>.ErrorResponse(
                "Lỗi khi tạo cho thuê mới"
            ));
        }
    }

    /// <summary>
    /// Trả thiết bị (condition check, late fee calc)
    /// </summary>
    /// <param name="id">ID cho thuê</param>
    /// <param name="dto">Thông tin trả</param>
    [HttpPut("{id}/return")]
    public async Task<ActionResult<ApiResponse<RentalDto>>> ReturnRental(Guid id, [FromBody] ReturnRentalDto dto)
    {
        try
        {
            await Task.CompletedTask;
            // Calculate late fee
            var expectedReturn = DateTime.UtcNow.AddDays(-1);
            var lateDays = (dto.ActualReturnDate - expectedReturn).Days;
            var lateFee = lateDays > 0 ? lateDays * 20000 : 0;

            var rental = new RentalDto
            {
                Id = id,
                CustomerId = Guid.NewGuid(),
                CustomerName = "Nguyễn Văn A",
                EquipmentId = Guid.NewGuid(),
                EquipmentName = "Vợt Pickleball Selkirk",
                RentalDate = DateTime.UtcNow.AddDays(-3),
                ExpectedReturnDate = expectedReturn,
                ActualReturnDate = dto.ActualReturnDate,
                Status = RentalStatus.Returned,
                RentalPrice = 150000,
                DepositAmount = 300000,
                LateFee = lateFee,
                ConditionAtRental = EquipmentCondition.Good,
                ConditionAtReturn = dto.ConditionAtReturn,
                Notes = dto.Notes,
                VenueId = Guid.NewGuid(),
                CreatedAt = DateTime.UtcNow.AddDays(-3)
            };

            _logger.LogInformation("Đã trả thiết bị: {RentalId}, Tình trạng: {Condition}, Phí trễ: {LateFee}đ",
                id, dto.ConditionAtReturn, lateFee);

            string message = lateFee > 0
                ? $"Trả thiết bị thành công. Phí trễ: {lateFee:N0}đ ({lateDays} ngày)"
                : "Trả thiết bị thành công";

            return Ok(ApiResponse<RentalDto>.SuccessResponse(rental, message));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi trả thiết bị {RentalId}", id);
            return StatusCode(500, ApiResponse<RentalDto>.ErrorResponse(
                "Lỗi khi trả thiết bị"
            ));
        }
    }

    /// <summary>
    /// Gia hạn cho thuê
    /// </summary>
    /// <param name="id">ID cho thuê</param>
    /// <param name="dto">Thông tin gia hạn</param>
    [HttpPost("{id}/extend")]
    public async Task<ActionResult<ApiResponse<RentalDto>>> ExtendRental(Guid id, [FromBody] ExtendRentalDto dto)
    {
        try
        {
            await Task.CompletedTask;
            var rental = new RentalDto
            {
                Id = id,
                CustomerId = Guid.NewGuid(),
                CustomerName = "Nguyễn Văn A",
                EquipmentId = Guid.NewGuid(),
                EquipmentName = "Vợt Pickleball Selkirk",
                RentalDate = DateTime.UtcNow.AddDays(-2),
                ExpectedReturnDate = dto.NewExpectedReturnDate,
                Status = RentalStatus.Active,
                RentalPrice = 150000,
                DepositAmount = 300000,
                ConditionAtRental = EquipmentCondition.Good,
                Notes = dto.Notes,
                VenueId = Guid.NewGuid(),
                CreatedAt = DateTime.UtcNow.AddDays(-2)
            };

            _logger.LogInformation("Đã gia hạn cho thuê: {RentalId}, Ngày mới: {NewDate}",
                id, dto.NewExpectedReturnDate);

            return Ok(ApiResponse<RentalDto>.SuccessResponse(
                rental,
                $"Gia hạn thành công đến {dto.NewExpectedReturnDate:dd/MM/yyyy}"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi gia hạn cho thuê {RentalId}", id);
            return StatusCode(500, ApiResponse<RentalDto>.ErrorResponse(
                "Lỗi khi gia hạn cho thuê"
            ));
        }
    }
}
