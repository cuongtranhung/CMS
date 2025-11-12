# API Layer

<cite>
**Referenced Files in This Document**   
- [Program.cs](file://backend/CMS.API/Program.cs)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [HealthController.cs](file://backend/CMS.API/Controllers/HealthController.cs)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs)
- [ReportsController.cs](file://backend/CMS.API/Controllers/ReportsController.cs)
- [ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)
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
The API layer of the CMS backend serves as the primary interface between the frontend application and the underlying business logic. This documentation provides a comprehensive overview of the API architecture, focusing on controller design, routing conventions, middleware pipeline, and integration with external tools like Swagger/OpenAPI. The system follows clean architecture principles with a clear separation between presentation, application, domain, and infrastructure layers.

## Project Structure
The API layer is organized within the CMS.API project, following a feature-based structure with controllers grouped by functional domains. The project contains 39 controllers handling various aspects of court management, bookings, payments, memberships, and analytics. The structure promotes maintainability and scalability by isolating concerns and following RESTful design patterns.

```mermaid
graph TB
subgraph "API Layer"
Controllers[Controllers]
DTOs[DTOs]
Program[Program.cs]
AppSettings[appsettings.json]
end
Controllers --> Program
DTOs --> Controllers
AppSettings --> Program
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)

## Core Components
The API layer consists of several core components that work together to handle HTTP requests and responses. Controllers serve as the entry points for API endpoints, while the middleware pipeline handles cross-cutting concerns such as authentication, logging, and error handling. The integration with Swagger/OpenAPI provides comprehensive API documentation, and the use of DTOs ensures proper data transfer between layers.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs)

## Architecture Overview
The API architecture follows a layered approach with clear boundaries between components. The middleware pipeline is configured in Program.cs to handle requests in a specific order: HTTPS redirection, CORS, authentication, and then routing to controllers. This ensures that security and cross-cutting concerns are addressed before request processing begins.

```mermaid
graph TD
Client[Client Application] --> |HTTP Request| Middleware[Middleware Pipeline]
Middleware --> |CORS| Cors[CORS Policy]
Middleware --> |Authentication| Auth[Authentication]
Middleware --> |Logging| Serilog[Serilog Request Logging]
Middleware --> |Health Checks| Health[Health Checks]
Middleware --> |Routing| Controllers[Controllers]
Controllers --> |Response| Client
Controllers --> |Delegates to| Services[Application Services]
Services --> |Maps DTOs| Domain[Domain Models]
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)

## Detailed Component Analysis

### Controller Design and Routing
Controllers in the CMS API follow consistent design patterns for handling HTTP requests. They use attribute routing to define endpoint URLs, with route templates that follow RESTful conventions. The controllers are responsible for receiving requests, validating input, delegating to application services, and formatting responses.

```mermaid
classDiagram
class ControllerBase {
+IActionResult Ok(object data)
+IActionResult BadRequest(object error)
+IActionResult NotFound()
+IActionResult Unauthorized()
}
class AuthController {
+[HttpPost("login")]
+[HttpPost("register")]
+[HttpGet("me")]
+Login(LoginRequest request) IActionResult
+Register(RegisterRequest request) IActionResult
+GetCurrentUser() IActionResult
}
class HealthController {
+[HttpGet]
+Get() IActionResult
}
class StockController {
+[ApiController]
+[Route("api/[controller]")]
+_logger ILogger
}
ControllerBase <|-- AuthController
ControllerBase <|-- HealthController
ControllerBase <|-- StockController
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [HealthController.cs](file://backend/CMS.API/Controllers/HealthController.cs)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [HealthController.cs](file://backend/CMS.API/Controllers/HealthController.cs)

### Model Binding and Validation
The API layer uses ASP.NET Core's model binding and validation features to ensure data integrity. Request models are decorated with validation attributes that are automatically enforced during the model binding process. This approach reduces boilerplate code and ensures consistent validation across all endpoints.

```mermaid
flowchart TD
Request[HTTP Request] --> Binding[Model Binding]
Binding --> Validation[Validation Attributes]
Validation --> |Valid| Controller[Controller Action]
Validation --> |Invalid| Error[BadRequest Response]
Controller --> Service[Application Service]
Service --> Repository[Repository]
Repository --> Database[(Database)]
Database --> Service
Service --> Response[Response Formatting]
Response --> Client[HTTP Response]
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)

### Response Formatting and DTO Mapping
The API uses a consistent response format across all endpoints, leveraging the ApiResponse<T> class from the application layer. This wrapper pattern provides a standardized way to return data, success status, messages, and errors. Controllers are responsible for mapping between domain models and DTOs, ensuring that only the necessary data is exposed through the API.

```mermaid
classDiagram
class ApiResponse~T~ {
+bool Success
+string? Message
+T? Data
+string[]? Errors
+static SuccessResponse(T data, string? message)
+static ErrorResponse(string message, string[]? errors)
}
class VenueDto {
+Guid Id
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
+DateTime CreatedAt
+DateTime UpdatedAt
}
class CreateVenueDto {
+Guid TenantId
+string Name
+string Phone
+string Email
+string AddressLine1
+string District
+string City
}
class UpdateVenueDto {
+string Name
+string Phone
+string Email
+string AddressLine1
+string District
+string City
+string Status
+bool IsPubliclyListed
}
```

**Diagram sources**
- [ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)

**Section sources**
- [ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)

### Swagger/OpenAPI Integration
The API is fully documented using Swagger/OpenAPI, with comprehensive endpoint descriptions, request/response schemas, and examples. The integration is configured in Program.cs using Swashbuckle.AspNetCore, with custom settings for API title, version, and description. The EnableAnnotations() method allows for additional metadata to be included in the generated documentation.

```mermaid
sequenceDiagram
participant Developer as "Developer"
participant Swagger as "Swagger UI"
participant API as "CMS API"
Developer->>Swagger : Access /swagger
Swagger->>API : Request OpenAPI spec
API-->>Swagger : Return JSON spec
Swagger->>Developer : Render interactive documentation
Developer->>API : Test endpoint via UI
API-->>Developer : Return response
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs)

### Middleware Pipeline
The middleware pipeline is configured in Program.cs to handle cross-cutting concerns in a specific order. This ensures that requests are processed consistently and that security, logging, and other concerns are addressed before reaching the controllers. The pipeline includes CORS, authentication, error handling, and health checks.

```mermaid
flowchart TD
A[HTTP Request] --> B[UseHttpsRedirection]
B --> C[UseCors]
C --> D[UseAuthentication]
D --> E[UseAuthorization]
E --> F[MapControllers]
F --> G[Controller Action]
G --> H[HTTP Response]
style A fill:#f9f,stroke:#333
style H fill:#f9f,stroke:#333
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs)

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs)

## Dependency Analysis
The API layer has well-defined dependencies on other components of the system. It references the CMS.Application project for DTOs and service interfaces, and the CMS.Infrastructure project for data access. These dependencies are registered in the service container using dependency injection, ensuring loose coupling and testability.

```mermaid
graph LR
API[CMS.API] --> Application[CMS.Application]
API --> Infrastructure[CMS.Infrastructure]
Application --> Core[CMS.Core]
Infrastructure --> Core
Core --> PostgreSQL[(PostgreSQL)]
style API fill:#ff9999,stroke:#333
style Application fill:#99ff99,stroke:#333
style Infrastructure fill:#99ff99,stroke:#333
style Core fill:#99ffff,stroke:#333
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs)

## Performance Considerations
The API layer includes several performance optimizations, including request logging with Serilog, health checks for monitoring, and planned Redis caching for high-traffic endpoints. The use of memory caching and the potential for Redis integration helps reduce database load and improve response times for frequently accessed data.

## Troubleshooting Guide
When troubleshooting issues with the API layer, start by checking the health endpoint at /health to verify that the service is running. Review the Serilog logs in the logs/cms-.txt file for detailed request information and error messages. For authentication issues, verify the JWT configuration in appsettings.json and ensure that the secret key meets the minimum length requirement.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)

## Conclusion
The API layer of the CMS backend provides a robust, well-documented interface for interacting with the court management system. By following clean architecture principles and RESTful design patterns, it ensures maintainability and scalability. The integration with Swagger/OpenAPI provides comprehensive documentation, while the middleware pipeline handles cross-cutting concerns effectively. The use of DTOs and the ApiResponse wrapper pattern ensures consistent data transfer and error handling across all endpoints.