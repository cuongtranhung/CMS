using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using CMS.Infrastructure.Data;
using CMS.Core.Entities;

namespace CMS.API.Controllers
{
    [Route("api/v1/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
                await Task.CompletedTask;
                
                // Find user by email
                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.Email == request.Email && u.DeletedAt == null);

                if (user == null)
                {
                    return Unauthorized(new { message = "Email hoặc mật khẩu không đúng" });
                }

                // Verify password (using BCrypt)
                bool isPasswordValid = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);

                if (!isPasswordValid)
                {
                    return Unauthorized(new { message = "Email hoặc mật khẩu không đúng" });
                }

                // Check if user is active
                if (user.Status != "active")
                {
                    return Unauthorized(new { message = "Tài khoản đã bị khóa hoặc chưa được kích hoạt" });
                }

                // Generate JWT token
                var token = GenerateJwtToken(user);

                // Return response
                return Ok(new
                {
                    accessToken = token,
                    user = new
                    {
                        id = user.Id,
                        email = user.Email,
                        name = user.FullName,
                        role = "admin", // TODO: Get from user_roles table
                        tenantId = user.TenantId
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Đã xảy ra lỗi khi đăng nhập", error = ex.Message });
            }
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            try
            {
                await Task.CompletedTask;
                
                // Check if email already exists
                var existingUser = await _context.Users
                    .FirstOrDefaultAsync(u => u.Email == request.Email && u.DeletedAt == null);

                if (existingUser != null)
                {
                    return Conflict(new { message = "Email này đã được đăng ký" });
                }

                // Hash password
                var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password, 12);

                // Create new user
                var user = new User
                {
                    Id = Guid.NewGuid(),
                    TenantId = Guid.Parse("11111111-1111-1111-1111-111111111111"),
                    Email = request.Email,
                    Phone = request.Phone,
                    PasswordHash = passwordHash,
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    Status = "active",
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Đăng ký thành công", userId = user.Id });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Đã xảy ra lỗi khi đăng ký", error = ex.Message });
            }
        }

        [HttpGet("me")]
        public async Task<IActionResult> GetCurrentUser()
        {
            try
            {
                await Task.CompletedTask;
                
                // Get user ID from JWT token
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized(new { message = "Token không hợp lệ" });
                }

                var user = await _context.Users
                    .FirstOrDefaultAsync(u => u.Id == Guid.Parse(userId) && u.DeletedAt == null);

                if (user == null)
                {
                    return NotFound(new { message = "Người dùng không tồn tại" });
                }

                return Ok(new
                {
                    id = user.Id,
                    email = user.Email,
                    name = user.FullName,
                    role = "admin",
                    tenantId = user.TenantId
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Đã xảy ra lỗi", error = ex.Message });
            }
        }

        private string GenerateJwtToken(User user)
        {
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
                _configuration["Jwt:Secret"] ?? "your-super-secret-key-min-32-characters-long-for-security"));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim("tenant_id", user.TenantId.ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"] ?? "CMS.API",
                audience: _configuration["Jwt:Audience"] ?? "CMS.Client",
                claims: claims,
                expires: DateTime.UtcNow.AddHours(24),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }

    // Request DTOs
    public class LoginRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class RegisterRequest
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string VenueName { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
    }
}
