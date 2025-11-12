# Authentication and Authorization

<cite>
**Referenced Files in This Document**   
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
- [UserEnums.cs](file://backend/CMS.Core/Enums/UserEnums.cs)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)
- [RoleConfig.tsx](file://frontend/src/pages/Staff/RoleConfig.tsx)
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
This document provides comprehensive documentation for the authentication and authorization system in the CMS backend. It details the JWT-based authentication flow, user and staff entity roles, permissions, claim structures, and integration with ASP.NET Core's authorization framework. The system implements role-based access control (RBAC) with multi-tenant support, secure password hashing, and token management mechanisms.

## Project Structure
The authentication and authorization system is primarily implemented in the backend CMS.API project with supporting components in CMS.Core and CMS.Infrastructure. The frontend implementation in the React application handles token storage and user session management.

```mermaid
graph TB
subgraph "Backend"
AuthController[AuthController.cs]
UserEntity[User.cs]
UserEnums[UserEnums.cs]
ApplicationDbContext[ApplicationDbContext.cs]
AppSettings[appsettings.json]
end
subgraph "Frontend"
AuthContext[AuthContext.tsx]
RoleConfig[RoleConfig.tsx]
end
AuthController --> UserEntity
AuthController --> UserEnums
AuthController --> ApplicationDbContext
AuthController --> AppSettings
AuthContext --> AuthController
RoleConfig --> AuthContext
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
- [UserEnums.cs](file://backend/CMS.Core/Enums/UserEnums.cs)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)
- [RoleConfig.tsx](file://frontend/src/pages/Staff/RoleConfig.tsx)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [User.cs](file://backend/CMS.Core/Entities/User.cs)

## Core Components
The authentication system consists of several core components that work together to provide secure user authentication and authorization. The AuthController handles login, registration, and current user retrieval, while the User entity represents the user data model with associated roles and permissions.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L15-L204)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L8-L27)

## Architecture Overview
The authentication architecture follows a JWT-based approach where tokens are issued upon successful login and validated for subsequent requests. The system integrates with ASP.NET Core's authorization framework to enforce role-based access control across controllers.

```mermaid
sequenceDiagram
participant Client as "Frontend Client"
participant AuthController as "AuthController"
participant DbContext as "ApplicationDbContext"
participant UserEntity as "User Entity"
Client->>AuthController : POST /api/v1/auth/login
AuthController->>DbContext : Query Users by Email
DbContext-->>AuthController : User Data
AuthController->>AuthController : Verify Password (BCrypt)
AuthController->>AuthController : Check User Status
AuthController->>AuthController : Generate JWT Token
AuthController-->>Client : Return Access Token and User Info
Client->>AuthController : GET /api/v1/auth/me
AuthController->>AuthController : Validate JWT Token
AuthController->>DbContext : Query User by ID
DbContext-->>AuthController : User Data
AuthController-->>Client : Return Current User Info
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L25-L75)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L14-L15)

## Detailed Component Analysis

### JWT Authentication Flow
The JWT authentication flow consists of three main endpoints: login, register, and current user retrieval. The system uses BCrypt for password hashing and validation, with JWT tokens issued upon successful authentication.

#### Authentication Sequence Diagram
```mermaid
sequenceDiagram
participant Client
participant AuthController
participant DbContext
Client->>AuthController : Login Request (Email, Password)
AuthController->>DbContext : Find User by Email
alt User Not Found
AuthController-->>Client : 401 Unauthorized
else User Found
AuthController->>AuthController : Verify Password with BCrypt
alt Password Invalid
AuthController-->>Client : 401 Unauthorized
else Password Valid
AuthController->>AuthController : Check User Status
alt User Inactive
AuthController-->>Client : 401 Unauthorized
else User Active
AuthController->>AuthController : Generate JWT Token
AuthController-->>Client : 200 OK (Token, User Info)
end
end
end
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L25-L75)

### User and Staff Entity Roles
The system implements a role-based access control system with defined user roles that determine permissions and access levels. The UserRole enum defines the available roles in the system.

#### User Roles and Permissions
```mermaid
classDiagram
class User {
+Guid TenantId
+string Email
+string Phone
+string PasswordHash
+string FirstName
+string LastName
+string Status
+string FullName
}
class UserRole {
+Customer = 1
+Receptionist = 2
+Coach = 3
+Manager = 4
+Admin = 5
}
User "1" -- "1" UserRole : has role
User --> BaseEntity : inherits
BaseEntity : +Guid Id
BaseEntity : +DateTime CreatedAt
BaseEntity : +DateTime UpdatedAt
BaseEntity : +Guid? CreatedBy
BaseEntity : +Guid? UpdatedBy
BaseEntity : +DateTime? DeletedAt
BaseEntity : +bool IsDeleted
```

**Diagram sources**
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L8-L27)
- [UserEnums.cs](file://backend/CMS.Core/Enums/UserEnums.cs#L3-L9)
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L2-L11)

**Section sources**
- [UserEnums.cs](file://backend/CMS.Core/Enums/UserEnums.cs#L3-L9)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L8-L27)

### JWT Configuration and Token Management
The JWT configuration is managed through appsettings.json, with settings for secret key, issuer, audience, and token expiration. The system generates tokens with specific claims and expiration times.

#### JWT Configuration Settings
| Setting | Value | Description |
|--------|-------|-------------|
| SecretKey | your-secret-key-min-32-characters-long | Secret key for signing tokens (minimum 32 characters) |
| Issuer | CMS.API | Token issuer identifier |
| Audience | CMS.Client | Token audience identifier |
| ExpirationMinutes | 60 | Token expiration time in minutes |

**Diagram sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L31-L36)

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L31-L36)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L162-L183)

### Authorization Policy Implementation
The system implements role-based access control using ASP.NET Core's authorization framework. The frontend RoleConfig component allows administrators to configure permissions for different roles across various modules.

#### Role-Based Access Control Matrix
```mermaid
flowchart TD
A[Admin Role] --> B[Full Access to All Modules]
C[Manager Role] --> D[Full Access Except Delete Operations]
E[Receptionist Role] --> F[Basic Booking and Customer Access]
G[Coach Role] --> H[Booking and Customer View Access]
I[Maintenance Role] --> J[Inventory and Court Maintenance Access]
B --> K[Booking, Court, Customer, Staff, Payment, Membership, Inventory, Report, Settings]
D --> L[Booking, Court, Customer, Payment, Membership, Inventory]
F --> M[Booking, Customer]
H --> N[Booking, Customer]
J --> O[Inventory, Court]
```

**Diagram sources**
- [RoleConfig.tsx](file://frontend/src/pages/Staff/RoleConfig.tsx#L75-L96)
- [UserEnums.cs](file://backend/CMS.Core/Enums/UserEnums.cs#L3-L9)

**Section sources**
- [RoleConfig.tsx](file://frontend/src/pages/Staff/RoleConfig.tsx#L75-L96)

## Dependency Analysis
The authentication system has dependencies between various components that work together to provide secure user management and access control.

```mermaid
graph TD
AuthController --> ApplicationDbContext
AuthController --> IConfiguration
AuthController --> User
ApplicationDbContext --> User
ApplicationDbContext --> BaseEntity
AuthContext --> AuthController
RoleConfig --> AuthContext
AuthController --> BCrypt
AuthController --> JwtSecurityToken
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L15-L23)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L5-L91)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L53)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L15-L23)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L5-L91)

## Performance Considerations
The authentication system is designed with performance in mind, using efficient database queries and caching mechanisms where appropriate. The JWT token validation is handled by ASP.NET Core's built-in middleware, providing fast and secure authentication for each request.

The system uses async/await patterns for all database operations to prevent blocking threads and maintain responsiveness under load. Password hashing with BCrypt is computationally expensive but necessary for security, with a work factor of 12 providing a good balance between security and performance.

## Troubleshooting Guide
Common issues with the authentication system include token expiration, invalid credentials, and permission errors. The following guidance can help diagnose and resolve these issues:

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L36-L38)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L43-L45)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L49-L52)

## Conclusion
The CMS authentication and authorization system provides a robust and secure foundation for user management and access control. By implementing JWT-based authentication with role-based access control, the system ensures that users can securely access the application while maintaining proper authorization levels. The integration with ASP.NET Core's authorization framework and the use of industry-standard security practices make this a reliable solution for managing user authentication and permissions in a multi-tenant environment.