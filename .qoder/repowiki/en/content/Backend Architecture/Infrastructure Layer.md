# Infrastructure Layer

<cite>
**Referenced Files in This Document**   
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs)
- [Repository.cs](file://backend/CMS.Infrastructure/Repositories/Repository.cs)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs)
- [CourtRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtRepository.cs)
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs)
- [CourtConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs)
- [IRepository.cs](file://backend/CMS.Core/Interfaces/IRepository.cs)
- [IBookingRepository.cs](file://backend/CMS.Core/Interfaces/IBookingRepository.cs)
- [ICourtRepository.cs](file://backend/CMS.Core/Interfaces/ICourtRepository.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [ApplicationDbContext Setup](#applicationdbcontext-setup)
3. [Entity Configuration Classes](#entity-configuration-classes)
4. [Repository Pattern Implementation](#repository-pattern-implementation)
5. [Integration with Domain Interfaces](#integration-with-domain-interfaces)
6. [Complex Queries and Performance Optimizations](#complex-queries-and-performance-optimizations)
7. [Connection Management and Database Provider Specifics](#connection-management-and-database-provider-specifics)
8. [Conclusion](#conclusion)

## Introduction
The Infrastructure layer of the CMS backend is responsible for data persistence using Entity Framework Core. This document provides a comprehensive overview of how this layer is implemented, focusing on the ApplicationDbContext setup, entity configuration classes, repository pattern implementation, and integration with domain interfaces. The layer is designed to handle data access operations efficiently while maintaining separation of concerns and supporting PostgreSQL as the primary database provider.

## ApplicationDbContext Setup

The `ApplicationDbContext` class serves as the main entry point for database operations in the CMS application. It inherits from Entity Framework Core's `DbContext` and is configured to work with PostgreSQL. The context defines `DbSet` properties for all core entities including Venue, Court, User, Booking, Payment, Membership, and various staff management entities.

The context applies entity configurations automatically using `modelBuilder.ApplyConfigurationsFromAssembly()`, ensuring consistent mapping across all entities. A key feature of the context is its support for PostgreSQL naming conventions, converting table names to lowercase and column names to snake_case format. This is achieved through a loop in `OnModelCreating` that processes each entity type.

```mermaid
classDiagram
class ApplicationDbContext {
+DbSet<Venue> Venues
+DbSet<Court> Courts
+DbSet<User> Users
+DbSet<Booking> Bookings
+DbSet<Payment> Payments
+DbSet<Membership> Memberships
+DbSet<MembershipPlan> MembershipPlans
+DbSet<Staff> Staff
+DbSet<Shift> Shifts
+DbSet<Attendance> Attendances
+DbSet<TimeOff> TimeOffs
+DbSet<Payroll> Payrolls
+OnModelCreating(ModelBuilder)
+SaveChanges()
+SaveChangesAsync()
}
ApplicationDbContext --|> DbContext : "inherits"
```

**Diagram sources**
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L6-L91)

**Section sources**
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L6-L91)

## Entity Configuration Classes

Entity configuration classes implement the `IEntityTypeConfiguration<T>` interface to define detailed mapping between entity classes and database tables. These configurations handle table names, column mappings, data types, constraints, indexes, and relationships.

The configuration classes follow a consistent pattern across entities. Each configuration specifies the table name in lowercase, maps properties to snake_case column names, and defines appropriate data types and constraints. For example, the `BookingConfiguration` class configures the bookings table with check constraints for status values and booking source types, ensuring data integrity at the database level.

Index configurations are strategically defined to optimize query performance. The `BookingConfiguration` includes composite indexes on (court_id, booking_date) and (venue_id, is_public_booking, booking_date), which support common query patterns in the application. Unique indexes are also defined where appropriate, such as the unique constraint on the qr_code column.

```mermaid
classDiagram
class IEntityTypeConfiguration {
<<interface>>
+Configure(EntityTypeBuilder<T>)
}
class BookingConfiguration {
+Configure(EntityTypeBuilder<Booking>)
}
class CourtConfiguration {
+Configure(EntityTypeBuilder<Court>)
}
IEntityTypeConfiguration <|-- BookingConfiguration
IEntityTypeConfiguration <|-- CourtConfiguration
class EntityTypeBuilder {
+ToTable(string)
+HasKey(Expression)
+Property(Expression)
+HasIndex(Expression)
+HasOne(Expression)
+HasMany(Expression)
+HasQueryFilter(Expression)
}
BookingConfiguration --> EntityTypeBuilder : "uses"
CourtConfiguration --> EntityTypeBuilder : "uses"
```

**Diagram sources**
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs#L7-L171)
- [CourtConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs#L7-L63)

**Section sources**
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs#L7-L171)
- [CourtConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs#L7-L63)

## Repository Pattern Implementation

The repository pattern is implemented through a generic `Repository<T>` base class and specialized repository implementations. The generic repository provides standard CRUD operations through the `IRepository<T>` interface, which defines methods for retrieving, adding, updating, and deleting entities.

The `Repository<T>` class encapsulates the `ApplicationDbContext` and `DbSet<T>` instances, providing a consistent interface for data access operations. It implements change tracking by automatically setting created_at and updated_at timestamps during save operations. The repository also handles soft deletion by setting the is_deleted flag and deleted_at timestamp rather than permanently removing records.

Specialized repositories like `BookingRepository` and `CourtRepository` extend the generic repository to provide entity-specific query methods. These repositories leverage EF Core's change tracking and unit of work patterns, ensuring that all changes are tracked and can be committed in a single transaction through the context's SaveChanges methods.

```mermaid
classDiagram
class IRepository~T~ {
<<interface>>
+GetByIdAsync(Guid)
+GetAllAsync()
+FindAsync(Expression)
+AddAsync(T)
+UpdateAsync(T)
+DeleteAsync(Guid)
+ExistsAsync(Guid)
+CountAsync(Expression)
+GetPagedAsync(int, int)
}
class Repository~T~ {
-ApplicationDbContext _context
-DbSet~T~ _dbSet
+GetByIdAsync(Guid)
+GetAllAsync()
+FindAsync(Expression)
+AddAsync(T)
+UpdateAsync(T)
+DeleteAsync(Guid)
+ExistsAsync(Guid)
+CountAsync(Expression)
+GetPagedAsync(int, int)
}
class BookingRepository {
+GetBookingsByUserAsync(Guid)
+GetBookingsByCourtAsync(Guid, DateTime, DateTime)
+GetUpcomingBookingsAsync(Guid)
+HasOverlappingBookingAsync(Guid, DateTime, DateTime, Guid?)
+GetBookingsByStatusAsync(BookingStatus)
+GetBookingWithDetailsAsync(Guid)
+GetBookingsByVenueAsync(Guid, DateTime, DateTime)
+GetConflictingBookingsAsync(Guid, DateTime, DateTime)
+ResolveConflictAsync(Guid, string)
}
class CourtRepository {
+GetCourtsByVenueAsync(Guid)
+GetAvailableCourtsAsync(Guid, DateTime, DateTime)
+GetCourtsByStatusAsync(CourtStatus)
+UpdateCourtStatusAsync(Guid, CourtStatus)
}
IRepository~T~ <|.. Repository~T~
Repository~T~ <|-- BookingRepository
Repository~T~ <|-- CourtRepository
Repository~T~ --> ApplicationDbContext : "uses"
Repository~T~ --> DbSet~T~ : "uses"
```

**Diagram sources**
- [Repository.cs](file://backend/CMS.Infrastructure/Repositories/Repository.cs#L9-L88)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs#L9-L171)
- [CourtRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtRepository.cs#L9-L65)
- [IRepository.cs](file://backend/CMS.Core/Interfaces/IRepository.cs#L5-L16)

**Section sources**
- [Repository.cs](file://backend/CMS.Infrastructure/Repositories/Repository.cs#L9-L88)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs#L9-L171)
- [CourtRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtRepository.cs#L9-L65)

## Integration with Domain Interfaces

The Infrastructure layer integrates with domain interfaces through explicit implementation of repository interfaces defined in the CMS.Core project. This approach maintains a clean separation between the domain layer and infrastructure concerns while providing a contract-based approach to data access.

The `IBookingRepository` and `ICourtRepository` interfaces define the contract for booking and court data access operations, respectively. These interfaces extend the generic `IRepository<T>` interface, inheriting standard CRUD operations while adding entity-specific methods. The concrete repository implementations in the Infrastructure layer provide the actual implementation of these interfaces.

This interface-based design enables dependency inversion, allowing the application services to depend on abstractions rather than concrete implementations. It also facilitates testing by enabling the use of mock repositories in unit tests. The integration is typically configured through dependency injection, where the concrete repository types are registered to implement their respective interfaces.

```mermaid
classDiagram
class IBookingRepository {
<<interface>>
+GetBookingsByUserAsync(Guid)
+GetBookingsByCourtAsync(Guid, DateTime, DateTime)
+GetUpcomingBookingsAsync(Guid)
+HasOverlappingBookingAsync(Guid, DateTime, DateTime, Guid?)
+GetBookingsByStatusAsync(BookingStatus)
+GetBookingWithDetailsAsync(Guid)
+GetBookingsByVenueAsync(Guid, DateTime, DateTime)
+GetConflictingBookingsAsync(Guid, DateTime, DateTime)
+ResolveConflictAsync(Guid, string)
}
class ICourtRepository {
<<interface>>
+GetCourtsByVenueAsync(Guid)
+GetAvailableCourtsAsync(Guid, DateTime, DateTime)
+GetCourtsByStatusAsync(CourtStatus)
+UpdateCourtStatusAsync(Guid, CourtStatus)
}
IBookingRepository <|-- BookingRepository
ICourtRepository <|-- CourtRepository
class ApplicationServices {
-IBookingRepository bookingRepo
-ICourtRepository courtRepo
}
ApplicationServices --> IBookingRepository : "depends on"
ApplicationServices --> ICourtRepository : "depends on"
```

**Diagram sources**
- [IBookingRepository.cs](file://backend/CMS.Core/Interfaces/IBookingRepository.cs#L5-L16)
- [ICourtRepository.cs](file://backend/CMS.Core/Interfaces/ICourtRepository.cs#L5-L11)
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs#L9-L171)
- [CourtRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtRepository.cs#L9-L65)

**Section sources**
- [IBookingRepository.cs](file://backend/CMS.Core/Interfaces/IBookingRepository.cs#L5-L16)
- [ICourtRepository.cs](file://backend/CMS.Core/Interfaces/ICourtRepository.cs#L5-L11)

## Complex Queries and Performance Optimizations

The repository implementations include several complex queries and performance optimizations to handle specific business requirements efficiently. These optimizations leverage EF Core's query composition capabilities and database-specific features to ensure optimal performance.

The `BookingRepository` contains methods for detecting overlapping bookings, which is critical for preventing double-booking of courts. The `HasOverlappingBookingAsync` method implements a sophisticated time overlap check that handles both same-day and multi-day bookings. It uses the standard overlap condition (start1 < end2 && end1 > start2) while accounting for the DateOnly and TimeOnly types used in the booking model.

Another performance optimization is evident in the `GetAvailableCourtsAsync` method of the `CourtRepository`. This method uses a two-step approach to find available courts: first identifying booked court IDs for the specified time period, then retrieving courts that are not in this list. This approach minimizes the complexity of the final query and leverages indexing on the bookings table.

The repositories also make extensive use of EF Core's `Include` method to eager load related entities, reducing the number of database round-trips. For example, the `GetBookingWithDetailsAsync` method includes the court, venue, user, and payment transactions in a single query, providing a complete view of a booking and its related data.

```mermaid
flowchart TD
A["GetAvailableCourtsAsync(venueId, startTime, endTime)"] --> B["Convert DateTime to DateOnly/TimeOnly"]
B --> C["Query Bookings for Conflicting Times"]
C --> D["Extract Booked Court IDs"]
D --> E["Query Courts Not in Booked IDs"]
E --> F["Return Available Courts"]
G["HasOverlappingBookingAsync(courtId, startTime, endTime)"] --> H["Check if Multi-Day Booking"]
H --> |Yes| I["Check for Any Booking on Target Date"]
H --> |No| J["Apply Time Overlap Formula"]
J --> K["start1 < end2 && end1 > start2"]
I --> L["Return Result"]
K --> L
```

**Diagram sources**
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs#L59-L97)
- [CourtRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtRepository.cs#L23-L44)

**Section sources**
- [BookingRepository.cs](file://backend/CMS.Infrastructure/Repositories/BookingRepository.cs#L59-L97)
- [CourtRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtRepository.cs#L23-L44)

## Connection Management and Database Provider Specifics

The Infrastructure layer is specifically configured for PostgreSQL, leveraging several provider-specific features to optimize performance and ensure data integrity. The connection management is handled through the ASP.NET Core dependency injection system, where the `ApplicationDbContext` is registered with a scoped lifetime, ensuring that each request has its own context instance.

PostgreSQL-specific configurations include the use of `gen_random_uuid()` for default GUID values, which provides better performance than sequential GUIDs in a clustered index scenario. The context also configures timestamp columns to use `CURRENT_TIMESTAMP` as the default value, leveraging PostgreSQL's built-in time functions.

The soft delete pattern is implemented differently across entities to accommodate various requirements. Most entities use the `IsDeleted` boolean flag with a global query filter in the context, while entities like Venue, Court, and User use a `deleted_at` timestamp column with a query filter checking for null values. This approach provides flexibility in how soft deletion is implemented while maintaining consistency in the query filter behavior.

Transaction management is handled through EF Core's built-in transaction support. When multiple operations need to be executed as a unit of work, they can be wrapped in a transaction using the context's `Database.BeginTransaction()` method. The override of `SaveChanges` and `SaveChangesAsync` methods ensures that timestamps are updated consistently across all entities in the change tracker.

**Section sources**
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L62-L72)
- [BookingConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/BookingConfiguration.cs#L27-L29)
- [CourtConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs#L46-L47)

## Conclusion
The Infrastructure layer of the CMS backend provides a robust and efficient data persistence mechanism using Entity Framework Core with PostgreSQL. The layer is well-structured with clear separation of concerns between the context, entity configurations, and repositories. The implementation of the repository pattern provides a clean abstraction over data access operations while allowing for entity-specific optimizations. The integration with domain interfaces through contract-based design enables dependency inversion and testability. The various performance optimizations and database-specific configurations ensure that the application can handle its data access requirements efficiently and reliably.