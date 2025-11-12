# Booking System

<cite>
**Referenced Files in This Document**   
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx)
- [QuickBookingForm.tsx](file://frontend/src/pages/Bookings/QuickBookingForm.tsx)
- [RecurringBookingForm.tsx](file://frontend/src/pages/Bookings/RecurringBookingForm.tsx)
- [GroupBookingForm.tsx](file://frontend/src/pages/Bookings/GroupBookingForm.tsx)
- [WaitlistManagement.tsx](file://frontend/src/pages/Bookings/WaitlistManagement.tsx)
- [001_create_public_booking_tables.sql](file://migrations/001_create_public_booking_tables.sql)
- [002_create_functions_triggers.sql](file://migrations/002_create_functions_triggers.sql)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)

## Introduction
The Booking System module enables comprehensive management of court reservations across single, recurring, and group booking types. It supports real-time availability checks, conflict detection, waitlist management, and integration with Membership, Court, and Payment modules. The system ensures data consistency through optimistic concurrency control and provides robust frontend components for calendar visualization and booking management.

## Project Structure

The Booking System spans backend and frontend components with clear separation of concerns:

```mermaid
graph TB
subgraph "Backend"
API[BookingsController] --> Service[Application Services]
Service --> Repository[BookingRepository]
Repository --> DB[(Database)]
end
subgraph "Frontend"
UI[BookingCalendar, Forms] --> Service[bookingService]
Service --> API[HTTP]
end
API < --> Service
Service < --> Repository
Repository < --> DB
UI < --> Service
```

**Diagram sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)

**Section sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx)

## Core Components

The core components of the Booking System include the Booking entity, status management, conflict detection logic, and waitlist handling. The system supports three primary booking types: single, recurring, and group bookings, each with distinct validation and processing rules. Integration with Membership determines user eligibility, while Payment module handles automatic billing upon booking confirmation.

**Section sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)

## Architecture Overview

The Booking System follows a layered architecture with clear separation between presentation, application logic, domain entities, and data persistence.

```mermaid
graph TD
A[Frontend Components] --> B[API Layer]
B --> C[Application Services]
C --> D[Domain Entities]
D --> E[Data Access Layer]
E --> F[Database]
G[Court Module] --> C
H[Membership Module] --> C
I[Payment Module] --> C
style A fill:#f9f,stroke:#333
style B fill:#bbf,stroke:#333
style C fill:#f96,stroke:#333
style D fill:#6f9,stroke:#333
style E fill:#69f,stroke:#333
style F fill:#999,stroke:#333
```

**Diagram sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)

## Detailed Component Analysis

### Booking Entity and Domain Model

The Booking entity represents a reservation for a court at a specific time, with support for different booking types and lifecycle states.

```mermaid
classDiagram
class Booking {
+Guid Id
+Guid CourtId
+Guid CustomerId
+DateTime StartDateTime
+DateTime EndDateTime
+BookingType Type
+BookingStatus Status
+Guid? ParentBookingId
+int RecurrenceRuleId
+DateTime? RecurrenceEndDate
+Guid? WaitlistId
+decimal Price
+string Notes
+int Version
}
class BookingType {
<<enumeration>>
Single
Recurring
Group
}
class BookingStatus {
<<enumeration>>
Draft
Confirmed
CheckedIn
Completed
Cancelled
NoShow
}
Booking --> BookingType
Booking --> BookingStatus
Booking --> Court : "reserves"
Booking --> Waitlist : "linked to"
```

**Diagram sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs)

**Section sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs)

### Status Transitions and Lifecycle Management

The Booking entity follows a well-defined state transition pattern that ensures data integrity and proper business logic enforcement.

```mermaid
stateDiagram-v2
[*] --> Draft
Draft --> Confirmed : createBooking()
Confirmed --> CheckedIn : checkIn()
CheckedIn --> Completed : checkOut()
Confirmed --> Cancelled : cancelBooking()
Draft --> Cancelled : cancelDraft()
Confirmed --> NoShow : markNoShow()
note right of Confirmed
Payment processed<br/>and eligibility<br/>verified
end note
note right of CheckedIn
Physical presence<br/>confirmed at court
end note
```

**Diagram sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)

**Section sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)

### Conflict Detection Logic

The system implements comprehensive conflict detection to prevent double-booking of courts during overlapping time periods.

```mermaid
flowchart TD
A[Create Booking Request] --> B{Check for Conflicts?}
B --> |Yes| C[Query Existing Bookings]
C --> D[Apply Conflict Rules]
D --> E{Conflict Found?}
E --> |Yes| F[Reject Booking or Add to Waitlist]
E --> |No| G[Create Booking]
G --> H[Process Payment]
H --> I[Send Confirmation]
style E fill:#fdd,stroke:#333
style G fill:#dfd,stroke:#333
```

**Diagram sources**
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)
- [002_create_functions_triggers.sql](file://migrations/002_create_functions_triggers.sql)

**Section sources**
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)
- [002_create_functions_triggers.sql](file://migrations/002_create_functions_triggers.sql)

### Waitlist Management

The waitlist system automatically promotes users when cancellations occur or additional capacity becomes available.

```mermaid
sequenceDiagram
participant U as User
participant B as BookingSystem
participant W as Waitlist
participant N as Notification
U->>B : Request unavailable time slot
B->>W : Add to waitlist
W->>B : Assign position
B-->>U : Confirm waitlist position
B->>W : Monitor cancellations
W->>B : Identify next in line
B->>B : Check eligibility & availability
B->>U : Offer booking opportunity
U->>B : Accept/Decline
B->>N : Send confirmation/rejection
```

**Diagram sources**
- [WaitlistRepository.cs](file://backend/CMS.Infrastructure/Repositories/WaitlistRepository.cs)
- [WaitlistManagement.tsx](file://frontend/src/pages/Bookings/WaitlistManagement.tsx)

**Section sources**
- [Waitlist.cs](file://backend/CMS.Core/Entities/Waitlist.cs)
- [WaitlistManagement.tsx](file://frontend/src/pages/Bookings/WaitlistManagement.tsx)

### API Endpoints

The Booking API provides comprehensive endpoints for all booking operations.

```mermaid
erDiagram
BOOKING_API ||--o{ BOOKING : "manages"
BOOKING_API {
POST /api/bookings : create
GET /api/bookings/availability : check
PUT /api/bookings/{id} : update
DELETE /api/bookings/{id} : cancel
POST /api/bookings/{id}/check-in : checkIn
POST /api/bookings/{id}/check-out : checkOut
GET /api/bookings/waitlist : getWaitlist
POST /api/bookings/recurring : createRecurring
POST /api/bookings/group : createGroup
}
BOOKING {
Guid Id PK
Guid CourtId FK
Guid CustomerId FK
DateTime StartDateTime
DateTime EndDateTime
BookingType Type
BookingStatus Status
decimal Price
int Version
}
COURT ||--o{ BOOKING : "has"
CUSTOMER ||--o{ BOOKING : "makes"
```

**Diagram sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)

**Section sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)

### Frontend Components

The frontend provides intuitive interfaces for booking management with calendar views and specialized forms.

```mermaid
graph TB
A[BookingCalendar] --> B[Day View]
A --> C[Week View]
A --> D[Month View]
E[Booking Forms] --> F[Quick Booking]
E --> G[Recurring Booking]
E --> H[Group Booking]
I[Management] --> J[Edit Booking]
I --> K[Check-In/Out]
I --> L[Waitlist Management]
style A fill:#f9f,stroke:#333
style E fill:#f9f,stroke:#333
style I fill:#f9f,stroke:#333
```

**Diagram sources**
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx)
- [QuickBookingForm.tsx](file://frontend/src/pages/Bookings/QuickBookingForm.tsx)
- [RecurringBookingForm.tsx](file://frontend/src/pages/Bookings/RecurringBookingForm.tsx)

**Section sources**
- [BookingCalendarDay.tsx](file://frontend/src/pages/Bookings/BookingCalendarDay.tsx)
- [QuickBookingForm.tsx](file://frontend/src/pages/Bookings/QuickBookingForm.tsx)
- [GroupBookingForm.tsx](file://frontend/src/pages/Bookings/GroupBookingForm.tsx)

## Dependency Analysis

The Booking System integrates with multiple modules to provide a complete reservation experience.

```mermaid
graph LR
A[Booking System] --> B[Court Module]
A --> C[Membership Module]
A --> D[Payment Module]
A --> E[Notification System]
A --> F[Analytics Module]
B --> |Provides| G[Court Availability]
C --> |Provides| H[Eligibility & Discounts]
D --> |Handles| I[Billing & Invoicing]
E --> |Sends| J[Confirmation Alerts]
F --> |Tracks| K[Utilization Metrics]
style A fill:#f96,stroke:#333
style B fill:#6f9,stroke:#333
style C fill:#6f9,stroke:#333
style D fill:#6f9,stroke:#333
```

**Diagram sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)

**Section sources**
- [BookingsController.cs](file://backend/CMS.API/Controllers/BookingsController.cs)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)

## Performance Considerations

The system handles high-concurrency scenarios during peak booking periods using optimistic concurrency control with version tracking on the Booking entity. Database indexes on CourtId, StartDateTime, and EndDateTime ensure fast conflict detection queries. The frontend implements real-time updates via SignalR for immediate calendar synchronization across clients.

**Section sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)
- [signalr.ts](file://frontend/src/services/signalr.ts)

## Troubleshooting Guide

Common issues include race conditions during high-demand bookings and waitlist promotion failures. The system addresses race conditions through optimistic concurrency control, rejecting updates with stale version numbers. Waitlist issues are typically resolved by verifying eligibility rules and ensuring background jobs are running. Database deadlocks are mitigated through proper indexing and query optimization in the conflict detection logic.

**Section sources**
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)
- [002_create_functions_triggers.sql](file://migrations/002_create_functions_triggers.sql)
- [WaitlistRepository.cs](file://backend/CMS.Infrastructure/Repositories/WaitlistRepository.cs)

## Conclusion

The Booking System provides a robust, scalable solution for managing court reservations with support for complex booking scenarios. Its modular architecture enables seamless integration with other system components while maintaining data integrity through comprehensive validation and concurrency control mechanisms. The combination of real-time availability checking, intelligent waitlist management, and intuitive user interfaces delivers an exceptional booking experience.