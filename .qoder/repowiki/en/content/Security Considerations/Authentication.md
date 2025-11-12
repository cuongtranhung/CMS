# Authentication

<cite>
**Referenced Files in This Document**   
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [User.cs](file://backend/CMS.Core/Entities/User.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [JWT-Based Authentication Flow](#jwt-based-authentication-flow)
3. [Password Security with BCrypt](#password-security-with-bcrypt)
4. [Token Generation and Claims](#token-generation-and-claims)
5. [Token Expiration and Security Configuration](#token-expiration-and-security-configuration)
6. [Frontend Token Management](#frontend-token-management)
7. [Error Handling and Troubleshooting](#error-handling-and-troubleshooting)
8. [Security Best Practices](#security-best-practices)

## Introduction
This document provides a comprehensive overview of the authentication system in the CMS (Court Management System). The authentication mechanism is built around JWT (JSON Web Tokens) and follows industry-standard security practices to ensure secure user access. The system supports login, registration, and token retrieval through the `/api/v1/auth` endpoints. This documentation details the implementation of authentication in both backend and frontend components, covering secure password hashing, token generation, expiration policies, and client-side token management.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L11-L205)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L1-L104)

## JWT-Based Authentication Flow
The authentication system in CMS follows a standard JWT-based flow for user authentication and authorization. The process begins with user registration or login, both of which are handled through dedicated endpoints in the `AuthController`. When a user attempts to log in via the `/api/v1/auth/login` endpoint, the system verifies the provided credentials against the stored user data. Upon successful authentication, a JWT token is generated and returned to the client, which is then used for subsequent authorized requests.

For registration, users can create an account through the `/api/v1/auth/register` endpoint. The system first checks if the email already exists to prevent duplicate accounts. If the email is unique, the password is securely hashed using BCrypt before storing the user information in the database. After successful registration, the user can immediately log in using their credentials.

The authentication flow also includes a `/api/v1/auth/me` endpoint that allows clients to retrieve the current user's information by validating the JWT token. This endpoint is used by the frontend to verify the token's validity and fetch user details upon application startup or page refresh.

```mermaid
sequenceDiagram
participant Frontend
participant AuthContext
participant Backend
participant AuthController
participant Database
Frontend->>AuthContext : User submits login form
AuthContext->>Backend : POST /api/v1/auth/login
Backend->>AuthController : Receive login request
AuthController->>Database : Query user by email
Database-->>AuthController : Return user data
AuthController->>AuthController : Verify password with BCrypt
AuthController->>AuthController : Generate JWT token
AuthController-->>Backend : Return token and user data
Backend-->>AuthContext : 200 OK with accessToken
AuthContext->>Frontend : Set token in localStorage
AuthContext->>Frontend : Update axios headers
AuthContext->>Frontend : Set user state
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L24-L75)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L54-L74)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L24-L120)
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L54-L74)

## Password Security with BCrypt
The CMS authentication system implements robust password security through the use of BCrypt hashing. When users register or change their passwords, the plaintext password is never stored in the database. Instead, the system uses BCrypt.Net.BCrypt to create a secure hash of the password with a work factor of 12, which provides a strong balance between security and performance.

In the registration process, when a user submits their information through the `/api/v1/auth/register` endpoint, the password is immediately hashed using `BCrypt.HashPassword(request.Password, 12)`. This creates a one-way cryptographic hash that cannot be reversed to obtain the original password. The resulting hash is then stored in the `PasswordHash` field of the User entity in the database.

During the login process, when a user attempts to authenticate, the system retrieves the stored password hash from the database and uses `BCrypt.Verify(request.Password, user.PasswordHash)` to compare the provided password with the stored hash. This method securely handles the comparison without exposing the hash or allowing timing attacks.

The User entity in the CMS.Core project contains a `PasswordHash` property that stores the BCrypt-generated hash. This field is defined as a string with a default empty value, ensuring that no null values are stored in the database. The BCrypt implementation automatically includes a salt in the hash, eliminating the need for separate salt storage and protecting against rainbow table attacks.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L94-L95)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L41-L42)
- [User.cs](file://backend/CMS.Core/Entities/User.cs#L13-L13)

## Token Generation and Claims
The JWT token generation process in CMS is implemented in the private `GenerateJwtToken` method of the `AuthController` class. This method creates a secure JSON Web Token using the HMAC-SHA256 signing algorithm with a symmetric security key. The token contains several claims that provide information about the authenticated user and are used for authorization purposes throughout the application.

The token generation process begins by creating a `SymmetricSecurityKey` from the secret key configured in the application settings. This key is obtained from the `Jwt:Secret` configuration value in `appsettings.json`, with a fallback to a default secure key if the configuration is missing. The security key is then used to create `SigningCredentials` with the `SecurityAlgorithms.HmacSha256` algorithm, ensuring that the token is cryptographically signed and tamper-proof.

The token includes the following claims:
- `nameid`: The user's unique identifier (GUID)
- `email`: The user's email address
- `name`: The user's full name (concatenation of first and last name)
- `tenant_id`: The tenant identifier associated with the user

These claims are added to the token payload and can be accessed by the application to identify the authenticated user and their associated data. The token is issued by the CMS.API service and intended for the CMS.Client audience, establishing a clear trust relationship between the backend API and frontend client.

```mermaid
flowchart TD
A[GenerateJwtToken Method] --> B[Create SymmetricSecurityKey]
B --> C[Create SigningCredentials]
C --> D[Define Claims]
D --> E[Create JwtSecurityToken]
E --> F[Write Token with JwtSecurityTokenHandler]
F --> G[Return JWT String]
D --> D1[Claim: nameid - User ID]
D --> D2[Claim: email - User Email]
D --> D3[Claim: name - Full Name]
D --> D4[Claim: tenant_id - Tenant ID]
E --> E1[Issuer: CMS.API]
E --> E2[Audience: CMS.Client]
E --> E3[Expires: +24 hours]
E --> E4[Signing Algorithm: HS256]
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L160-L183)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L160-L183)

## Token Expiration and Security Configuration
The JWT tokens in the CMS system have a fixed expiration period of 24 hours from the time of issuance. This duration is configured in the `GenerateJwtToken` method using `DateTime.UtcNow.AddHours(24)`, which sets the token's expiration claim. This relatively short lifespan enhances security by limiting the window of opportunity for token misuse in case of compromise.

The token expiration configuration is hardcoded to 24 hours in the current implementation, rather than being configurable through the application settings. This differs from the `appsettings.json` file, which contains an `ExpirationMinutes` setting set to 60 minutes. This discrepancy suggests that the actual token expiration is controlled by the code rather than the configuration file, which could lead to confusion during maintenance or updates.

The security of the authentication system heavily depends on the strength and confidentiality of the JWT secret key configured in `appsettings.json`. The `Jwt:SecretKey` value should be a cryptographically secure random string of at least 32 characters. In the provided configuration, the default value "your-secret-key-min-32-characters-long" serves as a placeholder and should be replaced with a truly random, high-entropy secret in production environments.

The presence of the JWT secret key in the `appsettings.json` file poses a security risk if the file is committed to version control or exposed to unauthorized parties. Best practice dictates that sensitive configuration values like the JWT secret should be managed through environment variables or a secure secrets management service rather than being stored in configuration files.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L178-L178)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L31-L36)

## Frontend Token Management
The frontend authentication context, implemented in `AuthContext.tsx`, manages token persistence and authentication state using localStorage and axios configuration. When a user successfully logs in, the authentication token is stored in the browser's localStorage under the key 'accessToken'. This allows the token to persist across browser sessions, enabling users to remain authenticated even after closing and reopening the application.

The AuthContext uses React's Context API to provide authentication state and functions to all components in the application. It maintains the current user state, authentication status, and loading state through React hooks. When the application initializes, the AuthProvider checks for an existing token in localStorage. If a token is found, it automatically sets the axios default headers to include the Authorization header with the Bearer token, ensuring that all subsequent API requests are authenticated.

The token injection into axios headers is a critical aspect of the frontend authentication flow. By setting `axios.defaults.headers.common['Authorization'] = Bearer ${accessToken}`, the system ensures that every HTTP request made through axios includes the authentication token. This eliminates the need to manually add the token to each individual request and provides a seamless authenticated experience.

When a user logs out, the system clears the token from localStorage, removes the Authorization header from axios defaults, and resets the user state to null. This complete cleanup ensures that no authentication artifacts remain in the client, providing a secure logout mechanism.

```mermaid
flowchart LR
A[User Login] --> B[Store token in localStorage]
B --> C[Set axios Authorization header]
C --> D[Update AuthContext user state]
E[Page Refresh] --> F[Check localStorage for token]
F --> G{Token exists?}
G --> |Yes| H[Verify token with /api/v1/auth/me]
H --> I[Update user state if valid]
G --> |No| J[Set as unauthenticated]
K[User Logout] --> L[Remove token from localStorage]
L --> M[Remove axios Authorization header]
M --> N[Set user state to null]
```

**Diagram sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L24-L94)

**Section sources**
- [AuthContext.tsx](file://frontend/src/contexts/AuthContext.tsx#L24-L94)

## Error Handling and Troubleshooting
The CMS authentication system implements comprehensive error handling for various failure scenarios, providing meaningful feedback to users while maintaining security. When authentication fails due to invalid credentials, the system returns a 401 Unauthorized response with a generic error message "Email hoặc mật khẩu không đúng" (Email or password is incorrect). This generic message prevents attackers from determining whether a specific email exists in the system, protecting against user enumeration attacks.

For registration attempts with an email that already exists, the system returns a 409 Conflict status code with the message "Email này đã được đăng ký" (This email has already been registered). This helps users understand why their registration failed without exposing additional information about existing accounts.

When a user attempts to access the `/api/v1/auth/me` endpoint with an invalid or expired token, the system returns a 401 Unauthorized response with the message "Token không hợp lệ" (Token is invalid). This allows the frontend to detect token issues and prompt the user to log in again.

Common issues and troubleshooting steps include:
- **Expired tokens**: Users should log in again to obtain a new token
- **Invalid credentials**: Users should verify their email and password, ensuring correct capitalization and no extra spaces
- **Inactive accounts**: Accounts with a status other than "active" cannot log in; administrators must activate the account
- **Network issues**: Ensure the backend API is accessible and CORS is properly configured

The system could benefit from additional error handling improvements, such as implementing rate limiting to prevent brute force attacks and providing more specific error codes to help with debugging while maintaining security.

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L37-L38)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L45-L46)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L51-L52)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L134-L135)

## Security Best Practices
The CMS authentication system incorporates several security best practices while also presenting opportunities for further enhancement. The use of JWT with HMAC-SHA256 signing provides strong cryptographic protection against token tampering. The implementation of BCrypt with a work factor of 12 ensures that password hashes are computationally expensive to crack, protecting user credentials even in the event of a database breach.

To further enhance security, the system should implement HTTPS in production environments to encrypt all authentication traffic and prevent man-in-the-middle attacks. The current configuration should be updated to enforce HTTPS for all authentication endpoints.

Protection against brute force attacks could be improved by implementing rate limiting on the login endpoint. Currently, there are no apparent mechanisms to limit the number of login attempts from a single IP address or user, making the system potentially vulnerable to credential stuffing attacks.

The strength of the JWT secret key is critical to the overall security of the authentication system. The secret should be at least 32 characters long and generated using a cryptographically secure random number generator. In production, the secret should be managed through environment variables or a dedicated secrets management service rather than being stored in configuration files.

Additional security enhancements could include:
- Implementing refresh tokens to allow token renewal without requiring user re-authentication
- Adding multi-factor authentication for administrative accounts
- Implementing account lockout policies after multiple failed login attempts
- Using more specific HTTP status codes for different error conditions while avoiding information leakage
- Regularly rotating the JWT signing key

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L163-L163)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L32-L32)