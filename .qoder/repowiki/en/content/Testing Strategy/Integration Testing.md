# Integration Testing

<cite>
**Referenced Files in This Document**   
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs)
- [MembershipUpgradeConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipUpgradeConfiguration.cs)
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs)
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs)
- [PurchaseOrdersController.cs](file://backend/CMS.API/Controllers/PurchaseOrdersController.cs)
- [InvoiceDtos.cs](file://backend/CMS.Application/DTOs/InvoiceDtos.cs)
- [PurchaseOrderDtos.cs](file://backend/CMS.Application/DTOs/PurchaseOrderDtos.cs)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)
- [useAuth.ts](file://frontend/src/hooks/useAuth.ts)
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx)
- [RecurringBookingForm.tsx](file://frontend/src/pages/Bookings/RecurringBookingForm.tsx)
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)
- [MODULE2_BOOKING_VALIDATION_COMPLETE.md](file://backend/docs/MODULE2_BOOKING_VALIDATION_COMPLETE.md)
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md)
- [QUICK_REFERENCE.md](file://backend/QUICK_REFERENCE.md)
- [docker-compose.yml](file://docker-compose.yml)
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
This document provides comprehensive guidance on integration testing within the CMS application. It covers testing strategies for validating interactions between API controllers, application services, and repositories. The document explains how to use TestServer in ASP.NET Core for end-to-end HTTP request testing and how frontend service layers integrate with backend endpoints. Specific workflows such as booking creation, membership upgrades, and payment processing are analyzed in detail. The document also covers testing infrastructure including in-memory databases, authentication integration, API contract validation, and test optimization techniques.

## Project Structure

```mermaid
graph TB
subgraph "Backend"
API[CMS.API]
Application[CMS.Application]
Core[CMS.Core]
Infrastructure[CMS.Infrastructure]
Tests[CMS.Tests]
end
subgraph "Frontend"
Frontend[frontend/src]
end
subgraph "Database"
DB[(PostgreSQL)]
end
Tests --> API
API --> Application
Application --> Infrastructure
Infrastructure --> DB
Frontend --> API
Frontend --> DB
style API fill:#f9f,stroke:#333
style Tests fill:#f96,stroke:#333
```

**Diagram sources**
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj)
- [docker-compose.yml](file://docker-compose.yml)

**Section sources**
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj)
- [docker-compose.yml](file://docker-compose.yml)

## Core Components

The CMS application follows Clean Architecture principles with clear separation between layers. Integration tests validate the interactions between API controllers, application services, and repositories. The testing framework uses xUnit with WebApplicationFactory for end-to-end testing of HTTP endpoints. Key components include authentication flows, booking management, membership upgrades, and payment processing. The system supports both real and mocked backend endpoints for flexible testing scenarios.

**Section sources**
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj)
- [MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md)

## Architecture Overview

```mermaid
graph TD
Client[Frontend Client] --> |HTTP Requests| APIGateway
APIGateway --> AuthController
APIGateway --> PaymentsController
APIGateway --> MembershipsController
APIGateway --> BookingsController
AuthController --> AuthService
PaymentsController --> PaymentService
MembershipsController --> MembershipService
BookingsController --> BookingService
AuthService --> UserRepository
PaymentService --> PaymentRepository
MembershipService --> MembershipRepository
BookingService --> BookingRepository
UserRepository --> DB[(Database)]
PaymentRepository --> DB
MembershipRepository --> DB
BookingRepository --> DB
TestClient[Testing Client] --> |TestServer| APIGateway
TestClient --> InMemoryDB[In-Memory Database]
style TestClient fill:#f96,stroke:#333
style InMemoryDB fill:#ff9,stroke:#333
```

**Diagram sources**
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj)

## Detailed Component Analysis

### Authentication Integration Testing

Integration tests validate JWT token authentication and role-based access control across protected endpoints. The AuthController handles login and registration workflows, generating JWT tokens that are used in subsequent requests. Tests verify proper authentication flows, token validation, and authorization policies for different user roles.

```mermaid
sequenceDiagram
participant TestClient
participant AuthController
participant AuthService
participant UserRepository
TestClient->>AuthController : POST /api/v1/auth/login
AuthController->>AuthService : ValidateCredentials()
AuthService->>UserRepository : FindByEmail(email)
UserRepository-->>AuthService : User entity
AuthService->>AuthService : VerifyPassword()
AuthService-->>AuthController : Authentication result
AuthController->>AuthController : Generate JWT token
AuthController-->>TestClient : 200 OK + JWT token
Note over TestClient,UserRepository : Token includes role claims for RBAC
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)
- [useAuth.ts](file://frontend/src/hooks/useAuth.ts)

### Booking Creation Workflow Testing

The booking creation workflow involves multiple components working together to create and validate bookings. Integration tests verify the complete flow from API request to database persistence, including validation rules, business logic, and data consistency.

```mermaid
flowchart TD
Start([HTTP POST /api/bookings]) --> ValidateInput["Validate CreateBookingDto"]
ValidateInput --> InputValid{"Input Valid?"}
InputValid --> |No| Return400["Return 400 Bad Request"]
InputValid --> |Yes| CheckAvailability["Check Court Availability"]
CheckAvailability --> Available{"Court Available?"}
Available --> |No| Return409["Return 409 Conflict"]
Available --> |Yes| CalculatePricing["Calculate Booking Price"]
CalculatePricing --> CreateBooking["Create Booking Entity"]
CreateBooking --> SaveToDB["Save to Database"]
SaveToDB --> GenerateQR["Generate QR Code"]
GenerateQR --> Return201["Return 201 Created"]
style Start fill:#f9f,stroke:#333
style Return201 fill:#9f9,stroke:#333
```

**Diagram sources**
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)
- [MODULE2_BOOKING_VALIDATION_COMPLETE.md](file://backend/docs/MODULE2_BOOKING_VALIDATION_COMPLETE.md)

**Section sources**
- [BookingDtos.cs](file://backend/CMS.Application/DTOs/BookingDtos.cs)
- [MODULE2_BOOKING_VALIDATION_COMPLETE.md](file://backend/docs/MODULE2_BOOKING_VALIDATION_COMPLETE.md)
- [RecurringBookingForm.tsx](file://frontend/src/pages/Bookings/RecurringBookingForm.tsx)

### Membership Upgrade Testing

Membership upgrades involve complex business logic including prorated calculations, payment processing, and status transitions. Integration tests validate the complete upgrade workflow, ensuring data consistency across related entities.

```mermaid
classDiagram
class MembershipUpgrade {
+Guid Id
+Guid MembershipId
+Guid OldPlanId
+Guid NewPlanId
+UpgradeType Type
+DateTime EffectiveDate
+decimal OldPlanPrice
+decimal NewPlanPrice
+int DaysRemaining
+decimal ProratedAmount
+decimal AmountDue
+decimal CreditAmount
+bool IsPaid
+Guid? PaymentId
+string? Notes
+DateTime CreatedAt
}
class Membership {
+Guid Id
+Guid PlanId
+DateTime StartDate
+DateTime EndDate
+MembershipStatus Status
}
class MembershipPlan {
+Guid Id
+string Name
+decimal Price
+int DurationDays
}
class Payment {
+Guid Id
+decimal Amount
+PaymentMethod Method
+PaymentStatus Status
}
MembershipUpgrade --> Membership : "upgrades"
MembershipUpgrade --> MembershipPlan : "old plan"
MembershipUpgrade --> MembershipPlan : "new plan"
MembershipUpgrade --> Payment : "payment"
Membership --> MembershipPlan : "current plan"
```

**Diagram sources**
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs)
- [MembershipUpgradeConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipUpgradeConfiguration.cs)
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs)

**Section sources**
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs)
- [MembershipUpgradeConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipUpgradeConfiguration.cs)
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs)

### Payment Processing Testing

Payment processing integration tests validate the complete workflow from payment initiation to transaction recording. Tests cover multiple payment methods, status transitions, and integration with external payment gateways.

```mermaid
sequenceDiagram
participant Frontend
participant PaymentsController
participant PaymentService
participant PaymentGateway
participant Database
Frontend->>PaymentsController : POST /api/payments
PaymentsController->>PaymentService : ProcessPayment(dto)
PaymentService->>PaymentService : ValidatePaymentRules()
PaymentService->>Database : BeginTransaction()
PaymentService->>PaymentService : CalculateFees()
PaymentService->>PaymentGateway : ProcessExternalPayment()
PaymentGateway-->>PaymentService : TransactionResult
PaymentService->>Database : SavePaymentRecord()
Database-->>PaymentService : Confirmation
PaymentService-->>PaymentsController : PaymentResult
PaymentsController-->>Frontend : 201 Created + Receipt
Note over PaymentService,Database : Transaction rollback on failure
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs)
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx)

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs)
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx)
- [InvoiceDtos.cs](file://backend/CMS.Application/DTOs/InvoiceDtos.cs)
- [PurchaseOrderDtos.cs](file://backend/CMS.Application/DTOs/PurchaseOrderDtos.cs)

## Dependency Analysis

```mermaid
graph TD
Tests[CMS.Tests] --> API[CMS.API]
Tests --> Application[CMS.Application]
Tests --> Infrastructure[CMS.Infrastructure]
API --> Application
Application --> Infrastructure
Infrastructure --> EF[EntityFramework]
Infrastructure --> DB[(Database)]
Frontend --> API
Frontend --> DB
style Tests fill:#f96,stroke:#333
style API fill:#f9f,stroke:#333
subgraph "Testing Isolation"
InMemoryDB[(In-Memory DB)]
TestContainer[(Test Containers)]
end
Tests --> InMemoryDB
Tests --> TestContainer
```

**Diagram sources**
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj)
- [docker-compose.yml](file://docker-compose.yml)

**Section sources**
- [CMS.Tests.csproj](file://backend/CMS.Tests/CMS.Tests.csproj)
- [docker-compose.yml](file://docker-compose.yml)

## Performance Considerations

Integration tests should be optimized for performance while maintaining reliability. Strategies include using in-memory databases for faster execution, parallel test execution, and proper test data management. The xUnit framework supports parallel test execution out of the box, which significantly reduces overall test suite execution time. Test data should be carefully managed to avoid dependencies between tests and ensure consistent test results.

## Troubleshooting Guide

Common issues in integration testing include test data conflicts, authentication token expiration, and database connection problems. Ensure that each test uses isolated data and that transactions are properly rolled back after each test. For authentication-related tests, verify that JWT tokens are properly generated and included in request headers. When using TestServer, ensure that the application is properly configured for testing environments.

**Section sources**
- [QUICK_REFERENCE.md](file://backend/QUICK_REFERENCE.md)
- [test-backend.sh](file://test-backend.sh)

## Conclusion

Integration testing in the CMS application ensures that all components work together as expected. By using TestServer with in-memory databases or test containers, the system provides reliable and fast testing capabilities. The architecture supports comprehensive testing of complex workflows including booking management, membership upgrades, and payment processing. With proper authentication integration and API contract validation, the test suite provides confidence in the system's reliability and correctness.