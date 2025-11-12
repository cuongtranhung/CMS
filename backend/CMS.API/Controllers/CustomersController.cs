using Microsoft.AspNetCore.Mvc;
using CMS.Application.DTOs;
using CMS.Application.DTOs.Common;

namespace CMS.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CustomersController : ControllerBase
{
    private readonly ILogger<CustomersController> _logger;

    public CustomersController(ILogger<CustomersController> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Lấy danh sách customers với bộ lọc RFM, loyalty tier, last visit, total spent
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<ApiResponse<IEnumerable<CustomerDto>>>> GetCustomers([FromQuery] CustomerQueryDto query)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var customers = GenerateMockCustomers(query);

            return Ok(ApiResponse<IEnumerable<CustomerDto>>.SuccessResponse(
                customers,
                $"Lấy danh sách {customers.Count} khách hàng thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy danh sách customers");
            return StatusCode(500, ApiResponse<IEnumerable<CustomerDto>>.ErrorResponse(
                "Có lỗi xảy ra khi lấy danh sách khách hàng",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy chi tiết customer theo ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> GetCustomer(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var customer = new CustomerDto
            {
                Id = id,
                FullName = "Nguyễn Văn An",
                Email = "nguyenvanan@example.com",
                Phone = "+84901234567",
                DateOfBirth = new DateTime(1990, 5, 15),
                Gender = "male",
                SkillLevel = 4.5m,
                Status = "active",
                RfmSegment = "Champions",
                RecencyScore = 5,
                FrequencyScore = 5,
                MonetaryScore = 5,
                LoyaltyTier = "Gold",
                LoyaltyPoints = 2500,
                TotalSpent = 8500000,
                TotalBookings = 45,
                LastVisit = DateTime.UtcNow.AddDays(-3),
                FirstVisit = DateTime.UtcNow.AddMonths(-6),
                DaysSinceLastVisit = 3,
                CreatedAt = DateTime.UtcNow.AddMonths(-6),
                UpdatedAt = DateTime.UtcNow
            };

            if (customer == null)
            {
                return NotFound(ApiResponse<CustomerDto>.ErrorResponse("Không tìm thấy khách hàng"));
            }

            return Ok(ApiResponse<CustomerDto>.SuccessResponse(customer, "Lấy thông tin khách hàng thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy chi tiết customer {CustomerId}", id);
            return StatusCode(500, ApiResponse<CustomerDto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy thông tin khách hàng",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Lấy customer 360° profile view với full history
    /// </summary>
    [HttpGet("{id}/profile-360")]
    public async Task<ActionResult<ApiResponse<CustomerProfile360Dto>>> GetCustomerProfile360(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var profile = new CustomerProfile360Dto
            {
                Id = id,
                FullName = "Nguyễn Văn An",
                Email = "nguyenvanan@example.com",
                Phone = "+84901234567",
                DateOfBirth = new DateTime(1990, 5, 15),
                Gender = "male",
                SkillLevel = 4.5m,
                Status = "active",
                RfmInfo = new RfmSegmentInfo
                {
                    Segment = "Champions",
                    SegmentDescription = "Khách hàng VIP - Mua gần đây, mua thường xuyên và chi tiêu cao",
                    RecencyScore = 5,
                    FrequencyScore = 5,
                    MonetaryScore = 5,
                    LastPurchaseDate = DateTime.UtcNow.AddDays(-3),
                    DaysSinceLastPurchase = 3,
                    TotalTransactions = 45,
                    TotalSpent = 8500000
                },
                Loyalty = new LoyaltyInfo
                {
                    Tier = "Gold",
                    Points = 2500,
                    PointsToNextTier = 500,
                    LifetimeValue = 8500000,
                    MemberSince = DateTime.UtcNow.AddMonths(-6)
                },
                BookingStats = new BookingSummary
                {
                    TotalBookings = 45,
                    CompletedBookings = 42,
                    CancelledBookings = 2,
                    NoShowCount = 1,
                    AverageBookingValue = 188888,
                    FavoriteCourtType = "Pickleball",
                    PreferredTimeSlot = "18:00-20:00"
                },
                PaymentStats = new PaymentSummary
                {
                    TotalPaid = 8500000,
                    OutstandingDebt = 0,
                    AverageTransactionValue = 188888,
                    PreferredPaymentMethod = "MoMo",
                    OnTimePaymentRate = 98
                },
                Timeline = GenerateMockTimeline(),
                CurrentMembership = new MembershipInfo
                {
                    Id = Guid.NewGuid(),
                    PlanName = "Gold Monthly",
                    Status = "active",
                    StartDate = DateTime.UtcNow.AddMonths(-1),
                    ExpiryDate = DateTime.UtcNow.AddMonths(2),
                    DaysRemaining = 60,
                    AutoRenew = true
                },
                SupportStats = new SupportSummary
                {
                    TotalTickets = 3,
                    OpenTickets = 0,
                    ResolvedTickets = 3,
                    AverageCsat = 4.7m,
                    LastContactDate = DateTime.UtcNow.AddMonths(-2)
                }
            };

            return Ok(ApiResponse<CustomerProfile360Dto>.SuccessResponse(
                profile,
                "Lấy profile 360° khách hàng thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi lấy profile 360 của customer {CustomerId}", id);
            return StatusCode(500, ApiResponse<CustomerProfile360Dto>.ErrorResponse(
                "Có lỗi xảy ra khi lấy profile khách hàng",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tạo mới customer (quick add)
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> CreateCustomer([FromBody] CreateCustomerDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var customer = new CustomerDto
            {
                Id = Guid.NewGuid(),
                FullName = $"{request.FirstName} {request.LastName}",
                Email = request.Email,
                Phone = request.Phone,
                DateOfBirth = request.DateOfBirth,
                Gender = request.Gender,
                SkillLevel = request.SkillLevel,
                Status = "active",
                RfmSegment = "New",
                RecencyScore = 0,
                FrequencyScore = 0,
                MonetaryScore = 0,
                LoyaltyTier = "Bronze",
                LoyaltyPoints = 0,
                TotalSpent = 0,
                TotalBookings = 0,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            return CreatedAtAction(
                nameof(GetCustomer),
                new { id = customer.Id },
                ApiResponse<CustomerDto>.SuccessResponse(customer, "Tạo khách hàng thành công")
            );
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tạo customer");
            return StatusCode(500, ApiResponse<CustomerDto>.ErrorResponse(
                "Có lỗi xảy ra khi tạo khách hàng",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Cập nhật thông tin customer
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<CustomerDto>>> UpdateCustomer(Guid id, [FromBody] UpdateCustomerDto request)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call
            var customer = new CustomerDto
            {
                Id = id,
                FullName = $"{request.FirstName} {request.LastName}",
                Email = request.Email ?? "updated@example.com",
                Phone = request.Phone ?? "+84901234567",
                DateOfBirth = request.DateOfBirth,
                Gender = request.Gender,
                SkillLevel = request.SkillLevel,
                Status = request.Status ?? "active",
                UpdatedAt = DateTime.UtcNow
            };

            return Ok(ApiResponse<CustomerDto>.SuccessResponse(customer, "Cập nhật khách hàng thành công"));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi cập nhật customer {CustomerId}", id);
            return StatusCode(500, ApiResponse<CustomerDto>.ErrorResponse(
                "Có lỗi xảy ra khi cập nhật khách hàng",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Xóa customer (soft delete)
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteCustomer(Guid id)
    {
        try
        {
            await Task.CompletedTask;
            // TODO: Implement repository call (soft delete)
            return Ok(ApiResponse<object>.SuccessResponse(
                new { id, deletedAt = DateTime.UtcNow },
                "Xóa khách hàng thành công"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi xóa customer {CustomerId}", id);
            return StatusCode(500, ApiResponse<object>.ErrorResponse(
                "Có lỗi xảy ra khi xóa khách hàng",
                new List<string> { ex.Message }
            ));
        }
    }

    /// <summary>
    /// Tìm kiếm customers theo name/email/phone
    /// </summary>
    [HttpGet("search")]
    public async Task<ActionResult<ApiResponse<IEnumerable<CustomerDto>>>> SearchCustomers([FromQuery] string q)
    {
        try
        {
            await Task.CompletedTask;
            if (string.IsNullOrWhiteSpace(q))
            {
                return BadRequest(ApiResponse<IEnumerable<CustomerDto>>.ErrorResponse(
                    "Vui lòng nhập từ khóa tìm kiếm"
                ));
            }

            // TODO: Implement repository call
            var customers = new List<CustomerDto>
            {
                new CustomerDto
                {
                    Id = Guid.NewGuid(),
                    FullName = "Nguyễn Văn An",
                    Email = "nguyenvanan@example.com",
                    Phone = "+84901234567",
                    Status = "active",
                    RfmSegment = "Champions",
                    LoyaltyTier = "Gold",
                    TotalSpent = 8500000,
                    TotalBookings = 45
                }
            };

            return Ok(ApiResponse<IEnumerable<CustomerDto>>.SuccessResponse(
                customers,
                $"Tìm thấy {customers.Count} khách hàng với từ khóa '{q}'"
            ));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Lỗi khi tìm kiếm customers với query: {Query}", q);
            return StatusCode(500, ApiResponse<IEnumerable<CustomerDto>>.ErrorResponse(
                "Có lỗi xảy ra khi tìm kiếm khách hàng",
                new List<string> { ex.Message }
            ));
        }
    }

    #region Mock Data Generators

    private List<CustomerDto> GenerateMockCustomers(CustomerQueryDto query)
    {
        var customers = new List<CustomerDto>();
        var rfmSegments = new[] { "Champions", "Loyal", "Potential", "New", "AtRisk", "Hibernating", "Lost" };
        var loyaltyTiers = new[] { "Bronze", "Silver", "Gold", "Platinum" };

        for (int i = 0; i < 20; i++)
        {
            customers.Add(new CustomerDto
            {
                Id = Guid.NewGuid(),
                FullName = $"Khách hàng {i + 1}",
                Email = $"customer{i + 1}@example.com",
                Phone = $"+8490{1234567 + i}",
                Status = "active",
                RfmSegment = rfmSegments[i % rfmSegments.Length],
                RecencyScore = Random.Shared.Next(1, 6),
                FrequencyScore = Random.Shared.Next(1, 6),
                MonetaryScore = Random.Shared.Next(1, 6),
                LoyaltyTier = loyaltyTiers[i % loyaltyTiers.Length],
                LoyaltyPoints = Random.Shared.Next(0, 5000),
                TotalSpent = Random.Shared.Next(100000, 10000000),
                TotalBookings = Random.Shared.Next(1, 100),
                LastVisit = DateTime.UtcNow.AddDays(-Random.Shared.Next(1, 180)),
                FirstVisit = DateTime.UtcNow.AddMonths(-Random.Shared.Next(1, 24)),
                DaysSinceLastVisit = Random.Shared.Next(1, 180),
                CreatedAt = DateTime.UtcNow.AddMonths(-Random.Shared.Next(1, 24)),
                UpdatedAt = DateTime.UtcNow
            });
        }

        return customers;
    }

    private List<ActivityTimelineItem> GenerateMockTimeline()
    {
        return new List<ActivityTimelineItem>
        {
            new ActivityTimelineItem
            {
                Id = Guid.NewGuid(),
                Type = "booking",
                Title = "Đặt sân Pickleball",
                Description = "Sân P1 - 18:00-19:30",
                Timestamp = DateTime.UtcNow.AddDays(-3),
                Icon = "calendar",
                Color = "blue"
            },
            new ActivityTimelineItem
            {
                Id = Guid.NewGuid(),
                Type = "payment",
                Title = "Thanh toán booking",
                Description = "200,000đ - MoMo",
                Timestamp = DateTime.UtcNow.AddDays(-3),
                Icon = "payment",
                Color = "green"
            },
            new ActivityTimelineItem
            {
                Id = Guid.NewGuid(),
                Type = "membership",
                Title = "Gia hạn gói Gold",
                Description = "Thanh toán 2,000,000đ",
                Timestamp = DateTime.UtcNow.AddMonths(-1),
                Icon = "star",
                Color = "yellow"
            }
        };
    }

    #endregion
}
