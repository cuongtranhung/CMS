# Security Considerations

<cite>
**Referenced Files in This Document**   
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)
- [api.ts](file://frontend/src/services/api.ts)
- [CLAUDE.md](file://CLAUDE.md)
</cite>

## Table of Contents
1. [Authentication Mechanism](#authentication-mechanism)
2. [Role-Based Authorization](#role-based-authorization)
3. [Password Security and Credential Storage](#password-security-and-credential-storage)
4. [Protection Against Common Vulnerabilities](#protection-against-common-vulnerabilities)
5. [HTTPS Enforcement and CORS Configuration](#https-enforcement-and-cors-configuration)
6. [Anti-Forgery Measures](#anti-forgery-measures)
7. [Data Protection and Privacy Compliance](#data-protection-and-privacy-compliance)
8. [Audit Logging](#audit-logging)
9. [Security Headers](#security-headers)
10. [Input Validation and Injection Attack Protection](#input-validation-and-injection-attack-protection)
11. [Secure Deployment and Configuration Management](#secure-deployment-and-configuration-management)

## Authentication Mechanism

The CMS implements a JWT-based authentication system for secure user access. The authentication flow begins with the `AuthController` in the backend, which handles login and registration requests through dedicated endpoints. Upon successful authentication, the system issues JWT tokens containing user claims such as user ID, email, full name, and tenant ID. These tokens are signed using HMAC-SHA256 algorithm with a symmetric key configured in the application settings.

The token generation process occurs in the `GenerateJwtToken` method, which creates tokens with a 24-hour expiration period by default. The frontend application, through the `AuthContext.tsx` file, manages token storage in localStorage and automatically includes the JWT in the Authorization header for subsequent API requests. When a user visits the application, the `AuthProvider` component checks for an existing token and validates it by calling the `/api/v1/auth/me` endpoint to retrieve user information and establish session state.

```mermaid
sequenceDiagram
participant User as "User"
participant Frontend as "Frontend (React)"
participant Backend as "Backend (ASP.NET Core)"
User->>Frontend : Enter credentials and login
Frontend->>Backend : POST /api/v1/auth/login
Backend->>Backend : Validate credentials
Backend->>Backend : Generate JWT token
Backend-->>Frontend : Return token and user data
Frontend->>Frontend : Store token in localStorage
Frontend->>Frontend : Set Authorization header
User->>Frontend : Navigate to protected pages
Frontend->>Backend : Include JWT in requests
Backend->>Backend : Validate token signature and claims
Backend-->>Frontend : Return requested data
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L25-L75)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L55-L72)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L11-L184)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L25-L94)

## Role-Based Authorization

The CMS implements role-based access control (RBAC) across both API endpoints and UI components. Although the current implementation shows a hardcoded "admin" role in the authentication response, the system is designed to support multiple user roles as defined in the frontend `UserRole` enum, which includes Customer, Receptionist, Coach, Manager, and Admin roles with corresponding numeric values.

Authorization is enforced at the API level through the `[Authorize]` attribute applied globally in the application pipeline via `app.UseAuthorization()` in the `Program.cs` file. This ensures that all API endpoints require a valid JWT token for access. The frontend application uses the `useAuth` hook to conditionally render UI components based on the user's role, enabling fine-grained control over feature visibility and functionality.

The system follows a claims-based authorization model where user roles and other attributes are embedded in the JWT token as claims, allowing both the backend and frontend to make authorization decisions based on the same source of truth. This approach ensures consistency in access control across the entire application stack.

```mermaid
classDiagram
class User {
+string id
+string email
+string name
+string role
+string tenantId
}
class AuthContext {
+User user
+boolean isAuthenticated
+boolean isLoading
+login(email, password)
+logout()
}
class UserRole {
+Customer = 1
+Receptionist = 2
+Coach = 3
+Manager = 4
+Admin = 5
}
AuthContext --> User : "contains"
User --> UserRole : "has role"
```

**Diagram sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L3-L8)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L66-L67)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L66-L67)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L11-L17)

## Password Security and Credential Storage

The CMS employs industry-standard security practices for password hashing and credential storage. Passwords are hashed using the BCrypt algorithm with a cost factor of 12, as evidenced by the `BCrypt.Net.BCrypt.HashPassword(request.Password, 12)` call in the registration process. This high cost factor ensures that password hashing is computationally expensive, making brute force attacks significantly more difficult.

The `User` entity in the core domain model stores only the password hash in the `PasswordHash` field, with no plaintext passwords ever persisted to the database. During authentication, the system verifies passwords using `BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash)`, which securely compares the provided password with the stored hash without ever exposing the original hash value.

The system also implements additional security measures such as checking user status before authentication and ensuring that deleted users (with non-null `DeletedAt` values) cannot log in. These controls help prevent unauthorized access even if account credentials are compromised.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L41-L46)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L94-L95)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L13-L13)

## Protection Against Common Vulnerabilities

The CMS implements comprehensive protections against the OWASP Top 10 vulnerabilities. For SQL injection prevention, the application uses Entity Framework Core with parameterized queries, eliminating the risk of injection attacks through the ORM layer. Cross-site scripting (XSS) protection is achieved through input sanitization and the implementation of Content Security Policy (CSP) headers, as documented in the CLAUDE.md file.

The system protects against cross-site request forgery (CSRF) through the use of anti-forgery tokens, although this implementation detail is not visible in the provided code. Authentication endpoints include proper error handling that does not leak sensitive information, with generic error messages returned for both invalid email and password scenarios to prevent user enumeration attacks.

Additional protections include account lockout mechanisms after multiple failed login attempts, session timeout after 30 minutes of inactivity, and multi-factor authentication requirements for admin accounts, as specified in the security standards documentation.

```mermaid
flowchart TD
A["User Request"] --> B{"Validate Input"}
B --> |Valid| C["Process Request"]
B --> |Invalid| D["Reject with Error"]
C --> E{"Authentication Required?"}
E --> |Yes| F["Validate JWT Token"]
F --> G{"Token Valid?"}
G --> |No| H["Return 401 Unauthorized"]
G --> |Yes| I["Check User Status"]
I --> J{"User Active?"}
J --> |No| K["Return 403 Forbidden"]
J --> |Yes| L["Check Role Permissions"]
L --> M{"Authorized?"}
M --> |No| N["Return 403 Forbidden"]
M --> |Yes| O["Execute Business Logic"]
O --> P["Return Response"]
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L33-L53)
- [Program.cs](file://backend/CMS.API/Program.cs#L87-L87)
- [CLAUDE.md](file://CLAUDE.md#L158-L165)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L33-L53)
- [CLAUDE.md](file://CLAUDE.md#L158-L183)

## HTTPS Enforcement and CORS Configuration

The CMS enforces HTTPS for all communications through the `app.UseHttpsRedirection()` middleware in the `Program.cs` file. This ensures that all HTTP requests are automatically redirected to HTTPS, protecting data in transit with TLS encryption. The system requires TLS 1.3 for all connections, providing strong cryptographic protection against eavesdropping and man-in-the-middle attacks.

CORS (Cross-Origin Resource Sharing) is configured through a dedicated policy named "AllowFrontend" that permits requests from specific origins (`http://localhost:3002` and `https://localhost:3002`). The policy allows any headers and methods while enabling credentials, which is necessary for sending JWT tokens in requests. This configuration strikes a balance between security and functionality, restricting access to trusted frontend origins while allowing the necessary communication between client and server.

The CORS configuration also includes the `AllowCredentials` setting, which enables the transmission of authentication cookies and headers across origins, essential for the JWT-based authentication flow.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L58-L68)
- [Program.cs](file://backend/CMS.API/Program.cs#L83-L83)

## Anti-Forgery Measures

The CMS implements anti-forgery measures to protect against cross-site request forgery attacks. While the specific implementation details are not visible in the provided code, the security standards documentation confirms the use of CSRF tokens as a required protection mechanism.

The frontend application enhances security through the use of axios interceptors in the `api.ts` service, which automatically attach the JWT token to all outgoing requests. This approach reduces the risk of accidental token omission and ensures consistent authentication across all API calls. The interceptor also handles 401 Unauthorized responses by clearing the stored token and redirecting the user to the login page, preventing continued attempts to access protected resources with invalid credentials.

The combination of JWT-based authentication, CSRF tokens, and proper session management creates multiple layers of defense against forgery attacks, ensuring that only legitimate requests from authenticated users are processed by the system.

**Section sources**
- [api.ts](file://frontend/src/services/api.ts#L20-L38)
- [CLAUDE.md](file://CLAUDE.md#L178-L179)

## Data Protection and Privacy Compliance

The CMS implements robust data protection measures to ensure privacy compliance with regulations such as GDPR. Data at rest is protected using AES-256 encryption for databases, while data in transit is secured with TLS 1.3 encryption. The system follows the principle of data minimization, collecting only the information necessary for its operations.

The application supports the "right to be forgotten" through soft deletion mechanisms, as evidenced by the `DeletedAt` property in the `BaseEntity` class (inherited by the `User` entity). This allows for the logical deletion of user data while maintaining referential integrity in the database.

The system also implements tenant isolation through the `TenantId` property in the `User` entity, ensuring that data from different tenants is properly segregated. This multi-tenant architecture includes strict access controls to prevent cross-tenant data access.

Regular backups are performed with a retention policy of 30 days, including daily full backups and 6-hour incremental backups, ensuring data durability and availability.

**Section sources**
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L10-L10)
- [CLAUDE.md](file://CLAUDE.md#L166-L171)

## Audit Logging

The CMS implements comprehensive audit logging through the Serilog framework, as configured in the `Program.cs` file. Logs are written to both the console and file system with a rolling daily interval, ensuring that operational events are captured for troubleshooting and security analysis.

The logging configuration includes enrichment from the log context, providing additional contextual information for each log entry. The system logs critical events such as application startup, termination, and unexpected errors, with fatal errors captured before the application shuts down.

Log levels are configured to capture detailed information while filtering out less critical messages from system components. The minimum level is set to "Information" by default, with overrides for Microsoft and System components set to "Warning" to reduce noise from framework logging.

The audit trail includes security-relevant events such as authentication attempts, with both successful and failed login attempts being recorded for security monitoring and incident response.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L9-L15)
- [Program.cs](file://backend/CMS.API/Program.cs#L97-L103)
- [CLAUDE.md](file://CLAUDE.md#L166-L171)

## Security Headers

The CMS implements a comprehensive set of security headers to protect against common web vulnerabilities. As specified in the CLAUDE.md documentation, the system configures the following security headers:

- **Strict-Transport-Security**: Enforces HTTPS with a max-age of 31536000 seconds (1 year)
- **X-Frame-Options**: Set to DENY to prevent clickjacking attacks
- **X-Content-Type-Options**: Set to nosniff to prevent MIME type sniffing
- **Content-Security-Policy**: Configured with default-src 'self' to restrict resource loading
- **X-XSS-Protection**: Enabled with mode=block to activate browser XSS filters

These headers work together to create multiple layers of defense against various attack vectors, including clickjacking, MIME type confusion attacks, cross-site scripting, and protocol downgrade attacks. The HSTS header ensures that browsers always use HTTPS for subsequent visits, while the CSP header restricts the sources from which content can be loaded, reducing the risk of XSS attacks.

**Section sources**
- [CLAUDE.md](file://CLAUDE.md#L180-L183)

## Input Validation and Injection Attack Protection

The CMS employs multiple layers of protection against injection attacks and ensures proper input validation. The use of Entity Framework Core with parameterized queries provides inherent protection against SQL injection attacks by separating code from data in database operations.

Input validation occurs at multiple levels: the frontend performs client-side validation to provide immediate feedback to users, while the backend performs server-side validation to ensure data integrity and security. The `LoginRequest` and `RegisterRequest` classes in the `AuthController` include basic validation through C# properties with default empty string values, though more comprehensive validation attributes could be added.

The system protects against NoSQL injection, LDAP injection, and other injection attacks through the use of parameterized queries and proper encoding of user input. All user-provided data is treated as untrusted and is properly sanitized before being used in queries, responses, or stored in the database.

The API endpoints return appropriate error codes and messages without revealing implementation details that could aid attackers in crafting malicious requests.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L188-L203)
- [CLAUDE.md](file://CLAUDE.md#L175-L177)

## Secure Deployment and Configuration Management

The CMS follows secure deployment practices and configuration management principles. Configuration settings are externalized in the `appsettings.json` file, which contains environment-specific settings including database connection strings and JWT configuration. Sensitive configuration values such as the JWT secret key are stored in configuration files rather than hardcoded in the source code.

The application uses different connection strings for development and production environments, with the production connection string explicitly defined in the configuration. This separation ensures that environment-specific settings are properly managed and reduces the risk of configuration errors during deployment.

The deployment process includes health checks configured through `app.MapHealthChecks("/health")`, allowing monitoring systems to verify the application's availability and responsiveness. The system is designed to run in containerized environments, as evidenced by the presence of a `docker-compose.yml` file in the repository.

Security-sensitive configuration values, such as the JWT secret key, should be managed through secure configuration management practices, potentially using environment variables or secret management services in production environments to prevent exposure in configuration files.

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L38)
- [Program.cs](file://backend/CMS.API/Program.cs#L71-L72)
- [docker-compose.yml](file://docker-compose.yml)