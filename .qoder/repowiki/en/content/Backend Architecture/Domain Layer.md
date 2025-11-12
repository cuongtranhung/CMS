# Domain Layer

<cite>
**Referenced Files in This Document**   
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs)
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs)
- [StaffEnums.cs](file://backend/CMS.Core/Enums/StaffEnums.cs)
- [IRepository.cs](file://backend/CMS.Core/Interfaces/IRepository.cs)
- [IBookingRepository.cs](file://backend/CMS.Core/Interfaces/IBookingRepository.cs)
- [ICourtRepository.cs](file://backend/CMS.Core/Interfaces/ICourtRepository.cs)
- [IVenueRepository.cs](file://backend/CMS.Core/Interfaces/IVenueRepository.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Entity Model](#core-entity-model)
3. [BaseEntity Inheritance Hierarchy](#baseentity-inheritance-hierarchy)
4. [Key Domain Entities](#key-domain-entities)
5. [Enumeration Types and Constrained Values](#enumeration-types-and-constrained-values)
6. [Repository Interface Segregation](#repository-interface-segregation)
7. [Entity Relationships and Business Logic](#entity-relationships-and-business-logic)
8. [Domain-Driven Design Principles](#domain-driven-design-principles)
9. [Conclusion](#conclusion)

## Introduction

The Domain layer of the CMS backend serves as the central source of truth for all business logic, rules, and data integrity. It encapsulates core concepts such as bookings, courts, venues, payments, and staff management through a rich set of entities, value objects, and domain services. This documentation provides a comprehensive overview of the domain model, focusing on entity structure, inheritance patterns, constrained value sets via enums, and interface-based repository design that enables loose coupling across layers.

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L2-L11)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L1-L49)

## Core Entity Model

The domain entities are defined within the `CMS.Core.Entities` namespace and represent persistent business objects aligned with the database schema. Each entity inherits from `BaseEntity`, ensuring consistent auditing and soft-delete capabilities. These entities are designed to encapsulate both data and behavior, enforcing business invariants and validation rules at the domain level before persistence.

Entities such as `Booking`, `Court`, `Venue`, `Payment`, and `Staff` define properties that reflect real-world business attributes, with navigation properties establishing relationships between related concepts. The use of nullable reference types and required initializers ensures data integrity and reduces runtime errors.

```mermaid
erDiagram
BOOKING {
guid Id PK
guid TenantId FK
guid VenueId FK
guid CourtId FK
guid UserId FK
date BookingDate
time StartTime
time EndTime
int DurationMinutes
decimal BasePrice
decimal DiscountAmount
decimal FinalPrice
string Status
string BookingSource
bool IsPublicBooking
}
COURT {
guid Id PK
guid TenantId FK
guid VenueId FK
string Name
int DisplayOrder
string SportType
string CourtSurface
string Status
decimal BasePricePeak
decimal BasePriceOffPeak
bool IsPubliclyBookable
}
VENUE {
guid Id PK
guid TenantId FK
string Name
string Slug
string Phone
string Email
string AddressLine1
string District
string City
decimal Latitude
decimal Longitude
string Status
bool IsPubliclyListed
}
PAYMENT {
guid Id PK
guid? BookingId FK
guid? InvoiceId FK
guid UserId FK
decimal Amount
int Method
int Status
datetime? PaidAt
string? TransactionId
}
STAFF {
guid Id PK
guid TenantId FK
guid? UserId FK
guid? VenueId FK
string EmployeeCode
string FirstName
string LastName
string Email
string Phone
int Role
string Status
datetime HireDate
decimal BaseSalary
decimal CommissionRate
}
BOOKING ||--o{ COURT : "has"
BOOKING ||--o{ VENUE : "at"
BOOKING ||--o{ PAYMENT : "payments"
COURT ||--o{ VENUE : "belongs_to"
STAFF ||--o{ VENUE : "assigned_to"
```

**Diagram sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L1-L49)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L1-L41)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L1-L48)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L1-L28)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L1-L60)

## BaseEntity Inheritance Hierarchy

All domain entities inherit from the abstract `BaseEntity` class, which provides a standardized set of audit and lifecycle tracking properties. This base class ensures consistency across all persisted entities and supports multi-tenancy and soft deletion patterns.

```csharp
public abstract class BaseEntity
{
    public Guid Id { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
    public Guid? CreatedBy { get; set; }
    public Guid? UpdatedBy { get; set; }
    public DateTime? DeletedAt { get; set; }
    public bool IsDeleted { get; set; }
}
```

This inheritance model enables centralized handling of creation and modification timestamps, user tracking, and logical deletion. It also facilitates query filtering by `IsDeleted` status across all repositories, ensuring that deleted records are not inadvertently returned in normal operations.

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L2-L11)

## Key Domain Entities

### Booking Entity

The `Booking` entity represents a reservation for a court at a specific time. It includes pricing details, booking status, and source tracking. The entity enforces business rules such as time overlap validation and status transitions.

Key properties:
- **BookingDate, StartTime, EndTime**: Define the time window of the booking
- **Status**: Tracks lifecycle state (e.g., pending, confirmed, completed)
- **BookingSource**: Indicates how the booking was created
- **FinalPrice**: Computed value after discounts and vouchers

### Court Entity

The `Court` entity models an individual playing surface within a venue. It supports dynamic pricing (peak/off-peak), public booking availability, and surface characteristics.

Key properties:
- **SportType**: Supports multiple sports (pickleball, tennis, badminton)
- **Status**: Availability state (available, occupied, maintenance)
- **BasePricePeak/BasePriceOffPeak**: Time-based pricing
- **IsPubliclyBookable**: Controls external booking access

### Venue Entity

The `Venue` entity represents a physical location with multiple courts. It includes address, contact information, operating hours, and public listing status.

Key properties:
- **OpeningHours**: Stored as JSON for flexible scheduling
- **Status**: Operational state (active, inactive, maintenance)
- **AvgRating/TotalReviews**: Customer feedback metrics
- **Latitude/Longitude**: Geolocation for mapping

### Payment Entity

The `Payment` entity captures financial transactions linked to bookings or invoices. It supports multiple payment methods and tracks transaction status.

Key properties:
- **Method**: Payment gateway or cash
- **Status**: Transaction lifecycle (pending, completed, refunded)
- **PaidAt**: Timestamp of successful payment
- **Refunds**: Collection of associated refund records

### Staff Entity

The `Staff` entity models employees with role-based permissions, compensation details, and attendance tracking.

Key properties:
- **Role**: Defines access level (admin, manager, coach, etc.)
- **BaseSalary/CommissionRate**: Compensation structure
- **HireDate/TerminationDate**: Employment timeline
- **Shifts/Attendances**: Work schedule and check-in records

**Section sources**
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L1-L49)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L1-L41)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L1-L48)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L1-L28)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L1-L60)

## Enumeration Types and Constrained Values

The domain layer uses enums in the `CMS.Core.Enums` namespace to define constrained value sets for critical business attributes. These enums ensure data consistency and prevent invalid states.

### Booking Enums

```csharp
public enum BookingStatus { Pending, Confirmed, CheckedIn, Completed, Cancelled, NoShow }
public enum BookingSource { Admin, PublicWebsite, MobileApp, Phone, WalkIn, Api }
```

These enums standardize booking lifecycle management and source attribution, enabling consistent filtering and reporting.

### Payment Enums

```csharp
public enum PaymentMethod { Cash, BankTransfer, MoMo, VNPay, ZaloPay, CreditCard }
public enum PaymentStatus { Pending, Completed, Failed, Refunded, Cancelled }
```

These types support multi-channel payment processing and transaction state management.

### Staff Enums

```csharp
public enum StaffRole { Admin, Manager, Receptionist, Coach, Maintenance }
public enum AttendanceStatus { Present, Absent, Late, EarlyDeparture }
```

These enums enforce role-based access control and attendance tracking policies.

**Section sources**
- [BookingEnums.cs](file://backend/CMS.Core/Enums/BookingEnums.cs#L1-L53)
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs#L1-L47)
- [StaffEnums.cs](file://backend/CMS.Core/Enums/StaffEnums.cs#L1-L58)

## Repository Interface Segregation

The domain layer defines repository interfaces that follow the Interface Segregation Principle (ISP), providing focused contracts for data access.

### Generic Repository Pattern

The `IRepository<T>` interface provides CRUD operations for all entities:

```csharp
public interface IRepository<T> where T : BaseEntity
{
    Task<T?> GetByIdAsync(Guid id);
    Task<IEnumerable<T>> GetAllAsync();
    Task<T> AddAsync(T entity);
    Task UpdateAsync(T entity);
    Task DeleteAsync(Guid id);
    // Additional methods...
}
```

This generic interface ensures consistent data access patterns across all entities.

### Domain-Specific Repositories

Specialized interfaces extend `IRepository<T>` with business-specific queries:

- `IBookingRepository`: Methods like `GetBookingsByUserAsync`, `HasOverlappingBookingAsync`
- `ICourtRepository`: Methods like `GetAvailableCourtsAsync`, `GetCourtsByStatusAsync`
- `IVenueRepository`: Methods like `GetVenuesByCityAsync`, `GetActiveVenuesAsync`

This segregation allows services to depend only on the operations they need, improving testability and maintainability.

```mermaid
classDiagram
class IRepository~T~ {
+Task~T?~ GetByIdAsync(Guid id)
+Task~IEnumerable~T~~ GetAllAsync()
+Task~T~ AddAsync(T entity)
+Task UpdateAsync(T entity)
+Task DeleteAsync(Guid id)
}
class IBookingRepository {
+Task~IEnumerable~Booking~~ GetBookingsByUserAsync(Guid userId)
+Task~bool~ HasOverlappingBookingAsync(Guid courtId, DateTime startTime, DateTime endTime)
+Task~Booking?~ GetBookingWithDetailsAsync(Guid bookingId)
}
class ICourtRepository {
+Task~IEnumerable~Court~~ GetAvailableCourtsAsync(Guid venueId, DateTime startTime, DateTime endTime)
+Task~IEnumerable~Court~~ GetCourtsByStatusAsync(CourtStatus status)
}
class IVenueRepository {
+Task~IEnumerable~Venue~~ GetVenuesByCityAsync(string city)
+Task~IEnumerable~Venue~~ GetActiveVenuesAsync()
}
IRepository~Booking~ <|-- IBookingRepository
IRepository~Court~ <|-- ICourtRepository
IRepository~Venue~ <|-- IVenueRepository
```

**Diagram sources**
- [IRepository.cs](file://backend/CMS.Core/Interfaces/IRepository.cs#L5-L16)
- [IBookingRepository.cs](file://backend/CMS.Core/Interfaces/IBookingRepository.cs#L6-L17)
- [ICourtRepository.cs](file://backend/CMS.Core/Interfaces/ICourtRepository.cs#L6-L12)
- [IVenueRepository.cs](file://backend/CMS.Core/Interfaces/IVenueRepository.cs#L5-L10)

**Section sources**
- [IRepository.cs](file://backend/CMS.Core/Interfaces/IRepository.cs#L5-L16)
- [IBookingRepository.cs](file://backend/CMS.Core/Interfaces/IBookingRepository.cs#L6-L17)
- [ICourtRepository.cs](file://backend/CMS.Core/Interfaces/ICourtRepository.cs#L6-L12)
- [IVenueRepository.cs](file://backend/CMS.Core/Interfaces/IVenueRepository.cs#L5-L10)

## Entity Relationships and Business Logic

Domain entities are interconnected through well-defined relationships that reflect business realities:

- A `Venue` contains multiple `Court` instances
- A `Court` can have many `Booking` records over time
- A `Booking` is associated with one `User` and may generate multiple `Payment` transactions
- A `Staff` member is assigned to a `Venue` and works scheduled `Shift`s

These relationships are enforced through foreign key properties and navigation properties, enabling rich querying and data retrieval. Business rules such as booking time conflicts, court availability, and payment validation are implemented within domain services or repository methods, ensuring consistency across the application.

## Domain-Driven Design Principles

The domain layer adheres to Domain-Driven Design (DDD) principles by:

- **Encapsulating business logic** within entities and domain services
- **Using bounded contexts** to organize related functionality (e.g., Booking, Payment, Staff)
- **Defining a ubiquitous language** through consistent naming and enum usage
- **Separating domain concerns** from infrastructure via repository interfaces
- **Enforcing invariants** through validation and state transition rules

This approach ensures that the domain model remains the authoritative source of business rules, independent of UI or persistence concerns. The use of interfaces allows for easy testing and substitution of infrastructure components without affecting business logic.

## Conclusion

The Domain layer of the CMS backend provides a robust foundation for the application's business logic and data integrity. Through a well-structured entity model, inheritance hierarchy, constrained value sets, and segregated repository interfaces, it enables maintainable, testable, and scalable code. The domain serves as the single source of truth, ensuring consistency across all layers of the application while supporting future extensibility and evolution.