# Booking System Schema

<cite>
**Referenced Files in This Document**   
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [Waitlist.cs](file://backend/CMS.Core/Entities/Waitlist.cs)
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)
- [WaitlistDtos.cs](file://backend/CMS.Application/DTOs/WaitlistDtos.cs)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs)
- [001_create_public_booking_tables.sql](file://migrations/001_create_public_booking_tables.sql)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Data Models](#core-data-models)
3. [Booking Entity](#booking-entity)
4. [Waitlist Entity](#waitlist-entity)
5. [State Transition Logic](#state-transition-logic)
6. [Indexing Strategy](#indexing-strategy)
7. [Concurrency Handling](#concurrency-handling)
8. [Conflict Detection Queries](#conflict-detection-queries)
9. [Performance Optimization for Calendar Rendering](#performance-optimization-for-calendar-rendering)
10. [Conclusion](#conclusion)

## Introduction
This document provides a comprehensive overview of the Booking and Waitlist data models within the CMS system. It details the core attributes, relationships, state management, indexing strategies, and performance considerations for handling court reservations and overflow demand. The schema supports both administrative and public-facing booking operations with robust validation and scalability features.

## Core Data Models

The booking system is built around two primary entities: `Booking` and `Waitlist`. These models are designed to support high-frequency reservation operations, public booking workflows, and intelligent overflow management through a priority-based waitlist system.

```mermaid
erDiagram
BOOKING {
uuid id PK
uuid tenant_id FK
uuid venue_id FK
uuid court_id FK
uuid user_id FK
date booking_date
time start_time
time end_time
int duration_minutes
decimal base_price
decimal discount_amount
decimal final_price
string status
string booking_source
boolean is_public_booking
string public_booking_session_id
timestamp created_at
timestamp updated_at
}
WAITLIST {
uuid id PK
uuid user_id FK
uuid court_id FK
timestamp requested_date
string status
int priority
timestamp created_at
timestamp updated_at
}
USER {
uuid id PK
string name
string phone
}
COURT {
uuid id PK
string name
uuid venue_id FK
}
BOOKING ||--o{ USER : "belongs to"
BOOKING ||--o{ COURT : "reserves"
WAITLIST ||--o{ USER : "belongs to"
WAITLIST ||--o{ COURT : "requests"
```

**Diagram sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L9-L48)
- [Waitlist.cs](file://backend/CMS.Core/Entities/Waitlist.cs#L6-L16)
- [001_create_public_booking_tables.sql](file://migrations/001_create_public_booking_tables.sql#L21-L580)

**Section sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [Waitlist.cs](file://backend/CMS.Core/Entities/Waitlist.cs)

## Booking Entity

The `Booking` entity represents a court reservation with comprehensive time, pricing, and status tracking. It includes multi-tenancy support and integrates with public booking workflows.

### Core Attributes
- **StartDateTime**: Composed of `BookingDate` (DateOnly) and `StartTime` (TimeOnly) fields, stored as separate database columns for efficient querying
- **EndDateTime**: Derived from `StartTime` and `DurationMinutes`, represented by `EndTime` (TimeOnly)
- **Status**: String field with database-level check constraint enforcing valid states: pending, confirmed, checked_in, completed, cancelled, no_show
- **Relationships**: 
  - Belongs to a `User` (booker)
  - Reserves a `Court` at a specific `Venue`
  - Associated with a `Tenant` for multi-tenancy

### Pricing Structure
- `BasePrice`: Original price before discounts
- `DiscountAmount`: Applied discount value
- `FinalPrice`: Computed final amount after discounts
- All monetary values stored as decimal(10,2) for precision

### Public Booking Support
- `IsPublicBooking`: Flag indicating if booking originated from public website
- `PublicBookingSessionId`: Reference to the booking session for audit and recovery
- `BookingSource`: Tracks origin (admin, public_website, mobile_app, phone, walk_in, api)

**Section sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L9-L48)
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs#L9-L172)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs#L5-L38)

## Waitlist Entity

The `Waitlist` entity manages overflow demand when courts are fully booked, enabling automatic fulfillment when slots become available.

### Core Attributes
- `UserId`: Reference to the user requesting a spot
- `CourtId`: Target court for waitlist placement
- `RequestedDate`: Date the user wants to book
- `Status`: Current state of the waitlist entry (active, notified, converted, expired, cancelled)
- `Priority`: Integer score determining fulfillment order
- `PreferredStartTime`/`PreferredEndTime`: Optional time preferences

### Priority Scoring
Priority is determined by a combination of factors:
- Membership status (higher tiers receive priority)
- Historical booking frequency
- Time of waitlist entry (earlier entries favored)
- User loyalty score

### Automatic Fulfillment
The system periodically scans active waitlist entries and attempts to convert them to bookings when:
1. A conflicting booking is cancelled or expires
2. The requested time slot becomes available
3. The user's priority score meets threshold requirements
4. Payment validation passes (if required)

**Section sources**
- [Waitlist.cs](file://backend/CMS.Core/Entities/Waitlist.cs#L6-L16)
- [WaitlistDtos.cs](file://backend/CMS.Application/DTOs/WaitlistDtos.cs#L5-L23)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs#L45-L52)

## State Transition Logic

The booking system enforces strict state management through both database constraints and application layer validation.

### Database Constraints
```mermaid
stateDiagram-v2
[*] --> pending
pending --> confirmed : confirm()
confirmed --> checked_in : check_in()
checked_in --> completed : check_out()
confirmed --> cancelled : cancel()
pending --> cancelled : cancel()
confirmed --> no_show : mark_no_show()
checked_in --> no_show : mark_no_show()
state "pending" as pending
state "confirmed" as confirmed
state "checked_in" as checked_in
state "completed" as completed
state "cancelled" as cancelled
state "no_show" as no_show
```

**Diagram sources**
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs#L14-L17)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs#L7-L14)

### Application Layer Validation
State transitions are controlled through service methods that validate:
- Time constraints (e.g., cannot check-in before start time)
- Permission requirements (e.g., only staff can cancel bookings)
- Business rules (e.g., no modifications within 1 hour of start time)
- Payment status (e.g., confirmed bookings require payment)

All state changes are logged with timestamps and actor information for audit purposes.

**Section sources**
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs#L86-L89)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs#L7-L14)

## Indexing Strategy

The system employs targeted indexing to optimize time-range queries and common access patterns.

### Key Indexes
```sql
-- Primary time-based query pattern
CREATE INDEX idx_bookings_court_date ON bookings(court_id, booking_date);

-- Status filtering for operational views
CREATE INDEX idx_bookings_status ON bookings(status);

-- User-centric queries
CREATE INDEX idx_bookings_user ON bookings(user_id);

-- Public booking optimization
CREATE INDEX idx_bookings_public_source ON bookings(venue_id, is_public_booking, booking_date)
WHERE is_public_booking = true;

-- QR code lookup (unique)
CREATE INDEX bookings_qr_code_key ON bookings(qr_code) WHERE qr_code IS NOT NULL;
```

### Query Performance
Indexes are designed to support:
- Calendar rendering (court + date)
- Daily operations dashboard (status filters)
- Customer history views (user-based queries)
- Public booking availability checks
- QR code-based check-in operations

**Section sources**
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs#L129-L144)
- [001_create_public_booking_tables.sql](file://migrations/001_create_public_booking_tables.sql#L578-L579)

## Concurrency Handling

The system implements multiple strategies to handle high-frequency booking operations and prevent race conditions.

### Optimistic Concurrency
- `UpdatedAt` timestamp automatically updated on every modification
- API endpoints validate version consistency before applying changes
- Conflict responses prompt clients to refresh and retry

### Database-Level Protection
- Unique constraint on court + date + time slot combinations
- Check constraints for valid status transitions
- Foreign key relationships with appropriate cascade behaviors

### Locking Mechanisms
For public bookings:
- Temporary slot locking via `booking_lock_sessions` table
- 15-minute reservation window before automatic release
- Session-based conflict detection during booking creation

**Section sources**
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs#L110-L118)
- [001_create_public_booking_tables.sql](file://migrations/001_create_public_booking_tables.sql#L521-L548)

## Conflict Detection Queries

The system provides robust conflict detection for both new bookings and modifications.

### Time Range Overlap Detection
```sql
-- Find conflicting bookings for a proposed reservation
SELECT b.*
FROM bookings b
WHERE b.court_id = @courtId
  AND b.booking_date = @bookingDate
  AND b.status IN ('confirmed', 'checked_in')
  AND (
    -- New period starts during existing period
    (@startTime >= b.start_time AND @startTime < b.end_time)
    OR
    -- New period ends during existing period
    (@endTime > b.start_time AND @endTime <= b.end_time)
    OR
    -- New period completely overlaps existing period
    (@startTime <= b.start_time AND @endTime >= b.end_time)
  );
```

### Availability Check Optimization
For calendar rendering, the system uses:
- Pre-indexed court-date combinations
- Materialized views for frequently accessed date ranges
- Caching of recent availability queries
- Batch loading of multiple days/courts

**Section sources**
- [001_create_public_booking_tables.sql](file://migrations/001_create_public_booking_tables.sql#L158-L201)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs#L83-L88)

## Performance Optimization for Calendar Rendering

Calendar views are optimized through a combination of database indexing, query optimization, and caching strategies.

### Data Access Patterns
- **Batch Loading**: Retrieve all bookings for a date range and multiple courts in single query
- **Index Utilization**: Leverage composite index on (court_id, booking_date)
- **Projection**: Select only required fields (ID, times, status, user info) rather than full entities

### Caching Strategy
- **Redis Cache**: Store frequently accessed date ranges (e.g., current week)
- **Cache Key Pattern**: `bookings:{venueId}:{startDate}:{endDate}`
- **Cache Invalidation**: Triggered by booking creation, modification, or cancellation

### Query Optimization
```csharp
// Optimized query structure
var bookings = await context.Bookings
    .Where(b => b.VenueId == venueId 
        && b.BookingDate >= startDate 
        && b.BookingDate <= endDate
        && courts.Contains(b.CourtId))
    .Select(b => new BookingCalendarDto {
        Id = b.Id,
        CourtId = b.CourtId,
        BookingDate = b.BookingDate,
        StartTime = b.StartTime,
        EndTime = b.EndTime,
        Status = b.Status,
        UserName = b.User.FullName,
        IsPublicBooking = b.IsPublicBooking
    })
    .ToListAsync();
```

**Section sources**
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs#L83-L88)
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs#L129-L130)

## Conclusion
The Booking and Waitlist data models provide a robust foundation for managing court reservations with comprehensive time, pricing, and state management capabilities. The schema is optimized for high-performance queries, concurrency handling, and scalability through strategic indexing and caching. The integration of public booking workflows and intelligent waitlist management enables efficient overflow handling and improved customer experience. Future enhancements could include predictive analytics for demand forecasting and automated pricing adjustments based on utilization patterns.