# API Reference

<cite>
**Referenced Files in This Document**   
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [CustomersController.cs](file://backend/CMS.API/Controllers/CustomersController.cs)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs)
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs)
- [ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs)
- [PagedResult.cs](file://backend/CMS.Application/DTOs/Common/PagedResult.cs)
- [CustomerDtos.cs](file://backend/CMS.Application/DTOs/CustomerDtos.cs)
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs)
- [Program.cs](file://backend/CMS.API/Program.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [API Overview](#api-overview)
3. [Authentication](#authentication)
4. [Response Format](#response-format)
5. [Pagination](#pagination)
6. [Error Handling](#error-handling)
7. [Rate Limiting](#rate-limiting)
8. [API Endpoints](#api-endpoints)
9. [DTO Reference](#dto-reference)
10. [Usage Examples](#usage-examples)

## Introduction

This API Reference provides comprehensive documentation for all endpoints in the CMS (Sports Court Management System). The API enables management of venues, courts, bookings, customers, payments, and analytics for sports facility operations. All endpoints follow RESTful principles and return JSON responses wrapped in a standardized response format.

The API is designed for integration with frontend applications, third-party services, and internal business systems. It supports CRUD operations, complex queries with filtering and sorting, and real-time analytics for business intelligence.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L24-L28)

## API Overview

The CMS API is versioned with a v1 prefix and follows REST conventions. All endpoints are secured with JWT authentication, except for public registration and login endpoints.

### Base URL
```
https://api.cms-sports.com/api/v1/
```

### Versioning Strategy
The API uses URL-based versioning with the pattern `/api/v{version}/[controller]`. The current version is v1. Backward compatibility is maintained for at least 12 months after deprecation of any endpoint. Breaking changes will increment the major version number.

### Technology Stack
- ASP.NET Core 7.0
- Entity Framework Core with PostgreSQL
- JWT for authentication
- Swagger/OpenAPI for documentation
- Serilog for structured logging

### Request/Response Format
All requests and responses use JSON format with UTF-8 encoding. The Content-Type header should be set to `application/json`.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L7-L108)

## Authentication

The CMS API uses JWT (JSON Web Token) for authentication and authorization. Most endpoints require a valid access token in the Authorization header.

### Authentication Flow
1. Client sends credentials to `/api/v1/auth/login`
2. Server validates credentials and returns JWT token
3. Client includes token in subsequent requests
4. Token is validated on each request

### Token Structure
Tokens are valid for 24 hours and contain the following claims:
- `nameid`: User ID (GUID)
- `email`: User email address
- `name`: Full name
- `tenant_id`: Tenant ID (GUID)

### Required Headers
```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

### Authentication Endpoints

#### POST /api/v1/auth/login
Authenticate a user and receive an access token.

**Request Body**
```json
{
  "email": "user@example.com",
  "password": "string"
}
```

**Response**
```json
{
  "accessToken": "jwt_token_string",
  "user": {
    "id": "guid",
    "email": "user@example.com",
    "name": "Full Name",
    "role": "admin",
    "tenantId": "guid"
  }
}
```

#### POST /api/v1/auth/register
Register a new user account.

**Request Body**
```json
{
  "firstName": "string",
  "lastName": "string",
  "email": "string",
  "phone": "string",
  "password": "string",
  "venueName": "string",
  "address": "string"
}
```

#### GET /api/v1/auth/me
Get current user information from the authentication token.

**Response**
```json
{
  "id": "guid",
  "email": "user@example.com",
  "name": "Full Name",
  "role": "admin",
  "tenantId": "guid"
}
```

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L25-L184)

## Response Format

All API responses follow a standardized format using the `ApiResponse<T>` wrapper class. This ensures consistent handling of success and error states across all endpoints.

### ApiResponse Structure
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {},
  "errors": []
}
```

### Properties
- **success**: Boolean indicating if the operation was successful
- **message**: Human-readable message about the result
- **data**: The actual response data (null on error)
- **errors**: Array of error messages (present on failure)

### Example Success Response
```json
{
  "success": true,
  "message": "Customer created successfully",
  "data": {
    "id": "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8",
    "fullName": "John Doe",
    "email": "john@example.com"
  },
  "errors": null
}
```

### Example Error Response
```json
{
  "success": false,
  "message": "Validation failed",
  "data": null,
  "errors": [
    "Email is required",
    "Password must be at least 8 characters"
  ]
}
```

**Section sources**
- [ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs#L3-L28)

## Pagination

Most collection endpoints support pagination to improve performance and manage large datasets. The API uses cursor-based pagination with page number and page size parameters.

### Pagination Parameters
- **page**: Page number (1-based, default: 1)
- **pageSize**: Number of items per page (default: 20, max: 100)

### Paged Result Structure
```json
{
  "items": [],
  "totalCount": 0,
  "pageNumber": 1,
  "pageSize": 20,
  "totalPages": 1,
  "hasPrevious": false,
  "hasNext": true
}
```

### Example Paginated Response
```json
{
  "success": true,
  "message": "Customers retrieved successfully",
  "data": {
    "items": [
      {
        "id": "guid",
        "fullName": "John Doe",
        "email": "john@example.com"
      }
    ],
    "totalCount": 150,
    "pageNumber": 1,
    "pageSize": 20,
    "totalPages": 8,
    "hasPrevious": false,
    "hasNext": true
  },
  "errors": null
}
```

**Section sources**
- [PagedResult.cs](file://backend/CMS.Application/DTOs/Common/PagedResult.cs#L3-L11)

## Error Handling

The API returns appropriate HTTP status codes and detailed error information to facilitate debugging and proper error handling.

### HTTP Status Codes
| Code | Meaning | Description |
|------|--------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request parameters or body |
| 401 | Unauthorized | Authentication required or failed |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Resource conflict (e.g., duplicate email) |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |

### Error Response Structure
When an error occurs, the response will have `success: false` and include error details:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "data": null,
  "errors": [
    "Specific error details",
    "Additional context if available"
  ]
}
```

### Common Error Scenarios
- **400 Bad Request**: Missing required fields, invalid data formats, validation failures
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: User lacks required permissions for the operation
- **404 Not Found**: Requested resource does not exist
- **409 Conflict**: Attempt to create duplicate resources (e.g., existing email)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L37-L38)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L89-L91)

## Rate Limiting

The API implements rate limiting to prevent abuse and ensure fair usage across all clients.

### Rate Limit Policies
- **General API**: 100 requests per minute per user
- **Authentication endpoints**: 10 requests per minute per IP
- **Sensitive operations**: 5 requests per minute per user

### Rate Limit Headers
Rate-limited responses include the following headers:
- `X-RateLimit-Limit`: Maximum number of requests allowed
- `X-RateLimit-Remaining`: Number of requests remaining
- `X-RateLimit-Reset`: Time when the rate limit resets (UTC timestamp)

### Exceeding Rate Limits
When the rate limit is exceeded, the API returns a 429 Too Many Requests status code with a response body indicating the retry timeframe.

**Section sources**
- [CLAUDE.md](file://CLAUDE.md#L128-L183)

## API Endpoints

### Customers

#### GET /api/v1/customers
Retrieve a paginated list of customers with optional filtering.

**Parameters**
- **rfmSegment**: Filter by RFM segment (e.g., "Champions", "At Risk")
- **loyaltyTier**: Filter by loyalty tier (e.g., "Gold", "Platinum")
- **lastVisitFrom**: Filter customers who visited after this date
- **lastVisitTo**: Filter customers who visited before this date
- **minTotalSpent**: Minimum total amount spent
- **maxTotalSpent**: Maximum total amount spent
- **status**: Customer status ("active", "inactive")
- **sortBy**: Field to sort by ("createdAt", "totalSpent", "lastVisit")
- **sortOrder**: Sort order ("asc", "desc")
- **page**: Page number (default: 1)
- **pageSize**: Items per page (default: 20)

**Response**
PagedResult<CustomerDto>

#### GET /api/v1/customers/{id}
Retrieve a specific customer by ID.

**Response**
ApiResponse<CustomerDto>

#### POST /api/v1/customers
Create a new customer.

**Request Body**
CreateCustomerDto

**Response**
ApiResponse<CustomerDto>

#### PUT /api/v1/customers/{id}
Update an existing customer.

**Request Body**
UpdateCustomerDto

**Response**
ApiResponse<CustomerDto>

**Section sources**
- [CustomersController.cs](file://backend/CMS.API/Controllers/CustomersController.cs)
- [CustomerDtos.cs](file://backend/CMS.Application/DTOs/CustomerDtos.cs#L146-L193)

### Courts

#### GET /api/v1/courts
Retrieve a list of courts with their current status and pricing.

**Parameters**
- **venueId**: Filter by venue ID
- **sportType**: Filter by sport type ("pickleball", "tennis", "badminton")
- **status**: Filter by court status ("available", "occupied", "maintenance")
- **page**: Page number
- **pageSize**: Items per page

**Response**
PagedResult<CourtDto>

#### GET /api/v1/courts/{id}
Retrieve a specific court by ID.

**Response**
ApiResponse<CourtDto>

#### POST /api/v1/courts
Create a new court.

**Request Body**
CreateCourtDto

**Response**
ApiResponse<CourtDto>

#### PUT /api/v1/courts/{id}
Update an existing court.

**Request Body**
UpdateCourtDto

**Response**
ApiResponse<CourtDto>

#### POST /api/v1/courts/availability
Check court availability for a given time period.

**Request Body**
CourtAvailabilityQueryDto

**Response**
ApiResponse<List<CourtDto>>

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs#L1-L80)

### Analytics

#### GET /api/v1/analytics/utilization/heatmap
Retrieve court utilization heatmap data (24 hours × 7 days).

**Parameters**
- **venueId**: Venue ID
- **startDate**: Start date for heatmap
- **endDate**: End date for heatmap

**Response**
ApiResponse<HeatmapDto>

#### GET /api/v1/analytics/operational
Retrieve operational metrics including booking rates, cancellation rates, and customer retention.

**Parameters**
- **venueId**: Venue ID
- **startDate**: Start date for metrics
- **endDate**: End date for metrics

**Response**
ApiResponse<OperationalMetricsDto>

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L355-L393)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L550-L584)

### Payment Settings

#### GET /api/v1/payment-settings
Retrieve payment gateway configuration.

**Response**
ApiResponse<PaymentSettingsDto>

The response includes configuration for all enabled payment gateways, including:
- Gateway name and display name
- Logo URL
- Fee structure (percentage and fixed fees)
- Minimum and maximum transaction amounts
- Supported currencies

**Section sources**
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs#L17-L52)

## DTO Reference

### Customer DTOs

#### CustomerDto
Represents a customer with RFM metrics and CRM data.

**Properties**
- **id**: Unique identifier (GUID)
- **fullName**: Customer's full name
- **email**: Email address
- **phone**: Phone number
- **dateOfBirth**: Date of birth
- **gender**: Gender
- **skillLevel**: Skill level (0-5 scale)
- **status**: Account status ("active", "inactive")
- **rfmSegment**: RFM segmentation category
- **recencyScore**: Recency score (1-5)
- **frequencyScore**: Frequency score (1-5)
- **monetaryScore**: Monetary score (1-5)
- **loyaltyTier**: Loyalty program tier
- **loyaltyPoints**: Current loyalty points
- **totalSpent**: Total amount spent
- **totalBookings**: Total number of bookings
- **lastVisit**: Date of last visit
- **firstVisit**: Date of first visit
- **daysSinceLastVisit**: Days since last visit
- **createdAt**: Creation timestamp
- **updatedAt**: Last update timestamp

#### CreateCustomerDto
Request object for creating a new customer.

**Properties**
- **firstName**: First name (required)
- **lastName**: Last name (required)
- **email**: Email address (required, must be unique)
- **phone**: Phone number
- **dateOfBirth**: Date of birth
- **gender**: Gender
- **skillLevel**: Skill level
- **notes**: Additional notes

#### UpdateCustomerDto
Request object for updating an existing customer.

**Properties**
- **firstName**: First name (optional)
- **lastName**: Last name (optional)
- **email**: Email address (optional)
- **phone**: Phone number (optional)
- **dateOfBirth**: Date of birth (optional)
- **gender**: Gender (optional)
- **skillLevel**: Skill level (optional)
- **status**: Account status (optional)
- **notes**: Additional notes (optional)

**Section sources**
- [CustomerDtos.cs](file://backend/CMS.Application/DTOs/CustomerDtos.cs#L6-L193)

### Court DTOs

#### CourtDto
Represents a court with its configuration and status.

**Properties**
- **id**: Unique identifier (GUID)
- **tenantId**: Tenant identifier (GUID)
- **venueId**: Venue identifier (GUID)
- **venueName**: Name of the venue
- **name**: Court name
- **displayOrder**: Display order in UI
- **sportType**: Sport type ("pickleball", "tennis", "badminton")
- **courtSurface**: Surface type
- **status**: Current status ("available", "occupied", "maintenance", "reserved")
- **basePricePeak**: Base price during peak hours
- **basePriceOffPeak**: Base price during off-peak hours
- **isPubliclyBookable**: Whether the court can be booked online
- **publicDisplayName**: Name displayed to public
- **publicDescription**: Description displayed to public
- **courtNumber**: Legacy court number
- **hasLighting**: Whether the court has lighting
- **isIndoor**: Whether the court is indoors
- **maxPlayers**: Maximum number of players
- **features**: Additional features
- **createdAt**: Creation timestamp
- **updatedAt**: Last update timestamp

#### CreateCourtDto
Request object for creating a new court.

**Properties**
- **tenantId**: Tenant identifier (GUID, required)
- **venueId**: Venue identifier (GUID, required)
- **name**: Court name (required)
- **displayOrder**: Display order in UI
- **sportType**: Sport type (default: "pickleball")
- **courtSurface**: Surface type
- **basePricePeak**: Base price during peak hours
- **basePriceOffPeak**: Base price during off-peak hours
- **isPubliclyBookable**: Whether the court can be booked online (default: true)
- **publicDisplayName**: Name displayed to public
- **publicDescription**: Description displayed to public
- **courtNumber**: Legacy court number
- **hasLighting**: Whether the court has lighting
- **isIndoor**: Whether the court is indoors
- **maxPlayers**: Maximum number of players
- **features**: Additional features

#### UpdateCourtDto
Request object for updating an existing court.

**Properties**
- **name**: Court name
- **displayOrder**: Display order in UI
- **sportType**: Sport type
- **courtSurface**: Surface type
- **status**: Current status
- **basePricePeak**: Base price during peak hours
- **basePriceOffPeak**: Base price during off-peak hours
- **isPubliclyBookable**: Whether the court can be booked online
- **publicDisplayName**: Name displayed to public
- **publicDescription**: Description displayed to public
- **courtNumber**: Legacy court number
- **hasLighting**: Whether the court has lighting
- **isIndoor**: Whether the court is indoors
- **maxPlayers**: Maximum number of players
- **features**: Additional features

**Section sources**
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs#L3-L72)

## Usage Examples

### Getting Started
1. Obtain an access token by logging in:
```bash
curl -X POST https://api.cms-sports.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password"}'
```

2. Use the token in subsequent requests:
```bash
curl -X GET https://api.cms-sports.com/api/v1/customers \
  -H "Authorization: Bearer <access_token>"
```

### Creating a Customer
```bash
curl -X POST https://api.cms-sports.com/api/v1/customers \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "0901234567",
    "dateOfBirth": "1990-01-01",
    "gender": "male"
  }'
```

### Retrieving Paginated Customers
```bash
curl -X GET "https://api.cms-sports.com/api/v1/customers?page=1&pageSize=10&sortBy=totalSpent&sortOrder=desc" \
  -H "Authorization: Bearer <access_token>"
```

### Checking Court Availability
```bash
curl -X POST https://api.cms-sports.com/api/v1/courts/availability \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "venueId": "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8",
    "startTime": "2024-01-15T08:00:00Z",
    "endTime": "2024-01-15T10:00:00Z"
  }'
```

### Error Handling Example
When an error occurs, handle it appropriately:
```json
{
  "success": false,
  "message": "Validation failed",
  "data": null,
  "errors": [
    "Email is required",
    "Phone number must be at least 10 digits"
  ]
}
```

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L25-L75)
- [CustomersController.cs](file://backend/CMS.API/Controllers/CustomersController.cs)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)