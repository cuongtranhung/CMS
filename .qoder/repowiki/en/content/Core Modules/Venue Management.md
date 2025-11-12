# Venue Management

<cite>
**Referenced Files in This Document**   
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)
- [VenueRepository.cs](file://backend/CMS.Infrastructure/Repositories/VenueRepository.cs)
- [venueService.ts](file://frontend/src/services/venueService.ts)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)
- [StaffController.cs](file://backend/CMS.API/Controllers/StaffController.cs)
- [CourtForm.tsx](file://frontend/src/pages/Courts/CourtForm.tsx)
- [StaffForm.tsx](file://frontend/src/pages/Staff/StaffForm.tsx)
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
The Venue Management module is a central component of the CMS system, responsible for managing sports facility locations across multiple dimensions including creation, configuration, and operational settings. This module enables administrators to define and maintain venues as physical locations where sports activities occur, each with unique attributes such as operating hours, contact information, and facility features. It serves as the foundation for related modules such as Court Management, Booking, and Staff Scheduling by providing the structural context in which these operations take place.

The system supports multi-venue organizations, allowing for centralized control while maintaining individual venue customization. Key capabilities include CRUD operations for venues, enforcement of business rules like operating hours, management of facility amenities, and integration with court and staff modules to ensure data consistency across the platform.

## Project Structure
The Venue Management functionality is distributed across the backend and frontend layers of the application, following a clean architectural separation. On the backend, the core logic resides in the CMS.Core, CMS.Application, and CMS.Infrastructure projects, while the frontend implementation is located in the React-based frontend/src directory.

```mermaid
graph TB
subgraph "Backend"
A[VenuesController] --> B[VenueDtos]
B --> C[Venue Entity]
A --> D[VenueRepository]
D --> E[ApplicationDbContext]
end
subgraph "Frontend"
F[VenueService] --> G[VenueList]
F --> H[VenueForm]
I[CourtForm] --> F
J[StaffForm] --> F
end
A < --> F
```

**Diagram sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L1-L20)
- [venueService.ts](file://frontend/src/services/venueService.ts#L5-L15)

**Section sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L1-L100)
- [venueService.ts](file://frontend/src/services/venueService.ts#L1-L50)

## Core Components
The Venue Management module consists of several key components that work together to provide comprehensive venue administration capabilities. These include the Venue entity definition, API controllers for handling HTTP requests, data transfer objects (DTOs) for request/response payloads, repository classes for data access, and frontend services and components for user interaction.

The system enforces business rules such as operating hours validation and ensures data consistency when venues are modified or deleted. Integration points with the Court and Staff modules allow for seamless management of related entities within the context of a specific venue.

**Section sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L10-L150)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs#L5-L80)
- [VenueRepository.cs](file://backend/CMS.Infrastructure/Repositories/VenueRepository.cs#L10-L60)

## Architecture Overview
The Venue Management module follows a layered architecture pattern with clear separation of concerns between presentation, application logic, domain model, and data access layers. The backend implements a RESTful API exposed through the VenuesController, which processes incoming requests, validates input, orchestrates business logic, and returns appropriate responses.

```mermaid
graph LR
Client[Frontend Client] --> API[VenuesController]
API --> Service[Application Services]
Service --> Repository[VenueRepository]
Repository --> DB[(Database)]
DB --> Repository
Repository --> Service
Service --> API
API --> Client
API --> Validation[Business Rules Validation]
Repository --> Context[ApplicationDbContext]
```

**Diagram sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L1-L30)
- [VenueRepository.cs](file://backend/CMS.Infrastructure/Repositories/VenueRepository.cs#L5-L25)

## Detailed Component Analysis

### Venue Entity Analysis
The Venue entity represents a sports facility location within the system and contains properties that define its operational characteristics, contact information, and physical attributes. It serves as the parent entity for courts and can be associated with multiple staff members who work at the location.

```mermaid
classDiagram
class Venue {
+Guid Id
+string Name
+string Address
+string City
+string State
+string ZipCode
+string Country
+string Phone
+string Email
+TimeSpan OpeningTime
+TimeSpan ClosingTime
+bool IsActive
+DateTime CreatedAt
+DateTime UpdatedAt
+Court[] Courts
+Staff[] StaffMembers
+ValidateOperatingHours() bool
+GetOperatingDuration() TimeSpan
}
class Court {
+Guid Id
+string Name
+CourtType Type
+bool IsAvailable
+Guid VenueId
+Venue Venue
}
class Staff {
+Guid Id
+string FirstName
+string LastName
+string Email
+StaffRole Role
+Guid VenueId
+Venue Venue
}
Venue "1" -- "0..*" Court : contains
Venue "1" -- "0..*" Staff : employs
```

**Diagram sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L15-L120)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L10-L45)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L20-L55)

**Section sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L1-L150)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L1-L60)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L1-L70)

### API Endpoints Analysis
The VenuesController exposes a comprehensive set of RESTful endpoints for managing venue data, following standard HTTP methods and status codes. These endpoints support full CRUD operations, status updates, and facility feature management with proper validation and error handling.

```mermaid
sequenceDiagram
participant Frontend
participant Controller
participant Repository
participant Database
Frontend->>Controller : POST /api/venues
Controller->>Controller : ValidateRequest(venueDto)
Controller->>Repository : CreateAsync(venue)
Repository->>Database : INSERT INTO Venues
Database-->>Repository : Return ID
Repository-->>Controller : Created Venue
Controller-->>Frontend : 201 Created
Frontend->>Controller : GET /api/venues/{id}
Controller->>Repository : GetByIdAsync(id)
Repository->>Database : SELECT * FROM Venues
Database-->>Repository : Venue Data
Repository-->>Controller : Venue Entity
Controller-->>Frontend : 200 OK
Frontend->>Controller : PUT /api/venues/{id}
Controller->>Controller : ValidateOperatingHours()
Controller->>Repository : UpdateAsync(venue)
Repository->>Database : UPDATE Venues
Database-->>Repository : Rows Affected
Repository-->>Controller : Success
Controller-->>Frontend : 200 OK
```

**Diagram sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L25-L200)
- [VenueRepository.cs](file://backend/CMS.Infrastructure/Repositories/VenueRepository.cs#L30-L80)

**Section sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L1-L250)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs#L1-L100)

### Frontend Components Analysis
The frontend implementation provides user-friendly interfaces for viewing and managing venues through dedicated components that integrate with the backend API service. These components handle form validation, data loading, and user interactions while maintaining a consistent user experience.

```mermaid
flowchart TD
Start([Venue List Page]) --> LoadData["Load Venues via venueService.getVenues()"]
LoadData --> DisplayList["Display Venue Cards"]
DisplayList --> UserAction{"User Action?"}
UserAction --> |Add| ShowForm["Show VenueForm Modal"]
UserAction --> |Edit| FetchData["Fetch Venue Data"]
FetchData --> ShowForm
ShowForm --> Validate["Validate Form Input"]
Validate --> |Invalid| ShowErrors["Highlight Errors"]
Validate --> |Valid| Submit["Submit via venueService.create/update()"]
Submit --> CheckResponse{"Success?"}
CheckResponse --> |Yes| Refresh["Refresh List"]
CheckResponse --> |No| ShowAlert["Show Error Alert"]
Refresh --> End([Updated Venue List])
ShowAlert --> ShowForm
```

**Diagram sources**
- [venueService.ts](file://frontend/src/services/venueService.ts#L10-L40)
- [CourtForm.tsx](file://frontend/src/pages/Courts/CourtForm.tsx#L15-L50)
- [StaffForm.tsx](file://frontend/src/pages/Staff/StaffForm.tsx#L20-L60)

**Section sources**
- [venueService.ts](file://frontend/src/services/venueService.ts#L1-L100)
- [CourtForm.tsx](file://frontend/src/pages/Courts/CourtForm.tsx#L1-L80)
- [StaffForm.tsx](file://frontend/src/pages/Staff/StaffForm.tsx#L1-L90)

## Dependency Analysis
The Venue Management module has critical dependencies on several other modules within the system, forming a hierarchical relationship where venues serve as the organizational container for courts and staff members. This dependency structure ensures data integrity and contextual relevance across related entities.

```mermaid
graph TD
Venue --> Court
Venue --> Staff
Court --> Booking
Staff --> Shift
Venue --> Equipment
Venue --> Tournament
style Venue fill:#f9f,stroke:#333
style Court fill:#bbf,stroke:#333
style Staff fill:#bbf,stroke:#333
```

**Diagram sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L50-L90)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L30-L40)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L40-L50)

**Section sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L1-L150)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L1-L60)
- [Staff.cs](file://backend/CMS.Core/Entities/Staff.cs#L1-L70)

## Performance Considerations
The Venue Management module includes several performance optimizations to handle multi-venue queries efficiently, particularly when retrieving venue data along with related courts and staff members. The repository implementation uses eager loading patterns to minimize database round trips while providing options for selective property loading when full object graphs are not required.

For large datasets, the system implements pagination through the PagedResult DTO pattern, reducing memory consumption and improving response times. API endpoints support filtering and sorting parameters to allow clients to retrieve only the data they need. Caching strategies are employed at both the API and service levels to reduce database load for frequently accessed venue information.

**Section sources**
- [VenueRepository.cs](file://backend/CMS.Infrastructure/Repositories/VenueRepository.cs#L40-L100)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs#L15-L30)
- [venueService.ts](file://frontend/src/services/venueService.ts#L20-L35)

## Troubleshooting Guide
Common issues in the Venue Management module typically involve data consistency problems when venues are modified or deleted, particularly regarding related courts and staff members. The system prevents deletion of venues that still contain active courts through validation rules enforced in the VenuesController.

When adding a new venue, ensure all required fields are populated, especially operating hours which must follow a valid time format and have closing time after opening time. For performance issues with multi-venue queries, verify that appropriate indexes exist on the database and consider implementing client-side filtering if server-side pagination is not sufficient.

Data synchronization issues between venues and their courts can occur if direct database modifications bypass the application layer; always use the provided API endpoints to maintain referential integrity.

**Section sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L150-L250)
- [VenueRepository.cs](file://backend/CMS.Infrastructure/Repositories/VenueRepository.cs#L80-L120)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L100-L130)

## Conclusion
The Venue Management module provides a robust foundation for managing sports facility locations within the CMS system. By implementing a well-structured domain model, comprehensive API endpoints, and intuitive frontend components, it enables efficient administration of venues and their associated resources. The module's integration with Court and Staff modules ensures data consistency across the platform while supporting complex business rules such as operating hours enforcement. With proper attention to performance optimization and data integrity, this module serves as a critical component for multi-location sports facility management.