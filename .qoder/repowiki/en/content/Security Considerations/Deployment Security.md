# Deployment Security

<cite>
**Referenced Files in This Document**   
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [docker-compose.yml](file://docker-compose.yml)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Configuration Security](#configuration-security)
3. [Container Security](#container-security)
4. [API Security](#api-security)
5. [Logging and Monitoring](#logging-and-monitoring)
6. [Production Deployment Best Practices](#production-deployment-best-practices)

## Introduction
This document provides comprehensive security considerations for deploying the Court Management System (CMS) in production environments. It analyzes current security configurations, identifies vulnerabilities in the deployment setup, and provides actionable recommendations for securing the application across multiple dimensions including configuration management, containerization, API security, and operational practices. The analysis is based on the current configuration files and codebase, with specific focus on mitigating risks associated with hardcoded credentials, insecure configuration settings, and container deployment practices.

## Configuration Security

The current configuration in `appsettings.json` contains several security vulnerabilities that must be addressed before production deployment. The most critical issues include hardcoded database credentials in the ConnectionStrings section and the use of a default JWT secret key.

The ConnectionStrings section contains plaintext credentials for both default and production database connections, exposing sensitive authentication information. These credentials are currently hardcoded with a static password (`@abcd1234`) for the PostgreSQL database, creating a significant security risk. Additionally, the Redis connection string is exposed with no authentication mechanism, allowing potential unauthorized access to the caching layer.

The JWT configuration uses a default secret key (`your-secret-key-min-32-characters-long`) that is both predictable and insufficiently random for production use. This weak secret key could be exploited to generate unauthorized tokens, compromising the entire authentication system.

Secure configuration management practices must be implemented to address these vulnerabilities. Environment variables should be used to store sensitive information such as database credentials and JWT secrets, ensuring they are not embedded in configuration files. For enhanced security, a dedicated secret management solution like Azure Key Vault or AWS Secrets Manager should be implemented to centrally manage and rotate secrets with proper access controls.

```mermaid
flowchart TD
A["Application Startup"] --> B["Load Configuration"]
B --> C{"Environment"}
C --> |Development| D["appsettings.json"]
C --> |Production| E["Environment Variables"]
C --> |Production| F["Secret Manager (Key Vault)"]
D --> G["Hardcoded Secrets (INSECURE)"]
E --> H["Externalized Secrets"]
F --> H
H --> I["Secure Application Configuration"]
```

**Diagram sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L2-L6)
- [Program.cs](file://backend/CMS.API/Program.cs#L33-L34)

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L37)
- [Program.cs](file://backend/CMS.API/Program.cs#L7-L17)

## Container Security

The docker-compose.yml file defines the containerized deployment of the CMS application, including PostgreSQL, Redis, backend API, and frontend services. While this setup facilitates development, several security improvements are required for production deployment.

The current configuration exposes database and cache services on public ports (5432 for PostgreSQL and 6379 for Redis) without proper network isolation. The PostgreSQL container uses a plaintext password environment variable (`postgres_dev_password`) that is visible in the docker-compose file, creating a credential exposure risk. Similarly, Redis is configured without authentication, allowing any container on the network to access the cache.

To enhance container security, multiple measures should be implemented. First, minimal base images should be used for all services, replacing the current alpine-based images with distroless or scratch images where possible to reduce the attack surface. Second, network segmentation should be improved by creating isolated networks for different service tiers and implementing firewall rules to restrict inter-container communication to only what is necessary.

Image trust is another critical consideration. Production deployments should use pinned version tags rather than latest tags to ensure consistency and prevent unexpected changes. Additionally, container images should be scanned for vulnerabilities as part of the CI/CD pipeline, and only images from trusted registries should be deployed.

```mermaid
graph TB
subgraph "External Network"
Client[Client Application]
end
subgraph "DMZ"
Frontend[Frontend Container]
end
subgraph "Internal Network"
Backend[Backend API Container]
DB[(PostgreSQL Container)]
Cache[(Redis Container)]
end
Client --> Frontend
Frontend --> Backend
Backend --> DB
Backend --> Cache
style DB stroke:#f66,stroke-width:2px
style Cache stroke:#f66,stroke-width:2px
style Backend stroke:#66f,stroke-width:2px
Note1[No direct DB/Cache access from DMZ]:::security
Note2[Firewall rules restrict traffic]:::security
classDef security fill:#eef,stroke:#66f,stroke-width:1px
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L5-L97)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L5-L6)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L1-L97)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L5-L6)

## API Security

The API security configuration requires several enhancements to protect against common vulnerabilities and ensure secure communication. The current implementation has multiple security gaps that must be addressed for production deployment.

The CORS policy is currently configured to allow all hosts (`"AllowedHosts": "*"`), which creates a significant security risk by enabling cross-site request forgery (CSRF) attacks. This should be replaced with a specific allowlist of trusted domains. The current Program.cs file shows a more restrictive CORS policy that allows only localhost domains, but this configuration needs to be properly deployed to production.

HTTPS termination is implemented in the application pipeline via `app.UseHttpsRedirection()`, which ensures all HTTP requests are redirected to HTTPS. However, for production deployments, TLS termination should ideally occur at the load balancer or reverse proxy level, with end-to-end encryption between the load balancer and application containers.

The application is vulnerable to several OWASP Top 10 risks that must be mitigated. For authentication, while the AuthController implements JWT-based authentication with password hashing using BCrypt, the current implementation lacks rate limiting on login attempts, making it susceptible to brute force attacks. Additionally, the JWT token expiration is set to 24 hours, which is excessive for security best practices.

To address these vulnerabilities, the following measures should be implemented:
- Implement rate limiting on authentication endpoints to prevent brute force attacks
- Reduce JWT token expiration to 15-30 minutes with refresh tokens
- Add CSRF protection for state-changing operations
- Implement proper input validation and sanitization to prevent injection attacks
- Configure security headers including HSTS, CSP, X-Frame-Options, and X-Content-Type-Options

```mermaid
sequenceDiagram
participant Client
participant API
participant Auth
participant DB
Client->>API : POST /api/v1/login
API->>Auth : Validate request format
Auth->>Auth : Check rate limit (IP/token)
Auth->>DB : Query user by email
DB-->>Auth : User record
Auth->>Auth : Verify password hash
Auth->>Auth : Generate JWT (15min expiry)
Auth->>Auth : Create refresh token
Auth->>API : Return tokens
API-->>Client : 200 OK + tokens
Note over Auth,DB : Secure authentication flow with rate limiting and short-lived tokens
```

**Diagram sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L25-L75)
- [Program.cs](file://backend/CMS.API/Program.cs#L83-L85)

**Section sources**
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L16-L184)
- [Program.cs](file://backend/CMS.API/Program.cs#L58-L68)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L30-L36)

## Logging and Monitoring

The current logging configuration using Serilog requires enhancement to ensure both security and operational effectiveness. The application writes logs to both console and file outputs with daily rolling, but several security considerations must be addressed.

The current configuration writes logs to a file path `logs/cms-.txt` with no access controls, potentially exposing sensitive information to unauthorized users. Log files may contain sensitive data such as user information, authentication attempts, and system errors that could be exploited if accessed by malicious actors.

To secure logging and monitoring, the following best practices should be implemented:
- Restrict file system permissions on log directories to ensure only authorized processes and administrators can access log files
- Implement log rotation and retention policies to prevent disk space exhaustion
- Filter sensitive information from logs, including passwords, tokens, and personal data
- Use appropriate log levels to balance visibility and performance
- Centralize log collection to a secure logging server or service

The current Serilog configuration sets the minimum level to "Information" with overrides for Microsoft and System components. This should be adjusted based on the environment, with more verbose logging in development and more restrictive logging in production to minimize performance impact while maintaining security monitoring capabilities.

Monitoring should include alerts for suspicious authentication attempts, such as multiple failed logins from the same IP address or unusual access patterns. These alerts should trigger automated responses like temporary account lockout or additional authentication challenges.

```mermaid
flowchart TD
A["Application Events"] --> B["Serilog Pipeline"]
B --> C{"Log Level Check"}
C --> |Debug/Trace| D["Filter Sensitive Data"]
C --> |Information/Error| E["Enrich with Context"]
E --> F["Write to Console"]
E --> G["Write to Secure Log File"]
E --> H["Forward to Central Logging"]
G --> I["Apply File Permissions"]
H --> J["SIEM System"]
J --> K["Real-time Monitoring"]
J --> L["Alerting System"]
J --> M["Long-term Storage"]
style G stroke:#f66,stroke-width:2px
style H stroke:#66f,stroke-width:2px
style J stroke:#66f,stroke-width:2px
```

**Diagram sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L7-L28)
- [Program.cs](file://backend/CMS.API/Program.cs#L9-L15)

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L7-L28)
- [Program.cs](file://backend/CMS.API/Program.cs#L9-L17)

## Production Deployment Best Practices

For secure production deployment of the CMS application, a comprehensive set of best practices should be implemented across infrastructure, security, and operational domains.

Firewall rules should be configured to follow the principle of least privilege, allowing only necessary traffic between system components. The database and Redis containers should not be exposed to external networks, with access restricted to the backend API container only. Inbound traffic should be limited to HTTPS (port 443) for the frontend and API services, with all other ports blocked.

Intrusion detection systems should be deployed to monitor for suspicious activity, including unusual database queries, unexpected container behavior, and patterns of failed authentication attempts. Regular vulnerability scanning should be conducted on all system components, including the base OS, container images, and application dependencies.

Regular patching is critical for maintaining security. A patch management process should be established to regularly update all components, including:
- Container base images
- Application dependencies and libraries
- Database server and extensions
- Operating system components

The current docker-compose.yml file shows version-pinned images (postgres:15-alpine, redis:7-alpine), which is a good practice that should be maintained. However, these images should be regularly updated to incorporate security patches.

Network security should include segmentation of services into appropriate tiers (frontend, backend, data) with firewall rules controlling traffic between them. For database security, the current configuration should be enhanced with:
- Strong authentication and role-based access control
- Encryption at rest for data protection
- Regular backups with secure storage
- Monitoring for unusual query patterns

Finally, a comprehensive monitoring strategy should be implemented, including:
- Real-time monitoring of system health and performance
- Alerting for security events and system failures
- Regular security audits and penetration testing
- Incident response planning and documentation

These practices will ensure the CMS application is deployed securely and can be effectively maintained in a production environment.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L1-L97)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L37)
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L108)
- [AuthController.cs](file://backend/CMS.API/Controllers/AuthController.cs#L1-L205)