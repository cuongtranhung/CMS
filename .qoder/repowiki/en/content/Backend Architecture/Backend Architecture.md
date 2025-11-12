# Backend Architecture

<cite>
**Referenced Files in This Document**   
- [Program.cs](file://backend/CMS.API/Program.cs)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs)
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs)
- [IRepository.cs](file://backend/CMS.Core/Interfaces/IRepository.cs)
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)
- [CMS.Application.csproj](file://backend/CMS.Application/CMS.Application.csproj)
- [CMS.Infrastructure.csproj](file://backend/CMS.Infrastructure/CMS.Infrastructure.csproj)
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
This document provides comprehensive architectural documentation for the backend component of the Court Management System (CMS). The system implements Clean Architecture principles with four distinct layers: API, Application, Core, and Infrastructure. This separation ensures clear boundaries between concerns, promotes testability, and enhances maintainability and extensibility. The architecture follows dependency inversion principles where higher-level modules define interfaces that lower-level modules implement, ensuring loose coupling and high cohesion.

## Project Structure

The backend follows a layered architecture with clear separation of concerns:

```mermaid
graph TB
subgraph "API Layer"
A[Controllers]
B[DTOs]
C[Program.cs]
end
subgraph "Application Layer"
D[Services]
E[DTOs]
end
subgraph "Core Layer"
F[Entities]
G[Interfaces]
H[Enums]
end
subgraph "Infrastructure Layer"
I[Data]
J[Repositories]
end
A --> D
D --> F
D --> G
I --> G
J --> G
G -.-> F
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L108)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L1-L93)
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L1-L13)

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L108)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L1-L93)

## Core Components

The backend architecture is organized into four primary layers that enforce separation of concerns and promote clean design principles. The API layer handles HTTP requests and responses, the Application layer contains business logic and service implementations, the Core layer defines domain entities and interfaces, and the Infrastructure layer manages data persistence and external integrations. This structure enables independent development, testing, and deployment of components while maintaining clear dependency flow from outer layers to inner layers through interface abstraction.

**Section sources**
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj#L1-L32)
- [CMS.Application.csproj](file://backend/CMS.Application/CMS.Application.csproj#L1-L20)
- [CMS.Infrastructure.csproj](file://backend/CMS.Infrastructure/CMS.Infrastructure.csproj#L1-L23)

## Architecture Overview

The system implements Clean Architecture with strict dependency rules where source code dependencies always point inward toward the Core layer. The Core layer contains business entities and abstract interfaces that define contracts for data access. The Infrastructure layer implements these interfaces for database operations using Entity Framework Core with PostgreSQL. The Application layer contains service classes that orchestrate business logic using domain entities and repository interfaces. The API layer handles HTTP concerns, request validation, and response formatting while depending only on Application layer services and Core layer DTOs.

```mermaid
graph TD
A[API Layer] --> B[Application Layer]
B --> C[Core Layer]
D[Infrastructure Layer] --> C
C -.-> A
C -.-> B
C -.-> D
style A fill:#f9f,stroke:#333
style B fill:#ff9,stroke:#333
style C fill:#9ff,stroke:#333
style D fill:#9f9,stroke:#333
classDef layer fill:#eef,stroke:#666,stroke-width:2px;
class A,B,C,D layer
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L108)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L1-L93)
- [IRepository.cs](file://backend/CMS.Core/Interfaces/IRepository.cs#L5-L16)

## Detailed Component Analysis

### Layered Architecture Implementation

The four-layer architecture enforces separation of concerns through project dependencies and interface contracts. Each layer has a specific responsibility and communicates with adjacent layers through well-defined interfaces.

#### API Layer (CMS.API)
The API layer serves as the entry point for all HTTP requests and implements RESTful endpoints for various system functions including bookings, memberships, payments, and analytics. It uses ASP.NET Core controllers to handle routing, request validation, and response formatting. The layer depends on Application layer services for business logic execution and Core layer DTOs for data transfer.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L108)
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj#L1-L32)

#### Application Layer (CMS.Application)
The Application layer contains business logic and service implementations that orchestrate operations across domain entities. Services in this layer use repository interfaces defined in the Core layer to access data while remaining unaware of the specific persistence mechanism. The layer also handles data transformation between entities and DTOs using AutoMapper.

```mermaid
classDiagram
class MembershipProratedService {
+CalculateUpgradeProration(Membership, MembershipPlan, MembershipPlan) ProratedCalculationDto
+CalculateDowngradeProration(Membership, MembershipPlan, MembershipPlan) ProratedCalculationDto
+CalculateRenewalAmount(MembershipPlan, bool) decimal
}
class ProratedCalculationDto {
+decimal CurrentPlanPrice
+decimal NewPlanPrice
+int DaysRemaining
+int TotalDays
+decimal UnusedAmount
+decimal AmountDue
+decimal CreditAmount
+bool IsUpgrade
+string Description
}
MembershipProratedService --> ProratedCalculationDto : "returns"
```

**Diagram sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L8-L164)

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L8-L164)
- [CMS.Application.csproj](file://backend/CMS.Application/CMS.Application.csproj#L1-L20)

#### Core Layer (CMS.Core)
The Core layer defines the business domain with entities, interfaces, and enums that represent the fundamental concepts of the system. Domain entities inherit from BaseEntity which provides common properties like Id, timestamps, and soft delete flags. Repository interfaces extend IRepository{T} which defines standard CRUD operations with async patterns.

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
+string Name
+string Address
+string Status
+string Phone
+string Email
+string Website
+string Description
+string LogoUrl
+string CoverImageUrl
+decimal Latitude
+decimal Longitude
+TimeOnly OpeningTime
+TimeOnly ClosingTime
}
class Booking {
+Guid CourtId
+Guid UserId
+DateOnly BookingDate
+TimeOnly StartTime
+TimeOnly EndTime
+decimal Price
+string Status
+string PaymentStatus
+string Source
+string Notes
+int Participants
+bool IsRecurring
+Guid? ParentBookingId
}
BaseEntity <|-- Venue
BaseEntity <|-- Booking
BaseEntity <|-- Membership
BaseEntity <|-- Payment
BaseEntity <|-- Court
```

**Diagram sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L3-L12)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L1-L10)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs#L1-L10)

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L1-L13)
- [IRepository.cs](file://backend/CMS.Core/Interfaces/IRepository.cs#L5-L16)

#### Infrastructure Layer (CMS.Infrastructure)
The Infrastructure layer implements data persistence using Entity Framework Core with PostgreSQL. The ApplicationDbContext class configures database connections, entity mappings, and global query filters for soft delete functionality. Repository classes implement Core layer interfaces using EF Core DbContext operations while applying naming conventions for PostgreSQL compatibility.

```mermaid
classDiagram
class ApplicationDbContext {
+DbSet<Venue> Venues
+DbSet<Court> Courts
+DbSet<User> Users
+DbSet<Booking> Bookings
+DbSet<Payment> Payments
+OnModelCreating(ModelBuilder)
+SaveChanges()
+SaveChangesAsync()
-UpdateTimestamps()
}
class Repository~T~ {
+Task<T?> GetByIdAsync(Guid id)
+Task<IEnumerable<T>> GetAllAsync()
+Task<IEnumerable<T>> FindAsync(Expression~Func~T,bool~~ predicate)
+Task<T> AddAsync(T entity)
+Task UpdateAsync(T entity)
+Task DeleteAsync(Guid id)
}
class VenueRepository {
+Task<IEnumerable<Venue>> GetActiveVenuesAsync()
+Task<IEnumerable<Venue>> GetVenuesByCityAsync(string city)
+Task<IEnumerable<Venue>> SearchVenuesAsync(string query)
}
ApplicationDbContext --> Repository : "inherits DbContext"
Repository <|-- VenueRepository
Repository <|-- CourtRepository
Repository <|-- BookingRepository
```

**Diagram sources**
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L6-L91)
- [Repository.cs](file://backend/CMS.Infrastructure/Repositories/Repository.cs#L1-L10)

**Section sources**
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L1-L93)
- [Repository.cs](file://backend/CMS.Infrastructure/Repositories/Repository.cs#L1-L50)

### Dependency Injection and Configuration

The system uses ASP.NET Core's built-in dependency injection container configured in Program.cs to manage service lifetimes and resolve dependencies across layers. Services are registered with appropriate lifetimes (scoped, singleton, transient) based on their usage patterns and state requirements.

```mermaid
sequenceDiagram
participant Host as Host
participant Builder as WebApplicationBuilder
participant Container as DI Container
participant Service as Service
participant Repository as Repository
Host->>Builder : CreateBuilder(args)
Builder->>Container : Configure Services
Container->>Container : AddControllers()
Container->>Container : AddDbContext<ApplicationDbContext>()
Container->>Container : AddScoped<IVenueRepository, VenueRepository>()
Container->>Container : AddScoped<IMembershipService, MembershipService>()
Container->>Container : AddSignalR()
Container->>Container : AddCors()
Builder->>Builder : Build()
Builder->>Container : app.Run()
Container->>Service : Resolve Dependencies
Service->>Repository : Call Repository Methods
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L7-L74)

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L108)

## Dependency Analysis

The dependency flow follows Clean Architecture principles where outer layers depend on inner layers through abstraction rather than implementation. The API layer depends on Application layer services and Core layer interfaces. The Application layer depends on Core layer entities and interfaces. The Infrastructure layer depends on Core layer interfaces and implements them using EF Core. This creates a unidirectional dependency graph that prevents circular references and enables independent testing of components.

```mermaid
graph LR
A[CMS.API] --> B[CMS.Application]
A --> C[CMS.Core]
B --> C
D[CMS.Infrastructure] --> C
C -.-> A
C -.-> B
C -.-> D
style A fill:#fdd,stroke:#900
style B fill:#dfd,stroke:#090
style C fill:#ddf,stroke:#009
style D fill:#ffd,stroke:#990
```

**Diagram sources**
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj#L1-L32)
- [CMS.Application.csproj](file://backend/CMS.Application/CMS.Application.csproj#L1-L20)
- [CMS.Infrastructure.csproj](file://backend/CMS.Infrastructure/CMS.Infrastructure.csproj#L1-L23)

**Section sources**
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj#L1-L32)
- [CMS.Application.csproj](file://backend/CMS.Application/CMS.Application.csproj#L1-L20)
- [CMS.Infrastructure.csproj](file://backend/CMS.Infrastructure/CMS.Infrastructure.csproj#L1-L23)

## Performance Considerations

The architecture supports performance optimization through caching, asynchronous operations, and efficient data access patterns. The system is configured with memory caching support and has Redis caching available for distributed environments. All data access methods use async/await patterns to prevent blocking threads and improve scalability under load. Entity Framework Core is configured with global query filters for soft delete functionality and automatic timestamp management, reducing boilerplate code and potential errors.

The PostgreSQL database configuration includes connection pooling and optimized naming conventions (lowercase table names) for compatibility. The architecture allows for easy addition of read replicas and caching layers to handle increased load without modifying business logic.

## Troubleshooting Guide

Common issues in the system typically relate to configuration, database connectivity, or dependency resolution. The Program.cs file contains comprehensive logging configuration using Serilog with both console and file outputs, enabling detailed diagnostics. Health checks are implemented for the database connection, providing a reliable way to monitor system status.

Configuration values are centralized in appsettings.json with clear separation of connection strings, logging settings, and JWT authentication parameters. When troubleshooting issues, verify that connection strings are correct, ensure the PostgreSQL database is accessible, and check that all required services are properly registered in the dependency injection container.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L108)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L37)

## Conclusion

The CMS backend architecture successfully implements Clean Architecture principles with clear separation of concerns across four layers. The design promotes testability, maintainability, and extensibility by enforcing dependency inversion and interface segregation. The system is configured with robust logging, error handling, and health monitoring capabilities. The architecture supports future enhancements including distributed caching, message queuing, and microservices decomposition while maintaining a solid foundation for the current monolithic implementation.