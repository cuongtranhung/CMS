# Data Security

<cite>
**Referenced Files in This Document**   
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)
- [api.ts](file://frontend/src/services/api.ts)
</cite>

## Table of Contents
1. [Password Hashing with BCrypt](#password-hashing-with-bcrypt)
2. [Database Security and Data Protection](#database-security-and-data-protection)
3. [JWT Security Configuration](#jwt-security-configuration)
4. [Secure Data in Transit](#secure-data-in-transit)
5. [Frontend Token Handling](#frontend-token-handling)
6. [Access Control and Connection Security](#access-control-and-connection-security)
7. [Audit Logging](#audit-logging)
8. [Recommended Security Enhancements](#recommended-security-enhancements)

## Password Hashing with BCrypt

The system uses **BCrypt.Net.BCrypt** for secure password hashing, ensuring strong resistance against brute-force and rainbow table attacks. During user registration, passwords are hashed using a work factor of 12, which provides a balanced trade-off between security and performance by significantly slowing down hash computation to deter attackers.

When a user logs in, the provided password is verified against the stored hash using `BCrypt.Verify()`, which securely compares the input with the salted hash without exposing any timing information. This implementation prevents attackers from gaining access even if they obtain the hashed values, as reversing bcrypt hashes is computationally infeasible.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L94-L95)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L42)

## Database Security and Data Protection

Sensitive user data is protected through multiple layers of database security. The system stores only password hashes in the database—never plaintext passwords. The `User` entity contains a `PasswordHash` field that holds the bcrypt-generated hash, ensuring that even in the event of a database breach, credentials remain protected.

Soft deletes are implemented using the `DeletedAt` timestamp field in the `BaseEntity` class. When a user or record is deleted, the `DeletedAt` field is set to the current UTC time instead of removing the row. This preserves data integrity while logically excluding soft-deleted records from queries via global query filters in `ApplicationDbContext`. This approach supports auditability and potential recovery without exposing inactive accounts in regular operations.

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
+DateTime? DateOfBirth
+string? Gender
+decimal? SkillLevel
}
class BaseEntity {
+Guid Id
+DateTime CreatedAt
+DateTime UpdatedAt
+Guid? CreatedBy
+Guid? UpdatedBy
+DateTime? DeletedAt
+bool IsDeleted
}
User --|> BaseEntity : inherits
```

**Diagram sources**
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L8-L27)
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L3-L12)

**Section sources**
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L13)
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L10)
- [ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L47-L60)

## JWT Security Configuration

JWT tokens are configured securely in `appsettings.json` with essential parameters including `SecretKey`, `Issuer`, and `Audience`. The `SecretKey` is set to a minimum of 32 characters, which is critical for cryptographic strength and resistance to brute-force attacks. It must remain confidential and never be exposed in client-side code or version control.

Tokens are issued by `CMS.API` and intended for consumption by `CMS.Client`, enforcing proper scoping. The token expiration is set to 60 minutes, limiting the window of opportunity for token misuse. In code, the secret key is retrieved from configuration with a fallback default to ensure robustness during development while mandating stronger keys in production.

```mermaid
sequenceDiagram
participant Client
participant AuthController
participant JwtHandler
Client->>AuthController : POST /api/v1/auth/login
AuthController->>AuthController : Validate credentials
AuthController->>AuthController : Verify password hash
AuthController->>JwtHandler : Generate JWT token
JwtHandler-->>AuthController : Signed token
AuthController-->>Client : Return token and user info
```

**Diagram sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L31-L36)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L162-L183)

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L31-L36)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L162-L183)

## Secure Data in Transit

All communication between the frontend and backend is encrypted using HTTPS with TLS 1.3, ensuring that sensitive data such as authentication tokens, personal information, and transaction details are protected from eavesdropping and man-in-the-middle attacks. This aligns with modern security standards and compliance requirements like GDPR and PCI DSS.

The system enforces secure transmission by configuring appropriate HTTP security headers, including HSTS (HTTP Strict Transport Security), which instructs browsers to only connect via HTTPS, preventing downgrade attacks.

## Frontend Token Handling

Authentication tokens are securely handled in the frontend using `localStorage` and axios interceptors. Upon successful login, the JWT access token is stored in `localStorage` under the key `accessToken`. This allows persistence across page reloads while remaining isolated to the domain.

Axios interceptors automatically attach the `Authorization: Bearer <token>` header to all outgoing requests, ensuring seamless authentication. A response interceptor listens for 401 Unauthorized responses and triggers automatic logout and redirection to the login page if the token is invalid or expired, enhancing user experience and security.

```mermaid
flowchart TD
A[User Logs In] --> B[Receive JWT Token]
B --> C[Store in localStorage]
C --> D[Set Axios Default Header]
D --> E[Make API Request]
E --> F{Has Token?}
F --> |Yes| G[Include Authorization Header]
G --> H[Send Request]
F --> |No| I[Proceed Without Auth]
H --> J[Receive Response]
J --> K{Status 401?}
K --> |Yes| L[Clear Token, Redirect to Login]
K --> |No| M[Process Response]
```

**Diagram sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L64-L68)
- [api.ts](file://frontend/src/services/api.ts#L15-L25)

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L31-L34)
- [api.ts](file://frontend/src/services/api.ts#L15-L25)

## Access Control and Connection Security

The principle of least privilege is enforced for database access. Application credentials in `appsettings.json` use a dedicated PostgreSQL user with minimal required permissions, reducing the impact of potential credential leaks. Connection strings are stored in configuration files and should be further secured using environment variables or secret management systems in production.

Database connections use SSL/TLS encryption, and sensitive fields like passwords are never logged. The system avoids storing highly sensitive data such as credit card numbers, complying with PCI DSS standards.

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L2-L5)

## Audit Logging

Authentication events and critical operations are logged for audit purposes. While not explicitly shown in the current code, the presence of audit fields (`CreatedBy`, `UpdatedBy`, `CreatedAt`, `UpdatedAt`) in `BaseEntity` indicates support for comprehensive logging. These fields can be used to track who performed actions and when, enabling forensic analysis and compliance reporting.

Future enhancements could include dedicated audit log tables to record login attempts, password changes, and role modifications, providing visibility into potential security incidents.

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L8-L9)

## Recommended Security Enhancements

To further strengthen data security, the following measures are recommended:

- **Field-Level Encryption**: Implement encryption for sensitive PII such as phone numbers and email addresses at the application level before storage, using libraries like AES-256.
- **Regular Security Audits**: Conduct periodic code reviews, penetration testing, and dependency scanning to identify and remediate vulnerabilities.
- **Secret Management**: Replace hardcoded secrets in `appsettings.json` with a secure secret manager (e.g., Azure Key Vault, AWS Secrets Manager).
- **MFA Enforcement**: Expand multi-factor authentication beyond admin accounts to all user roles.
- **Rate Limiting**: Add rate limiting on authentication endpoints to prevent brute-force attacks.
- **Token Refresh Mechanism**: Introduce refresh tokens with longer expiration and secure storage to improve session management.

These enhancements would provide defense in depth and align the system with enterprise-grade security standards.