# Bookings API

<cite>
**Referenced Files in This Document**   
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)
- [WaitlistDtos.cs](file://backend/CMS.Application/DTOs/WaitlistDtos.cs)
- [WaitlistRepository.cs](file://backend/CMS.Infrastructure/Repositories/WaitlistRepository.cs)
- [RecurringBookingForm.tsx](file://frontend/src/pages/Bookings/RecurringBookingForm.tsx)
- [ConflictsResolution.tsx](file://frontend/src/pages/Bookings/ConflictsResolution.tsx)
- [QuickBookingForm.tsx](file://frontend/src/pages/Bookings/QuickBookingForm.tsx)
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [MODULE2_BOOKING_VALIDATION_COMPLETE.md](file://backend/docs/MODULE2_BOOKING_VALIDATION_COMPLETE.md)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Data Structures](#core-data-structures)
3. [Booking Endpoints](#booking-endpoints)
4. [Waitlist Management](#waitlist-management)
5. [Recurring Bookings](#recurring-bookings)
6. [Conflict Resolution](#conflict-resolution)
7. [Check-In/Check-Out Workflows](#check-incheck-out-workflows)
8. [Frontend Integration](#frontend-integration)
9. [Error Handling](#error-handling)
10. [Performance Guidance](#performance-guidance)

## Introduction

The Bookings API provides comprehensive functionality for managing court bookings across multiple venues. It supports real-time availability checks, waitlist management, recurring bookings, and conflict resolution. The API is designed to handle high-volume booking operations during peak hours while maintaining data integrity and providing a seamless user experience through integrated frontend components.

The system supports multiple booking sources including admin, public website, mobile app, phone, walk-in, and API integrations. Each booking transitions through a well-defined lifecycle from creation to completion or cancellation, with support for check-in/check-out operations.

**Section sources**
- [MODULE2_BOOKING_VALIDATION_COMPLETE.md](file://backend/docs/MODULE2_BOOKING_VALIDATION_COMPLETE.md#L281-L291)

## Core Data Structures

### BookingDto
The primary data transfer object for bookings contains comprehensive information about the booking, customer, and court.

```mermaid
classDiagram
class BookingDto {
+Guid Id
+Guid CourtId
+string CourtName
+Guid UserId
+string UserName
+string UserPhone
+DateTime BookingDate
+TimeSpan StartTime
+TimeSpan EndTime
+BookingStatus Status
+BookingSource Source
+BookingType Type
+int NumberOfPlayers
+string Notes
+DateTime CreatedAt
+DateTime UpdatedAt
+bool IsRecurring
+string RecurrencePattern
}
```

**Diagram sources**
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)

### Booking Status and Source Enums

```mermaid
classDiagram
class BookingStatus {
+Pending = 1
+Confirmed = 2
+CheckedIn = 3
+Completed = 4
+Cancelled = 5
+NoShow = 6
}
class BookingSource {
+Admin = 1
+PublicWebsite = 2
+MobileApp = 3
+Phone = 4
+WalkIn = 5
+Api = 6
}
class RecurrencePattern {
+Daily = 1
+Weekly = 2
+BiWeekly = 3
+Monthly = 4
}
```

**Diagram sources**
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs#L1-L52)

**Section sources**
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs#L1-L52)

## Booking Endpoints

### Create Booking
Creates a new booking with real-time availability validation.

**POST** `/api/bookings`

**Request Body**: `CreateBookingDto`
- courtId: Guid (required)
- userId: Guid (required)
- startTime: ISO8601 datetime (required)
- endTime: ISO8601 datetime (required)
- type: BookingType enum
- numberOfPlayers: int
- notes: string
- isRecurring: boolean
- recurrencePattern: JSON string (if recurring)

**Response**: `BookingDto` with created booking details

**Section sources**
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)

### Modify Booking
Updates an existing booking with conflict detection.

**PUT** `/api/bookings/{id}`

**Path Parameters**:
- id: Guid (booking ID)

**Request Body**: `UpdateBookingDto`
- startTime: ISO8601 datetime
- endTime: ISO8601 datetime
- numberOfPlayers: int
- notes: string

**Response**: `BookingDto` with updated booking details

**Section sources**
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)

### Cancel Booking
Cancels a booking with validation rules.

**DELETE** `/api/bookings/{id}`

**Path Parameters**:
- id: Guid (booking ID)

**Query Parameters**:
- reason: string (optional cancellation reason)

**Response**: `ApiResponse` with success status

**Section sources**
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)

### Get Availability
Checks real-time court availability.

**GET** `/api/bookings/availability`

**Query Parameters**:
- courtId: Guid (optional)
- courtType: string (optional)
- date: ISO8601 date (required)
- startTime: ISO8601 time (optional)
- endTime: ISO8601 time (optional)
- duration: int (minutes, optional)

**Response**: List of available time slots

```mermaid
sequenceDiagram
participant Frontend
participant API
participant Repository
Frontend->>API : GET /api/bookings/availability?date=2023-06-15&courtType=indoor
API->>Repository : GetAvailableSlots(date, courtType)
Repository->>Repository : Check existing bookings
Repository->>Repository : Apply court operating hours
Repository-->>API : Return available slots
API-->>Frontend : Return time slot array
```

**Diagram sources**
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)

**Section sources**
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)

## Waitlist Management

### Create Waitlist Entry
Adds a customer to the waitlist for a desired time slot.

**POST** `/api/waitlist`

**Request Body**: `CreateWaitlistDto`
- courtId: Guid (required)
- userId: Guid (required)
- preferredDate: ISO8601 date (required)
- preferredStartTime: ISO8601 time (optional)
- preferredEndTime: ISO8601 time (optional)
- notes: string

**Response**: `WaitlistDto` with created waitlist entry

```mermaid
classDiagram
class WaitlistDto {
+Guid Id
+Guid CourtId
+string CourtName
+Guid UserId
+string UserName
+string UserPhone
+DateTime PreferredDate
+TimeSpan? PreferredStartTime
+TimeSpan? PreferredEndTime
+WaitlistStatus Status
+int Priority
+string? Notes
+DateTime? NotifiedAt
+DateTime? ConvertedToBookingAt
+Guid? BookingId
+DateTime CreatedAt
}
```

**Diagram sources**
- [WaitlistDtos.cs](file://backend/CMS.Application/DTOs/WaitlistDtos.cs)

**Section sources**
- [WaitlistDtos.cs](file://backend/CMS.Application/DTOs/WaitlistDtos.cs)
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)

### Convert Waitlist to Booking
Converts a waitlist entry to a confirmed booking when availability opens.

**POST** `/api/waitlist/{id}/convert`

**Path Parameters**:
- id: Guid (waitlist entry ID)

**Request Body**: `ConvertWaitlistDto`
- startTime: ISO8601 datetime (required)
- endTime: ISO8601 datetime (required)
- bookingNotes: string (optional)

**Response**: `BookingDto` of the newly created booking

**Section sources**
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [WaitlistDtos.cs](file://backend/CMS.Application/DTOs/WaitlistDtos.cs)

## Recurring Bookings

### Create Recurring Bookings
Creates a series of bookings based on a recurrence pattern.

**POST** `/api/bookings/recurring`

**Request Body**: `CreateRecurringBookingDto`
- courtId: Guid (required)
- userId: Guid (required)
- startDate: ISO8601 date (required)
- endDate: ISO8601 date (required)
- startTime: ISO8601 time (required)
- endTime: ISO8601 time (required)
- pattern: RecurrencePattern enum (daily, weekly, bi-weekly, monthly)
- weeklyDays: boolean[7] (for weekly pattern)
- dailyInterval: int (for daily pattern)
- numberOfPlayers: int
- notes: string

**Validation Rules**:
- Maximum 3 months of recurring bookings
- Maximum 100 individual bookings per request
- Weekly pattern requires at least one day selected
- Start date must be before end date

```mermaid
flowchart TD
Start([Create Recurring Booking]) --> ValidateInput["Validate Input Parameters"]
ValidateInput --> InputValid{"Input Valid?"}
InputValid --> |No| ReturnError["Return Validation Error"]
InputValid --> |Yes| GenerateDates["Generate Individual Dates"]
GenerateDates --> CheckAvailability["Check Availability for All Dates"]
CheckAvailability --> AllAvailable{"All Dates Available?"}
AllAvailable --> |No| ReturnConflict["Return Conflict Details"]
AllAvailable --> |Yes| CreateBookings["Create Individual Bookings"]
CreateBookings --> ProcessResults["Process Success/Failure Count"]
ProcessResults --> ReturnSummary["Return Creation Summary"]
ReturnError --> End([Endpoint Complete])
ReturnConflict --> End
ReturnSummary --> End
```

**Diagram sources**
- [RecurringBookingForm.tsx](file://frontend/src/pages/Bookings/RecurringBookingForm.tsx#L215-L262)

**Section sources**
- [RecurringBookingForm.tsx](file://frontend/src/pages/Bookings/RecurringBookingForm.tsx)
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)

## Conflict Resolution

### Detect Booking Conflicts
Identifies time conflicts between bookings for the same court.

**GET** `/api/bookings/conflicts`

**Query Parameters**:
- date: ISO8601 date (required)
- courtId: Guid (optional)

**Response**: List of `BookingConflict` objects with severity levels (high, medium, low)

```mermaid
classDiagram
class BookingConflict {
+string Id
+Guid CourtId
+string CourtName
+DateTime StartTime
+DateTime EndTime
+BookingDto[] Bookings
+string Severity
}
```

**Section sources**
- [ConflictsResolution.tsx](file://frontend/src/pages/Bookings/ConflictsResolution.tsx#L116-L156)
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)

### Resolve Conflicts
Provides multiple resolution strategies for booking conflicts.

**POST** `/api/bookings/conflicts/{id}/resolve`

**Path Parameters**:
- id: string (conflict identifier)

**Request Body**: Resolution strategy
- type: "cancel", "move-court", "move-time", or "split-time"
- bookingToCancel: Guid (if type is "cancel")
- newCourtId: Guid (if type is "move-court")
- newStartTime: ISO8601 datetime (if type is "move-time")
- newEndTime: ISO8601 datetime (if type is "move-time")

```mermaid
sequenceDiagram
participant Frontend
participant API
participant Repository
Frontend->>API : GET /api/bookings/conflicts?date=2023-06-15
API->>Repository : FindConflictingBookings(date)
Repository-->>API : Return conflict list
API-->>Frontend : Display conflicts
Frontend->>API : POST /api/bookings/conflicts/123/resolve
API->>Repository : ResolveConflict(resolution)
Repository->>Repository : Update booking records
Repository-->>API : Return updated bookings
API-->>Frontend : Show resolution results
```

**Diagram sources**
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs#L142-L171)
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)

**Section sources**
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs#L142-L171)
- [ConflictsResolution.tsx](file://frontend/src/pages/Bookings/ConflictsResolution.tsx)

## Check-In/Check-Out Workflows

### Check-In Booking
Marks a booking as checked-in, typically at the start of the reserved time.

**POST** `/api/bookings/{id}/checkin`

**Path Parameters**:
- id: Guid (booking ID)

**Response**: Updated `BookingDto` with status "CheckedIn"

### Check-Out Booking
Marks a booking as completed after the court session.

**POST** `/api/bookings/{id}/checkout`

**Path Parameters**:
- id: Guid (booking ID)

**Response**: Updated `BookingDto` with status "Completed"

```mermaid
stateDiagram-v2
[*] --> Pending
Pending --> Confirmed : create booking
Confirmed --> CheckedIn : check-in
CheckedIn --> Completed : check-out
Confirmed --> Cancelled : cancel
CheckedIn --> NoShow : no show
Pending --> Cancelled : cancel
Confirmed --> NoShow : no show
note right of Confirmed
Bookings can be modified
until check-in time
end note
note right of CheckedIn
Customer is using the court
Payment may be processed
end note
```

**Diagram sources**
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs#L1-L52)
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)

**Section sources**
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs#L1-L52)

## Frontend Integration

### BookingCalendar Component
The primary interface for viewing and managing bookings across different time views.

**Features**:
- Day, week, and month views
- Color-coded booking statuses
- Drag-and-drop rescheduling
- Real-time updates via SignalR
- Conflict visualization

**Integration Points**:
- `GET /api/bookings` with date filters
- `GET /api/bookings/conflicts` for conflict highlighting
- `PUT /api/bookings/{id}` for drag-and-drop updates

**Section sources**
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx)
- [App.tsx](file://frontend/src/App.tsx#L203-L251)

### QuickBookingForm Component
Streamlined interface for creating single bookings.

**Features**:
- Court selection with availability indicators
- Time slot picker with real-time validation
- Customer search and selection
- Instant conflict detection
- One-click booking creation

**Integration Points**:
- `GET /api/bookings/availability` for time slot validation
- `POST /api/bookings` for booking creation
- `GET /api/customers` for customer search

**Section sources**
- [QuickBookingForm.tsx](file://frontend/src/pages/Bookings/QuickBookingForm.tsx)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)

### ConflictsResolution Component
Dedicated interface for resolving booking conflicts.

**Features**:
- Conflict severity-based sorting
- Multiple resolution strategy options
- Preview of resolution impact
- Batch conflict processing
- Audit trail of resolution actions

**Integration Points**:
- `GET /api/bookings/conflicts` for conflict detection
- `POST /api/bookings/conflicts/{id}/resolve` for conflict resolution
- `GET /api/courts` for alternative court suggestions

**Section sources**
- [ConflictsResolution.tsx](file://frontend/src/pages/Bookings/ConflictsResolution.tsx)

## Error Handling

### Common Error Codes

| Status Code | Error Code | Description | Resolution |
|------------|------------|-------------|------------|
| 400 | VALIDATION_ERROR | Invalid request data | Check input parameters against schema |
| 409 | TIME_CONFLICT | Booking time conflicts with existing booking | Use conflict resolution endpoint or select different time |
| 409 | OVERBOOKING | Attempting to book beyond court capacity | Reduce number of players or select different court |
| 400 | MEMBERSHIP_INVALID | Customer membership is expired or suspended | Renew membership or book as guest |
| 404 | BOOKING_NOT_FOUND | Booking ID does not exist | Verify booking ID or create new booking |
| 400 | RECURRING_LIMIT_EXCEEDED | Too many recurring bookings requested | Reduce date range or number of bookings |
| 400 | WAITLIST_INVALID | Invalid waitlist conversion parameters | Verify availability and booking constraints |

### Conflict Resolution Error Handling

```mermaid
flowchart TD
Request --> Validate["Validate Request"]
Validate --> Valid{"Valid?"}
Valid --> |No| ValidationError["Return 400: VALIDATION_ERROR"]
Valid --> |Yes| CheckConflict["Check for Time Conflicts"]
CheckConflict --> Conflict{"Conflict Exists?"}
Conflict --> |No| ProcessBooking["Process Booking"]
Conflict --> |Yes| CheckPolicy["Check Conflict Policy"]
CheckPolicy --> CanOverride{"Can Override Policy?"}
CanOverride --> |No| ConflictError["Return 409: TIME_CONFLICT"]
CanOverride --> |Yes| ApplyResolution["Apply Conflict Resolution"]
ProcessBooking --> Success["Return 200: Success"]
ApplyResolution --> Success
ValidationError --> End
ConflictError --> End
Success --> End
```

**Section sources**
- [BookingController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [MODULE2_BOOKING_VALIDATION_COMPLETE.md](file://backend/docs/MODULE2_BOOKING_VALIDATION_COMPLETE.md#L610-L629)

## Performance Guidance

### Handling Peak Booking Loads

**Recommended Strategies**:
1. **Caching**: Implement Redis caching for availability queries
2. **Rate Limiting**: Apply rate limits to prevent abuse during high-demand periods
3. **Queue Processing**: Use message queues for non-critical operations
4. **Database Optimization**: Ensure proper indexing on booking date/time fields
5. **Load Balancing**: Distribute traffic across multiple API instances

### Database Indexing
Ensure the following indexes are in place for optimal performance:

```sql
-- Primary booking lookup
CREATE INDEX IX_Bookings_CourtId_BookingDate_StartTime_EndTime 
ON bookings (court_id, booking_date, start_time, end_time);

-- Status-based queries
CREATE INDEX IX_Bookings_Status_BookingDate 
ON bookings (status, booking_date);

-- Customer booking history
CREATE INDEX IX_Bookings_UserId_BookingDate 
ON bookings (user_id, booking_date);

-- Recurring booking pattern
CREATE INDEX IX_Bookings_IsRecurring_BookingDate 
ON bookings (is_recurring, booking_date);
```

### API Performance Best Practices

1. **Batch Operations**: Use batch endpoints for recurring bookings instead of individual requests
2. **Filtering**: Always use date ranges and court filters in availability queries
3. **Pagination**: Implement pagination for booking history queries
4. **Caching Headers**: Use appropriate cache headers for read operations
5. **Connection Pooling**: Configure proper database connection pooling

**Section sources**
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)
- [MODULE2_BOOKING_VALIDATION_COMPLETE.md](file://backend/docs/MODULE2_BOOKING_VALIDATION_COMPLETE.md#L610-L629)