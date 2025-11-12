# Application Layer

<cite>
**Referenced Files in This Document**   
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs)
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Components](#core-components)
3. [Architecture Overview](#architecture-overview)
4. [Detailed Component Analysis](#detailed-component-analysis)
5. [Dependency Analysis](#dependency-analysis)
6. [Performance Considerations](#performance-considerations)
7. [Troubleshooting Guide](#troubleshooting-guide)
8. [Conclusion](#conclusion)

## Introduction
The Application layer in the CMS backend serves as the central orchestrator of business logic, acting as an intermediary between the API layer and the Domain layer. This layer encapsulates use-case-specific operations, manages data transformation through Data Transfer Objects (DTOs), and ensures business rules are consistently enforced. It provides a clean abstraction for controllers to interact with domain entities without exposing persistence details. The layer supports testability through dependency injection and interface-based design, enabling loose coupling between components. Key responsibilities include transaction coordination, business validation, and service composition for complex operations such as membership upgrades, downgrades, and prorated calculations.

## Core Components

The Application layer consists of services, DTOs, and mapping logic that facilitate business operations. The `MembershipProratedService` handles financial calculations for membership changes, while various DTOs define the contract between the API and application layers. Services interact with repositories through interfaces defined in the Core layer, maintaining separation of concerns. The layer uses manual mapping between entities and DTOs within controller methods, ensuring full control over data exposure and transformation. Business validation is performed within both controllers and services, with comprehensive error handling and logging implemented throughout.

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L166)
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs#L1-L246)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L1-L762)

## Architecture Overview

The Application layer follows a service-oriented architecture within the broader clean architecture pattern. It sits between the API layer (controllers) and the Domain/Infrastructure layers, providing a facade for business operations. Services in this layer consume domain entities and repositories while exposing methods that encapsulate specific business capabilities. The layer is designed to be stateless and transactional, with each service method representing a complete business operation. Dependency injection is used extensively to provide repository implementations, enabling testability and flexibility.

```mermaid
graph TB
A[API Layer] --> B[Application Layer]
B --> C[Domain Layer]
B --> D[Infrastructure Layer]
C --> D
subgraph "Application Layer"
B1[MembershipProratedService]
B2[Other Services]
end
subgraph "API Layer"
A1[MembershipsController]
end
subgraph "Domain Layer"
C1[Membership Entity]
C2[MembershipPlan Entity]
end
subgraph "Infrastructure Layer"
D1[Membership Repository]
end
A1 --> B1
B1 --> C1
B1 --> C2
A1 --> D1
```

**Diagram sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L166)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L1-L762)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L1-L55)

## Detailed Component Analysis

### MembershipProratedService Analysis
The `MembershipProratedService` is responsible for calculating prorated amounts when users upgrade or downgrade their membership plans. It handles three main operations: upgrade proration, downgrade proration, and renewal calculations. The service takes domain entities as input and returns DTOs containing calculation results with detailed descriptions.

#### Service Methods and Business Rules
```mermaid
classDiagram
class MembershipProratedService {
+CalculateUpgradeProration(Membership, MembershipPlan, MembershipPlan) ProratedCalculationDto
+CalculateDowngradeProration(Membership, MembershipPlan, MembershipPlan) ProratedCalculationDto
+CalculateRenewalAmount(MembershipPlan, bool) decimal
-GenerateUpgradeDescription(MembershipPlan, MembershipPlan, int, decimal, decimal) string
-GenerateDowngradeDescription(MembershipPlan, MembershipPlan, int, decimal, decimal) string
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
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L166)
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs#L132-L143)

#### Business Logic Flow for Membership Upgrade
```mermaid
sequenceDiagram
participant Controller as MembershipsController
participant Service as MembershipProratedService
participant Repository as IMembershipRepository
Controller->>Repository : GetMembershipWithDetailsAsync(id)
Repository-->>Controller : Membership entity
Controller->>Repository : GetByIdAsync(newPlanId)
Repository-->>Controller : MembershipPlan entity
Controller->>Service : CalculateUpgradeProration()
Service-->>Controller : ProratedCalculationDto
Controller->>Repository : UpdateAsync(membership)
Repository-->>Controller : Updated membership
Controller-->>Client : Success response with DTO
```

**Diagram sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L13-L63)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L339-L397)

#### Data Flow and Transformation
```mermaid
flowchart TD
A[Controller Request] --> B{Validate Input}
B --> C[Fetch Current Membership]
C --> D[Fetch New Plan Details]
D --> E[Call ProratedService]
E --> F[Calculate Proration]
F --> G{Apply Proration?}
G --> |Yes| H[Update Membership]
G --> |No| I[Return Calculation Only]
H --> J[Save Changes]
J --> K[Return Updated DTO]
I --> L[Return Calculation DTO]
K --> M[Client Response]
L --> M
```

**Diagram sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L166)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L339-L397)

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L166)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L339-L397)

### Data Transfer Objects (DTOs) and Mapping Strategy
The Application layer uses a comprehensive set of DTOs to transfer data between layers while maintaining security and performance. DTOs are specifically designed for their use cases, exposing only necessary data and including calculated properties.

#### DTO Structure and Relationships
```mermaid
erDiagram
MEMBERSHIP_DTO {
guid Id PK
guid UserId FK
string UserName
string UserEmail
guid MembershipPlanId FK
string PlanName
enum PlanType
enum PlanTier
datetime StartDate
datetime EndDate
enum Status
string StatusName
int LoyaltyPoints
decimal TotalSpent
bool AutoRenew
int TotalFreezeDaysUsed
int RemainingFreezeDays
datetime? FreezeStartDate
datetime? FreezeEndDate
string? FreezeReason
int GuestPassesUsed
int RemainingGuestPasses
int BookingsMade
decimal TotalSavings
int DaysRemaining
bool IsExpiringSoon
datetime CreatedAt
}
PRORATED_CALCULATION_DTO {
decimal CurrentPlanPrice
decimal NewPlanPrice
int DaysRemaining
int TotalDays
decimal UnusedAmount
decimal AmountDue
decimal CreditAmount
bool IsUpgrade
string Description
}
UPGRADE_MEMBERSHIP_DTO {
guid NewPlanId
bool ApplyProration
}
DOWNGRADE_MEMBERSHIP_DTO {
guid NewPlanId
bool ApplyProration
}
MEMBERSHIP_DTO ||--o{ PRORATED_CALCULATION_DTO : "contains"
MEMBERSHIP_DTO }|--|| UPGRADE_MEMBERSHIP_DTO : "receives"
MEMBERSHIP_DTO }|--|| DOWNGRADE_MEMBERSHIP_DTO : "receives"
```

**Diagram sources**
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs#L5-L246)

**Section sources**
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs#L5-L246)

## Dependency Analysis

The Application layer depends on interfaces defined in the Core layer, particularly repository interfaces that abstract data access. The `MembershipProratedService` has no direct dependencies on infrastructure components, making it easily testable. Controllers in the API layer depend on application services, creating a clear flow of dependencies from outer to inner layers. The use of constructor injection ensures that all dependencies are explicitly declared and can be substituted with mocks during testing.

```mermaid
graph TD
A[MembershipsController] --> B[MembershipProratedService]
A --> C[IMembershipRepository]
A --> D[IMembershipPlanRepository]
B --> E[Membership Entity]
B --> F[MembershipPlan Entity]
C --> G[Entity Framework]
D --> G
style A fill:#f9f,stroke:#333
style B fill:#ff9,stroke:#333
style C fill:#9ff,stroke:#333
style D fill:#9ff,stroke:#333
```

**Diagram sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L15-L30)
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L166)

**Section sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L15-L30)
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L166)

## Performance Considerations
The Application layer is designed with performance in mind, minimizing data transfer and processing overhead. DTOs are optimized to include only necessary fields, reducing payload size. The proration calculations are lightweight and do not involve database operations within the service itself. Business logic is separated from data access, allowing for efficient caching strategies at the repository level. The stateless nature of services enables horizontal scaling. For complex operations like membership upgrades, the service performs calculations in memory without additional database round-trips, contributing to fast response times.

## Troubleshooting Guide
Common issues in the Application layer typically involve incorrect proration calculations, validation errors, or mapping issues between entities and DTOs. When troubleshooting membership operations, verify that the current membership and plan entities are properly loaded with all required navigation properties. Check that date calculations account for UTC time zones consistently. For proration issues, validate that the daily rate calculations correctly handle fractional amounts and rounding. Ensure that business rules (such as preventing downgrades to higher-priced plans) are properly enforced in the controller before service invocation. Logging is implemented comprehensively to track service entry points, calculations, and outcomes.

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L166)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L1-L762)

## Conclusion
The Application layer in the CMS backend effectively encapsulates business logic, providing a robust and maintainable foundation for membership operations. Through the `MembershipProratedService`, it delivers accurate financial calculations for membership changes while maintaining separation of concerns. The comprehensive DTO system ensures secure and efficient data transfer between layers, with manual mapping providing full control over data exposure. The layer's design supports testability, scalability, and maintainability, adhering to clean architecture principles. By orchestrating operations between the API and domain layers, it serves as the central nervous system for membership-related business capabilities in the CMS platform.