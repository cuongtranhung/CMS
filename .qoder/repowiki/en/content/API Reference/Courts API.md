# Courts API

<cite>
**Referenced Files in This Document**   
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs)
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [CourtPricing.cs](file://backend/CMS.Core/Entities/CourtPricing.cs)
- [CourtForm.tsx](file://frontend/src/pages/Courts/CourtForm.tsx)
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx)
- [PricingRules.tsx](file://frontend/src/pages/Courts/PricingRules.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Endpoints](#core-endpoints)
3. [Court Data Model](#court-data-model)
4. [Pricing Configuration](#pricing-configuration)
5. [Availability Management](#availability-management)
6. [Status Management](#status-management)
7. [Frontend Integration](#frontend-integration)
8. [Error Handling](#error-handling)
9. [Performance Considerations](#performance-considerations)

## Introduction
The Courts API provides comprehensive management capabilities for sports courts within venue management system. This API enables creation, configuration, and monitoring of courts including their availability, pricing rules, and operational status. The system supports multiple sports types and integrates with booking, pricing, and frontend display components to provide a complete court management solution.

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L1-L313)

## Core Endpoints

### Get All Courts
Retrieves complete list of all courts in the system.

- **HTTP Verb**: GET
- **URL**: `/api/Courts`
- **Response**: `ApiResponse<IEnumerable<CourtDto>>`
- **Success Status**: 200 OK

### Get Courts by Venue
Retrieves all courts associated with a specific venue.

- **HTTP Verb**: GET
- **URL**: `/api/Courts/by-venue/{venueId}`
- **Path Parameters**: 
  - `venueId` (Guid): Unique identifier of the venue
- **Response**: `ApiResponse<IEnumerable<CourtDto>>`
- **Success Status**: 200 OK
- **Error Status**: 404 Not Found (venue not found)

### Get Court by ID
Retrieves detailed information about a specific court.

- **HTTP Verb**: GET
- **URL**: `/api/Courts/{id}`
- **Path Parameters**:
  - `id` (Guid): Unique identifier of the court
- **Response**: `ApiResponse<CourtDto>`
- **Success Status**: 200 OK
- **Error Status**: 404 Not Found (court not found)

### Create Court
Creates a new court within a specified venue.

- **HTTP Verb**: POST
- **URL**: `/api/Courts`
- **Request Body**: `CreateCourtDto`
- **Response**: `ApiResponse<CourtDto>`
- **Success Status**: 201 Created
- **Error Status**: 404 Not Found (venue not found), 500 Internal Server Error

### Update Court
Updates basic information for an existing court.

- **HTTP Verb**: PUT
- **URL**: `/api/Courts/{id}`
- **Path Parameters**:
  - `id` (Guid): Unique identifier of the court
- **Request Body**: `UpdateCourtDto`
- **Response**: `ApiResponse<CourtDto>`
- **Success Status**: 200 OK
- **Error Status**: 404 Not Found (court not found)

### Delete Court
Soft deletes a court (marks as deleted without removing from database).

- **HTTP Verb**: DELETE
- **URL**: `/api/Courts/{id}`
- **Path Parameters**:
  - `id` (Guid): Unique identifier of the court
- **Response**: `ApiResponse<bool>`
- **Success Status**: 200 OK
- **Error Status**: 404 Not Found (court not found)

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L28-L290)

## Court Data Model

### CourtDto Schema
Represents the data transfer object for court information.

```mermaid
classDiagram
class CourtDto {
+Guid Id
+Guid TenantId
+Guid VenueId
+string VenueName
+string Name
+int DisplayOrder
+string SportType
+string? CourtSurface
+string Status
+decimal? BasePricePeak
+decimal? BasePriceOffPeak
+bool IsPubliclyBookable
+string? PublicDisplayName
+string? PublicDescription
+string? CourtNumber
+bool? HasLighting
+bool? IsIndoor
+int? MaxPlayers
+string? Features
+DateTime CreatedAt
+DateTime UpdatedAt
}
```

**Diagram sources**
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs#L3-L29)

#### Field Constraints and Validation
- **SportType**: Must be one of: "pickleball", "tennis", "badminton"
- **Status**: Must be one of: "available", "occupied", "maintenance", "reserved"
- **Name**: Required, minimum length 1 character
- **VenueId**: Must reference existing venue
- **BasePricePeak/BasePriceOffPeak**: Decimal values, optional
- **DisplayOrder**: Integer, used for sorting courts within a venue

### CreateCourtDto Schema
Used for creating new courts.

```mermaid
classDiagram
class CreateCourtDto {
+Guid TenantId
+Guid VenueId
+string Name
+int DisplayOrder
+string SportType
+string? CourtSurface
+decimal? BasePricePeak
+decimal? BasePriceOffPeak
+bool IsPubliclyBookable
+string? PublicDisplayName
+string? PublicDescription
+string? CourtNumber
+bool? HasLighting
+bool? IsIndoor
+int? MaxPlayers
+string? Features
}
```

**Diagram sources**
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs#L31-L51)

### UpdateCourtDto Schema
Used for updating existing courts.

```mermaid
classDiagram
class UpdateCourtDto {
+string Name
+int DisplayOrder
+string SportType
+string? CourtSurface
+string Status
+decimal? BasePricePeak
+decimal? BasePriceOffPeak
+bool IsPubliclyBookable
+string? PublicDisplayName
+string? PublicDescription
+string? CourtNumber
+bool? HasLighting
+bool? IsIndoor
+int? MaxPlayers
+string? Features
}
```

**Diagram sources**
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs#L53-L72)

**Section sources**
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs#L1-L80)

## Pricing Configuration

### CourtPricingDto Schema
Represents pricing rules for courts.

```mermaid
classDiagram
class CourtPricingDto {
+Guid Id
+Guid CourtId
+string CourtName
+DayOfWeek? DayOfWeek
+TimeSpan StartTime
+TimeSpan EndTime
+decimal PricePerHour
+PricingType PricingType
+DateTime? ValidFrom
+DateTime? ValidTo
+bool IsActive
+string? Description
+DateTime CreatedAt
}
```

**Diagram sources**
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs#L5-L20)

### CreateCourtPricingDto Schema
Used for creating new pricing rules.

```mermaid
classDiagram
class CreateCourtPricingDto {
+Guid CourtId
+DayOfWeek? DayOfWeek
+TimeSpan StartTime
+TimeSpan EndTime
+decimal PricePerHour
+PricingType PricingType
+DateTime? ValidFrom
+DateTime? ValidTo
+string? Description
}
```

**Diagram sources**
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs#L22-L33)

### UpdateCourtPricingDto Schema
Used for modifying existing pricing rules.

```mermaid
classDiagram
class UpdateCourtPricingDto {
+DayOfWeek? DayOfWeek
+TimeSpan StartTime
+TimeSpan EndTime
+decimal PricePerHour
+PricingType PricingType
+DateTime? ValidFrom
+DateTime? ValidTo
+bool IsActive
+string? Description
}
```

**Diagram sources**
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs#L35-L46)

### Price Calculation
The system supports dynamic price calculation based on time-based pricing rules.

```mermaid
sequenceDiagram
participant Client
participant CourtService
participant PricingEngine
participant CourtPricingRepository
Client->>CourtService : CalculatePrice(CalculatePriceDto)
CourtService->>PricingEngine : GetApplicablePricingRules()
PricingEngine->>CourtPricingRepository : Query active rules for time period
CourtPricingRepository-->>PricingEngine : Return matching rules
PricingEngine->>PricingEngine : Calculate breakdown by time segments
PricingEngine-->>CourtService : PriceCalculationResultDto
CourtService-->>Client : Return total amount and breakdown
```

**Diagram sources**
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs#L48-L71)

**Section sources**
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs#L1-L71)

## Availability Management

### Court Availability Query
Checks which courts are available during a specified time period.

- **HTTP Verb**: POST
- **URL**: `/api/Courts/available`
- **Request Body**: `CourtAvailabilityQueryDto`
- **Response**: `ApiResponse<IEnumerable<CourtDto>>`
- **Success Status**: 200 OK
- **Error Status**: 404 Not Found (venue not found)

```mermaid
flowchart TD
Start([Check Availability]) --> ValidateInput["Validate Venue, Start and End Time"]
ValidateInput --> VenueExists{"Venue Exists?"}
VenueExists --> |No| ReturnError["Return 404 Not Found"]
VenueExists --> |Yes| QueryCourts["Query Available Courts"]
QueryCourts --> CheckBookings["Check Against Existing Bookings"]
CheckBookings --> FilterCourts["Filter Out Occupied Courts"]
FilterCourts --> ReturnAvailable["Return Available Courts"]
ReturnAvailable --> End([Return Response])
ReturnError --> End
```

**Diagram sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L76-L101)

**Section sources**
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs#L74-L80)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L76-L101)

## Status Management

### Update Court Status
Modifies the operational status of a court.

- **HTTP Verb**: PATCH
- **URL**: `/api/Courts/{id}/status`
- **Path Parameters**:
  - `id` (Guid): Unique identifier of the court
- **Request Body**: `CourtStatus` enum value
- **Response**: `ApiResponse<CourtDto>`
- **Success Status**: 200 OK
- **Error Status**: 404 Not Found (court not found)

### Status Transitions
The system supports the following court states:
- **Available**: Court is ready for booking
- **Occupied**: Court is currently in use
- **Maintenance**: Court is undergoing maintenance
- **Reserved**: Court has been reserved for special events

```mermaid
stateDiagram-v2
[*] --> Available
Available --> Occupied : Booking starts
Available --> Maintenance : Maintenance begins
Available --> Reserved : Reservation created
Occupied --> Available : Booking ends
Maintenance --> Available : Maintenance completed
Reserved --> Available : Reservation ends
Maintenance --> Reserved : Emergency reservation
Reserved --> Maintenance : Urgent maintenance
```

**Diagram sources**
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L19-L20)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L234-L263)

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L234-L263)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L1-L41)

## Frontend Integration

### Component Mapping
The Courts API integrates with several frontend components for comprehensive court management.

```mermaid
graph TB
subgraph "Frontend Components"
CourtForm[CourtForm]
CourtStatus[CourtStatus]
PricingRules[PricingRules]
OperatingHours[OperatingHours]
CourtFeatures[CourtFeatures]
end
subgraph "API Endpoints"
CreateUpdate[Create/Update Court]
GetCourts[Get Courts]
UpdateStatus[Update Status]
Availability[Availability Check]
Pricing[Price Management]
end
CourtForm --> CreateUpdate
CourtForm --> GetCourts
CourtStatus --> GetCourts
CourtStatus --> UpdateStatus
PricingRules --> Pricing
OperatingHours --> Availability
CourtFeatures --> CreateUpdate
```

**Diagram sources**
- [CourtForm.tsx](file://frontend/src/pages/Courts/CourtForm.tsx)
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx)
- [PricingRules.tsx](file://frontend/src/pages/Courts/PricingRules.tsx)

### Key Integration Points

#### CourtForm
- Creates new courts via POST /api/Courts
- Updates existing courts via PUT /api/Courts/{id}
- Loads venue data for court assignment
- Validates court name and sport type before submission

#### CourtStatus
- Displays real-time court status using GET /api/Courts
- Allows status changes via PATCH /api/Courts/{id}/status
- Auto-refreshes every 30 seconds to show current status
- Provides timeline and grid view options for status monitoring

#### PricingRules
- Manages time-based pricing rules
- Creates, updates, and activates pricing rules
- Calculates price impact before applying changes
- Displays price breakdown by time segments

**Section sources**
- [CourtForm.tsx](file://frontend/src/pages/Courts/CourtForm.tsx)
- [CourtStatus.tsx](file://frontend/src/pages/Courts/CourtStatus.tsx)
- [PricingRules.tsx](file://frontend/src/pages/Courts/PricingRules.tsx)

## Error Handling

### Common Error Scenarios

| Error Type | HTTP Status | Response Message | Trigger Condition |
|-----------|-----------|------------------|-------------------|
| Venue Not Found | 404 Not Found | "Không tìm thấy cụm sân" | Invalid venueId in request |
| Court Not Found | 404 Not Found | "Không tìm thấy sân" | Invalid court ID |
| Validation Error | 400 Bad Request | Varies | Invalid input data |
| Server Error | 500 Internal Server Error | "Có lỗi xảy ra khi..." | Exception during processing |

### Error Response Structure
All errors return a standardized ApiResponse format:
```json
{
  "success": false,
  "data": null,
  "message": "Error description in Vietnamese",
  "errors": []
}
```

### Specific Error Cases
- **Invalid Court State Transitions**: Prevented at business logic level
- **Scheduling Conflicts**: Detected during availability checks
- **Pricing Rule Overlaps**: Validated during pricing rule creation
- **Concurrent Updates**: Handled by repository layer concurrency control

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L42-L46)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L69-L73)

## Performance Considerations

### High-Frequency Availability Checks
For optimal performance when checking court availability:

```mermaid
flowchart LR
A[Client Request] --> B{Cache Check}
B --> |Hit| C[Return Cached Results]
B --> |Miss| D[Database Query]
D --> E[Apply Business Logic]
E --> F[Store in Cache]
F --> G[Return Results]
C --> H[End]
G --> H
```

**Diagram sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L76-L101)

### Optimization Recommendations
- **Caching Strategy**: Implement Redis caching for availability queries with 5-minute TTL
- **Database Indexing**: Ensure indexes on Court.VenueId, Court.Status, and Booking time ranges
- **Batch Operations**: Use bulk operations when updating multiple courts
- **Pagination**: Implement for endpoints returning large court collections
- **Connection Pooling**: Configure appropriate database connection pool size

### Monitoring Metrics
Key performance indicators to monitor:
- Average response time for availability checks
- Database query duration for court operations
- Cache hit ratio for availability endpoints
- Error rates by endpoint
- Concurrent user load on court management interfaces

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L76-L101)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L32-L47)