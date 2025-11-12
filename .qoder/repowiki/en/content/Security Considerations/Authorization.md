# Authorization

<cite>
**Referenced Files in This Document**   
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
- [000_create_core_schema.sql](file://migrations/000_create_core_schema.sql)
- [RoleConfig.tsx](file://frontend/src/pages/Staff/RoleConfig.tsx)
</cite>

## Table of Contents
1. [Current Role-Based Access Control Implementation](#current-role-based-access-control-implementation)
2. [JWT Token Claims and Identity Verification](#jwt-token-claims-and-identity-verification)
3. [User Claim Extraction and Principal Usage](#user-claim-extraction-and-principal-usage)
4. [Current Authorization Limitations](#current-authorization-limitations)
5. [Proposed Extensible Role and Permission Model](#proposed-extensible-role-and-permission-model)
6. [API Endpoint Authorization Enforcement](#api-endpoint-authorization-enforcement)
7. [Security Best Practices for Sensitive Endpoints](#security-best-practices-for-sensitive-endpoints)
8. [Testing Authorization Logic](#testing-authorization-logic)
9. [Migration Path to Policy-Based Authorization](#migration-path-to-policy-based-authorization)

## Current Role-Based Access Control Implementation

The current authorization system in the CMS application implements a basic role-based access control (RBAC) model with a hardcoded 'admin' role. This implementation is primarily located in the `AuthController.cs` file within the `CMS.API.Controllers` namespace. When a user successfully authenticates via the `/api/v1/auth/login` endpoint, the system generates a JWT token containing user claims, including a role claim. However, instead of retrieving the user's actual role from the database, the system currently hardcodes the role value as "admin" in the response DTO.

A TODO comment in the code explicitly acknowledges this limitation: `// TODO: Get from user_roles table`. This indicates that the development team is aware of the need to integrate with a proper user roles system. The database schema confirms the existence of a `user_roles` table designed to support multiple roles per user across different venues and tenants. This table includes a role column with a CHECK constraint that validates against specific role values including 'admin', 'manager', 'receptionist', 'coach', and 'maintenance', confirming the intended support for a multi-role system.

The current implementation returns the hardcoded role value in two endpoints: the login endpoint (`/api/v1/auth/login`) and the current user endpoint (`/api/v1/auth/me`). This approach severely limits the system's ability to enforce granular access control, as all authenticated users are treated as administrators regardless of their actual permissions.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L66-L67)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L150-L151)
- [000_create_core_schema.sql](file://migrations/000_create_core_schema.sql#L213-L214)

## JWT Token Claims and Identity Verification

The authorization system utilizes JWT (JSON Web Token) tokens for stateless authentication and identity verification. When a user logs in successfully, the `GenerateJwtToken` method creates a JWT token containing several claims that establish the user's identity and context within the system. These claims are then used throughout the application to verify user identity and make authorization decisions.

The implemented claims include:
- **NameIdentifier**: Contains the user's unique identifier (GUID) from the `Users` table, serving as the primary identifier for the authenticated user
- **Email**: Stores the user's email address, providing a human-readable identifier and supporting email-based lookups
- **Name**: Contains the user's full name (concatenation of first and last name), used for display purposes in the UI
- **tenant_id**: Includes the tenant identifier (GUID) to enable multi-tenancy support and ensure data isolation between different organizations

These claims are added to the JWT token during the authentication process in the `GenerateJwtToken` method. The token is signed using a symmetric security key configured in the application settings, ensuring its integrity and preventing tampering. The token has a 24-hour expiration period, after which the user must re-authenticate. The presence of the `tenant_id` claim is particularly important for the system's multi-tenancy architecture, as it enables tenant isolation at the authorization level, ensuring that users can only access data belonging to their organization.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L168-L172)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L175-L179)

## User Claim Extraction and Principal Usage

The system extracts user claims from the authenticated principal using the `User.FindFirst()` method, which is part of the ASP.NET Core authentication framework. This method is demonstrated in the `GetCurrentUser` endpoint of the `AuthController`, where the user's identifier is retrieved from the JWT token's claims to fetch the corresponding user record from the database.

The code `var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;` retrieves the value of the NameIdentifier claim from the authenticated user's principal. This approach leverages the built-in authentication middleware, which automatically validates the JWT token and populates the User principal with its claims upon successful authentication. The extracted user ID is then used to query the `Users` table, ensuring that the system operates on the correct user context.

This pattern of claim extraction is fundamental to the authorization flow, as it provides a secure way to identify the authenticated user without requiring them to send their credentials with each request. The method returns null if the claim is not found, which is properly handled in the code to return an unauthorized response, preventing unauthorized access when token validation fails or claims are missing.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L130-L131)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L137-L138)

## Current Authorization Limitations

The current authorization model has several significant limitations that impact the system's security and functionality. The primary limitation is the hardcoded 'admin' role assignment, which creates a flat permission structure where all authenticated users have identical privileges. This approach violates the principle of least privilege, as users are granted administrative rights regardless of their actual responsibilities.

The system lacks granular permission control, preventing the implementation of role-specific access patterns. For example, a receptionist should have different permissions than a court maintenance staff member, but the current system cannot differentiate between these roles. Additionally, the absence of proper role-based authorization on API endpoints means that sensitive operations are potentially accessible to all users.

Another limitation is the lack of integration between the authentication system and the existing `user_roles` database table. Despite the database schema being designed to support multiple roles and even custom permissions via a JSONB field, this capability is not utilized in the current implementation. This creates a disconnect between the data model and the application logic, leaving the system with unused authorization infrastructure.

The current implementation also does not support role-based UI rendering, as the frontend receives only the hardcoded 'admin' role value. This prevents the application from dynamically showing or hiding UI elements based on the user's actual permissions, potentially exposing functionality that the user should not access.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L66-L67)
- [000_create_core_schema.sql](file://migrations/000_create_core_schema.sql#L207-L222)

## Proposed Extensible Role and Permission Model

To address the current limitations, an extensible role and permission model should be implemented that leverages the existing `user_roles` database table. This model would support multiple roles such as staff, manager, and owner, each with granular permissions tailored to their responsibilities. The `user_roles` table already includes a `permissions` column of type JSONB, which can store fine-grained permission sets as JSON data, providing flexibility for future permission requirements.

The proposed model would involve creating a role configuration system, as evidenced by the `RoleConfig.tsx` component in the frontend. This component displays a comprehensive permission matrix that allows administrators to configure view, create, edit, and delete permissions for different modules (Booking, Court, Customer, Staff, Payment, Membership, Inventory, Report, Settings) for each role (Admin, Manager, Receptionist, Coach, Maintenance).

The backend should be updated to query the `user_roles` table during authentication to retrieve the user's actual roles and permissions. These permissions would then be included in the JWT token or stored in a claims principal for use during authorization checks. The system could implement a permission evaluation engine that checks whether a user's permission set includes the required permission for a specific operation.

This extensible model would support hierarchical roles and permission inheritance, allowing for complex organizational structures. For example, a manager role might inherit all permissions from a staff role while adding additional administrative capabilities. The JSONB permissions field also allows for custom permission schemes that can be tailored to specific business requirements without requiring database schema changes.

```mermaid
erDiagram
USER ||--o{ USER_ROLES : "has"
USER {
uuid id PK
string email
string phone
string password_hash
string first_name
string last_name
string status
uuid tenant_id FK
}
USER_ROLES }o--|| ROLES : "references"
USER_ROLES {
uuid id PK
uuid user_id FK
uuid tenant_id FK
uuid venue_id FK
string role
jsonb permissions
}
ROLES {
string role_name PK
string description
jsonb default_permissions
}
```

**Diagram sources**
- [000_create_core_schema.sql](file://migrations/000_create_core_schema.sql#L178-L222)
- [RoleConfig.tsx](file://frontend/src/pages/Staff/RoleConfig.tsx#L75-L161)

**Section sources**
- [000_create_core_schema.sql](file://migrations/000_create_core_schema.sql#L207-L222)
- [RoleConfig.tsx](file://frontend/src/pages/Staff/RoleConfig.tsx#L75-L161)

## API Endpoint Authorization Enforcement

To properly secure the API, authorization should be enforced on endpoints using attribute-based authorization. The ASP.NET Core framework supports the `[Authorize]` attribute, which can be extended to support role-based authorization through the `[Authorize(Roles = "role_name")]` syntax. This approach would allow developers to declaratively specify which roles can access specific endpoints.

For example, administrative endpoints such as user management, venue configuration, and financial reporting should be protected with `[Authorize(Roles = "admin,manager")]`, allowing both administrators and managers to access them. Sensitive financial operations might require `[Authorize(Roles = "admin")]` to restrict access to only system administrators. Court maintenance endpoints could use `[Authorize(Roles = "maintenance,admin")]` to allow both maintenance staff and administrators to manage court status and maintenance schedules.

The system should also implement policy-based authorization for more complex scenarios. Custom authorization policies can be created to handle requirements such as "user can edit their own bookings" or "manager can view reports for their venue." These policies can evaluate not only the user's role but also the resource being accessed and the operation being performed.

Additionally, the API should implement proper authorization at the data access layer, ensuring that even if a user gains access to an endpoint, they can only retrieve data they are authorized to see. This defense-in-depth approach prevents security bypass through direct API calls or parameter manipulation.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L25-L75)

## Security Best Practices for Sensitive Endpoints

Securing sensitive endpoints requires implementing multiple layers of protection beyond simple role-based authorization. One critical vulnerability to prevent is Insecure Direct Object Reference (IDOR), where users can access resources belonging to other users by manipulating object identifiers in requests. To mitigate IDOR, the system must implement object-level authorization that verifies the requesting user has permission to access the specific resource.

For example, when retrieving a booking record, the system should verify that the authenticated user is either the owner of the booking, a staff member at the venue where the booking is made, or an administrator. This check should be performed in the service layer or repository, not just in the controller. The query should include the user's tenant ID and, where applicable, their venue permissions to ensure data isolation.

Tenant isolation is another critical security requirement, enforced through the `tenant_id` claim in the JWT token. All database queries that retrieve or modify data must include the tenant ID as a filter condition to prevent cross-tenant data access. This applies to all entities that have a tenant relationship, including venues, courts, bookings, users, and financial records.

Additional security measures include:
- Implementing rate limiting on authentication endpoints to prevent brute force attacks
- Using HTTPS for all API communications to protect data in transit
- Validating and sanitizing all input parameters to prevent injection attacks
- Implementing proper error handling that does not leak sensitive information
- Logging authorization failures for security monitoring and auditing
- Regularly rotating the JWT signing key and implementing token revocation mechanisms

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L163-L165)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L10)

## Testing Authorization Logic

Comprehensive testing of authorization logic is essential to ensure the security and reliability of the system. Testing should include both unit tests and integration tests that verify the correct behavior of authentication and authorization mechanisms under various scenarios.

Unit tests should validate individual components of the authorization system, such as:
- JWT token generation and validation
- Claim extraction from the authenticated principal
- Role and permission retrieval from the database
- Authorization policy evaluation logic

Integration tests should simulate end-to-end authorization flows, including:
- Successful login with valid credentials and role-based token generation
- Access to endpoints with appropriate roles and permissions
- Rejection of access to endpoints with insufficient privileges
- Proper handling of expired or invalid tokens
- Tenant isolation enforcement across different data access scenarios

The tests should cover both positive and negative cases, ensuring that authorized users can perform permitted actions while unauthorized users are properly denied access. Special attention should be paid to edge cases such as users with multiple roles, users with no roles, and users attempting to access resources across tenant boundaries.

Automated tests should be integrated into the CI/CD pipeline to ensure that authorization logic is validated with every code change. Additionally, security-focused testing such as penetration testing and code reviews should be conducted regularly to identify potential vulnerabilities in the authorization implementation.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L25-L75)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L122-L158)

## Migration Path to Policy-Based Authorization

The migration from the current hardcoded role system to a sophisticated policy-based authorization system should be implemented in phases to minimize disruption. The first phase involves updating the `AuthController` to retrieve the user's actual roles from the `user_roles` table instead of hardcoding the 'admin' role. This change would immediately enable basic role-based access control using the existing role infrastructure.

The second phase involves implementing a claims transformation service that enriches the user's principal with role and permission claims during authentication. This service would query the `user_roles` table and potentially the `permissions` JSONB field to build a comprehensive set of claims that can be used for authorization decisions.

The third phase introduces custom authorization policies using ASP.NET Core's policy-based authorization framework. These policies can evaluate complex conditions beyond simple role membership, such as resource ownership, time-based restrictions, or multi-factor authentication requirements. Policies can be registered in the `Program.cs` file and applied to endpoints using the `[Authorize(Policy = "policy_name")]` attribute.

The final phase involves implementing a dynamic permission management system that allows administrators to configure roles and permissions through the UI, as suggested by the `RoleConfig.tsx` component. This system would update the `permissions` JSONB field in the `user_roles` table, enabling runtime modification of authorization rules without code changes.

Throughout the migration, backward compatibility should be maintained by supporting both the legacy 'admin' role and the new role-based system, allowing for a gradual transition. Comprehensive logging and monitoring should be implemented to track authorization decisions and detect potential security issues during the migration process.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L66)
- [000_create_core_schema.sql](file://migrations/000_create_core_schema.sql#L216)
- [RoleConfig.tsx](file://frontend/src/pages/Staff/RoleConfig.tsx#L75-L161)
- [Program.cs](file://backend/CMS.API/Program.cs#L87)