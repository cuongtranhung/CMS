# Database Schema Design

<cite>
**Referenced Files in This Document**   
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs)
- [README_MIGRATIONS.md](file://migrations/README_MIGRATIONS.md)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Entity Model](#core-entity-model)
3. [Entity-Relationship Model](#entity-relationship-model)
4. [Primary and Foreign Key Relationships](#primary-and-foreign-key-relationships)
5. [Indexing Strategy](#indexing-strategy)
6. [Constraint Definitions](#constraint-definitions)
7. [Inheritance Patterns and Shadow Properties](#inheritance-patterns-and-shadow-properties)
8. [Concurrency Tokens and Soft Delete](#concurrency-tokens-and-soft-delete)
9. [Migration Strategy and Versioning](#migration-strategy-and-versioning)
10. [Data Normalization Levels](#data-normalization-levels)
11. [Performance Considerations](#performance-considerations)

## Introduction

The CMS database schema is designed as a comprehensive multi-tenant system for sports court management, supporting venues, courts, bookings, users, staff, memberships, payments, invoices, equipment, and tournaments. The schema follows a normalized design up to Third Normal Form (3NF) with 80 tables distributed across five migration files. The system uses Entity Framework Core (EF Core) 8 with PostgreSQL, implementing clean architecture principles and adhering to SOLID design patterns. The database supports both single-tenant and SaaS multi-tenant deployments, with row-level security (RLS) policies and tenant isolation.

The schema is organized into logical modules including Court Management, Booking System, Payment & Billing, Membership Management, CRM, Tournament & Events, Staff Management, Inventory & Equipment, Analytics & Reporting, and Marketing & Promotion. Each entity inherits from a common `BaseEntity` class that provides auditing capabilities and soft delete functionality. The system uses snake_case naming convention for database objects while maintaining PascalCase in the C# domain model through EF Core configuration.

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L3-L12)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L6-L92)

## Core Entity Model

The CMS database schema is built around a set of core entities that represent the fundamental business concepts of the sports court management system. These entities include Venue, Court, Booking, User, Staff, Membership, Payment, Invoice, Equipment, and Tournament. Each entity is implemented as a C# class in the CMS.Core.Entities namespace and mapped to a corresponding database table through EF Core configurations.

The `BaseEntity` class serves as the foundation for all entities, providing common properties such as `Id`, `CreatedAt`, `UpdatedAt`, `CreatedBy`, `UpdatedBy`, `DeletedAt`, and `IsDeleted`. This base class enables consistent auditing and soft delete functionality across the entire system. The `ApplicationDbContext` class manages the database connection and defines `DbSet` properties for each entity, establishing the entry points for data access operations.

All entities follow a consistent design pattern with required tenant identification through the `TenantId` property, ensuring data isolation in multi-tenant deployments. The schema supports both soft delete (using `DeletedAt` or `IsDeleted` properties) and hard delete operations, with global query filters automatically excluding soft-deleted records from queries.

```mermaid
classDiagram
class BaseEntity {
+Guid Id
+DateTime CreatedAt
+DateTime UpdatedAt
+Guid? CreatedBy
+Guid? UpdatedBy
+DateTime? DeletedAt
+bool IsDeleted
}
class Venue {
+Guid TenantId
+string Name
+string Slug
+string? Description
+string Phone
+string Email
+string AddressLine1
+string? Ward
+string District
+string City
+decimal? Latitude
+decimal? Longitude
+string? OpeningHours
+string Status
+bool IsPubliclyListed
+Guid? PublicListingId
+decimal AvgRating
+int TotalReviews
+string? PrimaryPhotoUrl
}
class Court {
+Guid TenantId
+Guid VenueId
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
+string? Features
}
class Booking {
+Guid TenantId
+Guid VenueId
+Guid CourtId
+Guid UserId
+DateOnly BookingDate
+TimeOnly StartTime
+TimeOnly EndTime
+int DurationMinutes
+decimal BasePrice
+decimal DiscountAmount
+decimal FinalPrice
+string Status
+string? QrCode
+string BookingSource
+bool IsPublicBooking
+string? PublicBookingSessionId
}
class User {
+Guid TenantId
+string Email
+string Phone
+string PasswordHash
+string FirstName
+string LastName
+DateTime? DateOfBirth
+string? Gender
+decimal? SkillLevel
+string Status
+string FullName
}
class Staff {
+Guid TenantId
+Guid? UserId
+Guid? VenueId
+string EmployeeCode
+string FirstName
+string LastName
+string Email
+string Phone
+StaffRole Role
+string Status
+DateTime HireDate
+DateTime? TerminationDate
+decimal BaseSalary
+decimal CommissionRate
+string PaymentMethod
+DateTime? DateOfBirth
+string? Gender
+string? Address
+string? EmergencyContact
+string? EmergencyPhone
+string? Permissions
+decimal? PerformanceRating
+DateTime? LastReviewDate
+double? LastLocationLat
+double? LastLocationLng
+string FullName
}
class Membership {
+Guid UserId
+Guid MembershipPlanId
+DateTime StartDate
+DateTime EndDate
+MembershipStatus Status
+int LoyaltyPoints
+decimal TotalSpent
+bool AutoRenew
+int TotalFreezeDaysUsed
+DateTime? FreezeStartDate
+DateTime? FreezeEndDate
+string? FreezeReason
+int GuestPassesUsed
+int BookingsMade
+decimal TotalSavings
}
class MembershipPlan {
+string Name
+string Description
+MembershipType Type
+MembershipTier Tier
+decimal Price
+int DurationDays
+int DiscountPercentage
+int MaxGuestPasses
+int MaxFreezeDays
+string? Benefits
+bool IsActive
+int DisplayOrder
}
class Payment {
+Guid? BookingId
+Guid? InvoiceId
+Guid UserId
+decimal Amount
+PaymentMethod Method
+PaymentStatus Status
+string? TransactionId
+string? GatewayResponse
+DateTime? PaidAt
+string? Notes
}
class Invoice {
+string InvoiceNumber
+Guid CustomerId
+DateTime InvoiceDate
+DateTime DueDate
+decimal SubTotal
+decimal VatRate
+decimal VatAmount
+decimal TotalAmount
+decimal PaidAmount
+InvoiceStatus Status
+string? Notes
+DateTime? SentAt
+DateTime? PaidAt
}
class InvoiceItem {
+Guid InvoiceId
+string Description
+int Quantity
+decimal UnitPrice
+decimal Amount
+Guid? BookingId
}
class Equipment {
+string Name
+string? Description
+EquipmentCategory Category
+string? Brand
+string? Model
+string? Size
+decimal PurchasePrice
+decimal RentalPricePerHour
+decimal SalePrice
+EquipmentCondition Condition
+bool IsAvailableForRental
+bool IsAvailableForSale
+string? QRCode
+string? Barcode
+string? PhotoUrl
+int StockQuantity
+int MinStockLevel
+int MaxStockLevel
+Guid VenueId
}
BaseEntity <|-- Venue
BaseEntity <|-- Court
BaseEntity <|-- Booking
BaseEntity <|-- User
BaseEntity <|-- Staff
BaseEntity <|-- Membership
BaseEntity <|-- MembershipPlan
BaseEntity <|-- Payment
BaseEntity <|-- Invoice
BaseEntity <|-- InvoiceItem
BaseEntity <|-- Equipment
```

**Diagram sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L3-L12)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L6-L47)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L8-L40)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L9-L48)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L8-L27)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L8-L59)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L8-L32)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L9-L27)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs#L9-L47)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L8-L34)

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L3-L12)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L6-L47)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L8-L40)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L9-L48)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L8-L27)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L8-L59)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L8-L54)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L9-L27)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs#L9-L47)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L8-L34)

## Entity-Relationship Model

The CMS database schema implements a comprehensive entity-relationship model that captures the complex interactions between venues, courts, bookings, users, staff, memberships, payments, invoices, equipment, and tournaments. The model follows a hierarchical structure with venues at the top level, containing courts, which in turn support bookings. Users are the central actors in the system, creating bookings, purchasing memberships, making payments, and participating in tournaments.

The relationship between Venue and Court is one-to-many, with each venue containing multiple courts. The Court entity serves as a template for available booking slots, with the Booking entity representing specific reservations. Each booking is associated with a user, creating a many-to-one relationship between bookings and users. The user entity also has a one-to-many relationship with memberships, allowing users to have multiple membership subscriptions over time.

Staff members are linked to venues through optional foreign key relationships, enabling staff to be assigned to specific venues or remain unassigned. The staff entity has one-to-many relationships with shifts, attendance records, time-off requests, and payroll records, capturing the complete employment lifecycle. Equipment is associated with venues, supporting rental and sales operations, with rental records linking equipment to users for specific time periods.

```mermaid
erDiagram
VENUE ||--o{ COURT : contains
VENUE ||--o{ BOOKING : hosts
VENUE ||--o{ STAFF : employs
VENUE ||--o{ EQUIPMENT : owns
VENUE ||--o{ TOURNAMENT : hosts
COURT ||--o{ BOOKING : supports
COURT ||--o{ COURT_PRICING : has
COURT ||--o{ COURT_MAINTENANCE : requires
USER ||--o{ BOOKING : creates
USER ||--o{ MEMBERSHIP : holds
USER ||--o{ PAYMENT : makes
USER ||--o{ INVOICE : receives
USER ||--o{ RENTAL : rents
USER ||--o{ TOURNAMENT_PARTICIPANT : joins
USER ||--o{ VOUCHER_USAGE : uses
USER ||--o{ DEBT_MANAGEMENT : owes
STAFF ||--o{ SHIFT : works
STAFF ||--o{ ATTENDANCE : records
STAFF ||--o{ TIME_OFF : requests
STAFF ||--o{ PAYROLL : receives
STAFF ||--o{ COMMISSIONS : earns
MEMBERSHIP ||--|{ MEMBERSHIP_PLAN : based_on
MEMBERSHIP ||--o{ MEMBERSHIP_FREEZE_REQUEST : has
MEMBERSHIP ||--o{ MEMBERSHIP_UPGRADE : allows
MEMBERSHIP ||--o{ MEMBERSHIP_USAGE_LOG : tracks
PAYMENT ||--o{ REFUND : generates
PAYMENT ||--|| BOOKING : pays_for
PAYMENT ||--|| INVOICE : settles
INVOICE ||--o{ INVOICE_ITEM : contains
INVOICE_ITEM ||--|| BOOKING : references
EQUIPMENT ||--o{ RENTAL : supports
EQUIPMENT ||--o{ EQUIPMENT_MAINTENANCE : requires
EQUIPMENT ||--o{ PURCHASE_ORDER_ITEM : included_in
EQUIPMENT ||--o{ SALE_ITEM : sold_as
TOURNAMENT ||--o{ TOURNAMENT_PARTICIPANT : has
TOURNAMENT ||--o{ TOURNAMENT_MATCH : contains
TOURNAMENT ||--o{ TOURNAMENT_BRACKETS : uses
TOURNAMENT ||--o{ MATCH_SCORES : records
TOURNAMENT ||--o{ PRIZES : awards
TOURNAMENT ||--o{ CERTIFICATES : issues
```

**Diagram sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L46)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L38-L39)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L40-L43)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L25-L26)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L55-L58)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L27-L31)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L22-L26)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs#L26-L28)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L31-L33)

## Primary and Foreign Key Relationships

The CMS database schema implements a comprehensive system of primary and foreign key relationships to maintain data integrity and enforce referential constraints. Each entity has a primary key `Id` of type `Guid` with a default value generated by the database function `gen_random_uuid()`. This ensures globally unique identifiers across the distributed system and supports multi-tenant deployments.

Foreign key relationships are implemented using `Guid` properties that reference the `Id` fields of related entities. For example, the `Booking` entity has foreign keys `VenueId`, `CourtId`, and `UserId` that reference the corresponding entities. These relationships are enforced at the database level with `ON DELETE CASCADE` constraints, ensuring that when a parent record is deleted, all dependent child records are automatically removed.

The schema uses a consistent naming convention for foreign key properties, typically using the singular form of the related entity name followed by "Id" (e.g., `VenueId`, `CourtId`, `UserId`). Navigation properties are defined in the entity classes to enable object-oriented access to related entities, with EF Core configuring the relationships through the `HasOne`/`WithMany` and `HasMany`/`WithOne` methods in the configuration classes.

```mermaid
erDiagram
VENUE {
uuid id PK
uuid tenant_id FK
string name
string slug
string? description
string phone
string email
string address_line1
string? ward
string district
string city
decimal? latitude
decimal? longitude
string? opening_hours
string status
boolean is_publicly_listed
uuid? public_listing_id
decimal avg_rating
int total_reviews
string? primary_photo_url
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
COURT {
uuid id PK
uuid tenant_id FK
uuid venue_id FK
string name
int display_order
string sport_type
string? court_surface
string status
decimal? base_price_peak
decimal? base_price_off_peak
boolean is_publicly_bookable
string? public_display_name
string? public_description
string? features
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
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
string? qr_code
string booking_source
boolean is_public_booking
string? public_booking_session_id
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
USER {
uuid id PK
uuid tenant_id FK
string email
string phone
string password_hash
string first_name
string last_name
timestamp? date_of_birth
string? gender
decimal? skill_level
string status
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
STAFF {
uuid id PK
uuid tenant_id FK
uuid? user_id FK
uuid? venue_id FK
string employee_code
string first_name
string last_name
string email
string phone
string role
string status
timestamp hire_date
timestamp? termination_date
decimal base_salary
decimal commission_rate
string payment_method
timestamp? date_of_birth
string? gender
string? address
string? emergency_contact
string? emergency_phone
string? permissions
decimal? performance_rating
timestamp? last_review_date
double? last_location_lat
double? last_location_lng
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
MEMBERSHIP {
uuid id PK
uuid user_id FK
uuid membership_plan_id FK
timestamp start_date
timestamp end_date
string status
int loyalty_points
decimal total_spent
boolean auto_renew
int total_freeze_days_used
timestamp? freeze_start_date
timestamp? freeze_end_date
string? freeze_reason
int guest_passes_used
int bookings_made
decimal total_savings
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
MEMBERSHIP_PLAN {
uuid id PK
string name
string description
string type
string tier
decimal price
int duration_days
int discount_percentage
int max_guest_passes
int max_freeze_days
string? benefits
boolean is_active
int display_order
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
PAYMENT {
uuid id PK
uuid? booking_id FK
uuid? invoice_id FK
uuid user_id FK
decimal amount
string method
string status
string? transaction_id
string? gateway_response
timestamp? paid_at
string? notes
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
INVOICE {
uuid id PK
string invoice_number
uuid customer_id FK
timestamp invoice_date
timestamp due_date
decimal sub_total
decimal vat_rate
decimal vat_amount
decimal total_amount
decimal paid_amount
string status
string? notes
timestamp? sent_at
timestamp? paid_at
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
INVOICE_ITEM {
uuid id PK
uuid invoice_id FK
string description
int quantity
decimal unit_price
decimal amount
uuid? booking_id FK
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
EQUIPMENT {
uuid id PK
string name
string? description
string category
string? brand
string? model
string? size
decimal purchase_price
decimal rental_price_per_hour
decimal sale_price
string condition
boolean is_available_for_rental
boolean is_available_for_sale
string? qr_code
string? barcode
string? photo_url
int stock_quantity
int min_stock_level
int max_stock_level
uuid venue_id FK
timestamp created_at
timestamp updated_at
timestamp? deleted_at
boolean is_deleted
}
VENUE ||--o{ COURT : "venue_id → id"
VENUE ||--o{ BOOKING : "venue_id → id"
VENUE ||--o{ STAFF : "venue_id → id"
VENUE ||--o{ EQUIPMENT : "venue_id → id"
COURT ||--o{ BOOKING : "court_id → id"
USER ||--o{ BOOKING : "user_id → id"
USER ||--o{ MEMBERSHIP : "user_id → id"
USER ||--o{ PAYMENT : "user_id → id"
USER ||--o{ INVOICE : "customer_id → id"
STAFF ||--o{ SHIFT : "staff_id → id"
STAFF ||--o{ ATTENDANCE : "staff_id → id"
STAFF ||--o{ TIME_OFF : "staff_id → id"
STAFF ||--o{ PAYROLL : "staff_id → id"
MEMBERSHIP ||--|{ MEMBERSHIP_PLAN : "membership_plan_id → id"
PAYMENT ||--|| BOOKING : "booking_id → id"
PAYMENT ||--|| INVOICE : "invoice_id → id"
INVOICE ||--o{ INVOICE_ITEM : "invoice_id → id"
INVOICE_ITEM ||--|| BOOKING : "booking_id → id"
EQUIPMENT ||--o{ RENTAL : "equipment_id → id"
```

**Diagram sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L8-L47)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L11-L40)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L12-L48)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L10-L27)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L10-L59)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L10-L32)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L11-L27)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs#L11-L47)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L28-L34)

## Indexing Strategy

The CMS database schema implements a comprehensive indexing strategy to optimize query performance for critical operations. Each table has a primary key index on the `id` column, which is automatically created by the database. Additionally, the schema includes carefully selected secondary indexes on frequently queried columns to support efficient data retrieval.

A consistent indexing pattern is applied across all tables with an index on the `tenant_id` column named `idx_table_name_tenant`. This index is crucial for multi-tenant deployments, enabling efficient filtering of data by tenant. The index name follows a standardized format `idx_{table_name}_tenant` to ensure consistency and ease of management.

Additional indexes are created on columns that are frequently used in WHERE clauses, JOIN conditions, and ORDER BY operations. For example, the `bookings` table has indexes on `status`, `booking_date`, `start_time`, and `end_time` to support queries for available courts and booking management. The `users` table has indexes on `email` and `phone` to optimize authentication and contact lookups.

The schema also includes composite indexes on columns that are frequently queried together, such as `(booking_date, start_time, end_time)` on the `bookings` table to optimize court availability searches. Text search operations are supported by indexes on relevant columns, and JSONB columns have GIN indexes to enable efficient querying of structured data within JSON fields.

**Section sources**
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L36-L45)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L33)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L19)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L31)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L19)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L16)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs#L20)

## Constraint Definitions

The CMS database schema implements a comprehensive set of constraints to ensure data integrity and enforce business rules. These constraints include primary key constraints, foreign key constraints, check constraints, unique constraints, and not-null constraints.

Primary key constraints are defined on the `id` column of each table, ensuring that each record has a unique identifier. Foreign key constraints are implemented to maintain referential integrity between related entities, with `ON DELETE CASCADE` behavior for dependent records. For example, when a venue is deleted, all associated courts and bookings are automatically removed.

Check constraints are used to enforce domain-specific rules and data validation. The `status` columns across multiple entities have check constraints to ensure they contain only valid values (e.g., 'active', 'inactive', 'maintenance' for venues). The `booking_date` and `start_time` columns have constraints to prevent bookings in the past, and the `final_price` column ensures that prices are non-negative.

Unique constraints are applied to columns that must contain distinct values within a tenant context. For example, the `slug` column in the `venues` table has a unique constraint per tenant to ensure URL-friendly identifiers are unique. The `email` column in the `users` table has a unique constraint to prevent duplicate accounts.

Not-null constraints are applied to required fields to ensure data completeness. Required properties such as `name`, `email`, and `phone` are marked as `IsRequired()` in the EF Core configuration, translating to `NOT NULL` constraints in the database. Default values are provided for columns like `created_at` and `updated_at` to ensure they are populated automatically.

**Section sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L12-L13)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L17-L19)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L31-L33)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L11-L12)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L21)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L14)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L16)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs#L20)

## Inheritance Patterns and Shadow Properties

The CMS database schema implements a single-table inheritance pattern through the `BaseEntity` class, which serves as the base class for all entities in the system. This inheritance pattern provides a consistent set of auditing properties (`CreatedAt`, `UpdatedAt`, `CreatedBy`, `UpdatedBy`) and soft delete functionality (`DeletedAt`, `IsDeleted`) across all entities.

The `BaseEntity` class is an abstract class that cannot be instantiated directly, ensuring that all entities in the system inherit its properties and behavior. This design promotes code reuse and ensures consistent implementation of cross-cutting concerns such as auditing and data soft deletion. The inheritance is implemented at the object-oriented level in C# and mapped to the database through EF Core's table-per-hierarchy (TPH) pattern.

Shadow properties are used extensively in the schema to represent navigation properties that do not have corresponding properties in the entity classes. For example, the `Venue` entity has a collection of `Courts`, but the `Court` entity does not have a corresponding inverse navigation property in some cases. These shadow properties are managed by EF Core and used in LINQ queries and eager loading operations.

The schema also uses shadow foreign key properties in some relationships to avoid exposing implementation details in the entity classes. These properties are configured in the EF Core model builder and used internally by the framework to manage relationships between entities. The use of shadow properties allows for cleaner entity designs while maintaining the full functionality of the object-relational mapping.

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L3-L12)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L6)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L8)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L9)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L8)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L8)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L8)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L9)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs#L9)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L8)

## Concurrency Tokens and Soft Delete

The CMS database schema implements a robust concurrency control mechanism using timestamp-based optimistic concurrency. The `UpdatedAt` property in the `BaseEntity` class serves as a concurrency token, ensuring that updates to entities are only applied if the record has not been modified since it was last read. This prevents lost updates in high-concurrency scenarios and maintains data consistency.

The `UpdateTimestamps` method in the `ApplicationDbContext` class automatically sets the `CreatedAt` and `UpdatedAt` properties when entities are added or modified. For new entities, `CreatedAt` is set to the current UTC time, while `UpdatedAt` is updated for both new and modified entities. This ensures that all records have accurate timestamps without requiring explicit setting in the business logic.

The schema implements a comprehensive soft delete mechanism to support data retention and recovery. Entities use either the `DeletedAt` property (for Venue, Court, and User) or the `IsDeleted` boolean property (for other entities) to mark records as deleted without removing them from the database. Global query filters in the `ApplicationDbContext` automatically exclude soft-deleted records from queries, ensuring that deleted data is not returned by default.

The choice between `DeletedAt` and `IsDeleted` is based on the entity type and usage patterns. Core entities like Venue, Court, and User use `DeletedAt` to preserve the timestamp of deletion, while other entities use `IsDeleted` for simpler boolean filtering. This hybrid approach balances the need for audit information with query performance considerations.

```mermaid
flowchart TD
Start([Entity Operation]) --> CheckState["Check Entity State"]
CheckState --> IsAdded{"State = Added?"}
IsAdded --> |Yes| SetCreatedAt["Set CreatedAt = UTC Now"]
IsAdded --> |No| IsModified{"State = Modified?"}
IsModified --> |Yes| SetUpdatedAt["Set UpdatedAt = UTC Now"]
IsModified --> |No| Continue
SetCreatedAt --> SetUpdatedAt
SetUpdatedAt --> ApplyQueryFilters["Apply Global Query Filters"]
ApplyQueryFilters --> IsDeleted{"Entity Has IsDeleted?"}
IsDeleted --> |Yes| FilterDeleted["Filter !IsDeleted"]
IsDeleted --> |No| HasDeletedAt{"Entity Has DeletedAt?"}
HasDeletedAt --> |Yes| FilterDeletedAt["Filter DeletedAt == null"]
HasDeletedAt --> |No| ExecuteQuery["Execute Database Query"]
FilterDeleted --> ExecuteQuery
FilterDeletedAt --> ExecuteQuery
ExecuteQuery --> End([Return Results])
```

**Diagram sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L5-L11)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L75-L91)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L47-L60)

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L5-L11)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L63-L73)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L47-L60)

## Migration Strategy and Versioning

The CMS database schema is managed through a comprehensive migration strategy that ensures consistent and reliable database evolution across development, testing, and production environments. The migration process is organized into five sequential files that must be executed in a specific order to maintain database integrity.

The migration files are:
1. `000_create_core_schema.sql` - Creates 43 core tables including venues, courts, users, bookings, payments, memberships, and other essential entities
2. `001_create_public_booking_tables.sql` - Creates 8 tables for public booking features such as venue listings, guest bookings, and reviews
3. `002_create_functions_triggers.sql` - Creates database functions, triggers, and helper procedures
4. `003_seed_sample_data.sql` - Inserts sample data for testing and demonstration purposes (optional)
5. `004_add_remaining_30_tables.sql` - Creates 29 advanced feature tables including debt management, payment reminders, tournament brackets, and payroll

The migration strategy follows a forward-only approach with no rollback scripts, emphasizing the importance of thorough testing in staging environments before production deployment. Each migration file is designed to be idempotent, allowing safe re-execution if needed. The process includes verification steps to confirm the successful creation of tables and the expected total count of 80 tables.

Versioning is managed through the sequential numbering of migration files, with each new migration assigned the next available number. This approach ensures that migrations are applied in the correct order and prevents conflicts between development branches. The migration process is automated through EF Core tools in development environments and executed manually in production using psql commands for greater control and auditability.

**Section sources**
- [README_MIGRATIONS.md](file://migrations/README_MIGRATIONS.md#L1-L206)

## Data Normalization Levels

The CMS database schema is normalized to Third Normal Form (3NF), ensuring data integrity and minimizing redundancy while maintaining query performance. The normalization process follows the principles of eliminating repeating groups (1NF), ensuring full functional dependency on the primary key (2NF), and removing transitive dependencies (3NF).

In First Normal Form (1NF), all tables have atomic values in each column, with no repeating groups or arrays. Each column contains a single value of the appropriate data type, and each row is uniquely identified by the primary key. This ensures that data can be queried and manipulated at the individual value level.

Second Normal Form (2NF) is achieved by ensuring that all non-key attributes are fully functionally dependent on the entire primary key. In the CMS schema, this is implemented through the use of single-column primary keys (the `id` column) and ensuring that all other columns depend on this key. For example, in the `bookings` table, all attributes depend on the `id` of the booking, not on any subset of the key.

Third Normal Form (3NF) is implemented by eliminating transitive dependencies, where non-key attributes depend on other non-key attributes. This is achieved through proper table decomposition and foreign key relationships. For example, user information is stored in the `users` table, while booking-specific information is stored in the `bookings` table, with a foreign key relationship between them. This prevents anomalies when user data is updated.

The schema also incorporates elements of Boyce-Codd Normal Form (BCNF) in critical areas, ensuring that every determinant is a candidate key. This is particularly important for tables with multiple unique constraints, such as the `venues` table with unique `slug` values per tenant. The normalization strategy balances theoretical purity with practical performance considerations, denormalizing certain frequently accessed data (such as `AvgRating` and `TotalReviews` in the `venues` table) to optimize read performance.

**Section sources**
- [CLAUDE.md](file://CLAUDE.md#L190)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L38-L40)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L26-L28)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L14)

## Performance Considerations

The CMS database schema incorporates several performance optimizations to support critical queries and reporting needs. These optimizations include strategic indexing, query optimization, caching strategies, and partitioning considerations for large datasets.

For critical booking operations, the schema includes composite indexes on `(booking_date, start_time, end_time, court_id)` to optimize court availability searches. These indexes enable efficient range queries for finding available courts during specific time periods, which is a core functionality of the system. The `status` column is also indexed to support quick filtering of active, confirmed, or cancelled bookings.

Reporting queries are optimized through the use of materialized views and summary tables. The `revenue_stats` table aggregates financial data by date and venue, enabling fast generation of revenue reports without scanning large transaction tables. Similarly, the `court_utilization_stats` table provides pre-calculated utilization metrics for performance dashboards.

The schema implements a multi-level caching strategy to reduce database load. Frequently accessed data such as venue information, court pricing rules, and user profiles are cached in Redis with appropriate TTLs (Time To Live). Court availability data has a short TTL of 10 seconds due to its real-time nature, while user profiles are cached for 30 minutes to balance freshness and performance.

For large datasets, the schema supports partitioning strategies based on time or tenant. The `bookings` table can be partitioned by `booking_date` to improve query performance for date-range queries and simplify data archival. Multi-tenant tables are partitioned by `tenant_id` to ensure optimal performance in SaaS deployments with many tenants.

The system also implements query optimization techniques such as pagination for list endpoints, with a default page size of 20 items to prevent excessive data transfer. Complex queries are optimized through the use of database views and stored procedures, particularly for analytics and reporting functions that require aggregation across multiple tables.

**Section sources**
- [CLAUDE.md](file://CLAUDE.md#L201-L207)
- [README_MIGRATIONS.md](file://migrations/README_MIGRATIONS.md#L148-L162)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L38-L40)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L20-L22)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L14)