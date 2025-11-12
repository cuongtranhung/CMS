# Deployment Environments

<cite>
**Referenced Files in This Document**   
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [docker-compose.yml](file://docker-compose.yml)
- [DEPLOYMENT_GUIDE.md](file://docs/DEPLOYMENT_GUIDE.md)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Environment Configuration Overview](#environment-configuration-overview)
3. [Development Environment](#development-environment)
4. [Staging Environment](#staging-environment)
5. [Production Environment](#production-environment)
6. [Environment Variables and AppSettings Management](#environment-variables-and-appsettings-management)
7. [Security Policies by Environment](#security-policies-by-environment)
8. [Logging and Monitoring Configuration](#logging-and-monitoring-configuration)
9. [Performance Tuning Parameters](#performance-tuning-parameters)
10. [Build Promotion Workflows](#build-promotion-workflows)
11. [Environment Integrity Validation](#environment-integrity-validation)
12. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive documentation for the deployment environments of the CMS (Sports Court Management System). It details the configuration differences between development, staging, and production environments, explains how environment variables and appsettings files are used to manage critical settings, and outlines the workflows for promoting builds between environments. The CMS is a full-featured sports court management system with 243 API endpoints, 177 frontend screens, and support for multiple payment gateways, marketing automation, and advanced analytics.

**Section sources**
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L1-L316)

## Environment Configuration Overview
The CMS application utilizes a multi-environment deployment strategy with distinct configurations for development, staging, and production environments. The system leverages ASP.NET Core's built-in environment management capabilities, using environment-specific settings through appsettings files and environment variables. The configuration system supports database connections, API endpoints, feature flags, logging levels, and performance parameters that vary by environment. Docker Compose is used to orchestrate the containerized services including PostgreSQL, Redis, and the application itself.

```mermaid
graph TD
A[Development Environment] --> |Code Commit| B[CI/CD Pipeline]
B --> |Build & Test| C[Staging Environment]
C --> |Validation & Approval| D[Production Environment]
D --> |Monitoring & Feedback| A
style A fill:#f9f,stroke:#333
style C fill:#ff9,stroke:#333
style D fill:#f99,stroke:#333
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L1-L97)
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L108)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L1-L97)
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L108)

## Development Environment
The development environment is configured for rapid iteration and debugging. It runs locally using Docker Compose with services for PostgreSQL, Redis, and the application API. The ASPNETCORE_ENVIRONMENT variable is set to "Development", enabling Swagger UI for API documentation and testing. Database connections use a local PostgreSQL instance with development credentials. Logging is configured to output detailed information to both console and file outputs. CORS policies allow connections from localhost development servers. The environment includes hot-reload capabilities and detailed error messages for debugging purposes.

```mermaid
graph LR
Dev[Development Environment]
Dev --> DB[(PostgreSQL<br>cms_dev)]
Dev --> Cache[(Redis)]
Dev --> API[API Server]
Dev --> Frontend[Frontend App]
API --> Logger[Serilog]
Logger --> Console[Console Output]
Logger --> File[File Output<br>logs/cms-.txt]
style Dev fill:#f9f,stroke:#333
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L43-L65)
- [Program.cs](file://backend/CMS.API/Program.cs#L77-L81)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L43-L65)
- [Program.cs](file://backend/CMS.API/Program.cs#L77-L81)

## Staging Environment
The staging environment serves as a pre-production testing environment that mirrors the production configuration as closely as possible. It is used for final validation, user acceptance testing, and performance evaluation before deployment to production. The environment uses production-like database configurations but with test data. Security policies are aligned with production requirements, including HTTPS enforcement and restricted CORS policies. Logging levels are set to capture sufficient diagnostic information without overwhelming log files. The staging environment is used to validate build integrity, test deployment scripts, and verify that all system components work together as expected.

**Section sources**
- [DEPLOYMENT_GUIDE.md](file://docs/DEPLOYMENT_GUIDE.md#L1-L50)

## Production Environment
The production environment hosts the live CMS application serving real users and transactions. It uses the ProductionConnection string from appsettings.json pointing to the production PostgreSQL database on host 103.57.221.139. Security is prioritized with HTTPS enforcement, restricted CORS policies, and JWT authentication. Logging is configured with appropriate levels to balance diagnostic capability with performance. The environment is deployed using Docker containers orchestrated through Docker Compose, with proper resource allocation and health checks. Backup procedures are automated, and monitoring is implemented to ensure system availability and performance.

```mermaid
graph LR
Prod[Production Environment]
Prod --> ProdDB[(PostgreSQL<br>Court_Management)]
Prod --> ProdCache[(Redis)]
Prod --> ProdAPI[API Server]
Prod --> ProdFrontend[Frontend App]
Prod --> Monitoring[Monitoring System]
Prod --> Backup[Automated Backups]
style Prod fill:#f99,stroke:#333
```

**Diagram sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L3-L5)
- [docker-compose.yml](file://docker-compose.yml#L43-L65)

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L3-L5)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L26-L30)

## Environment Variables and AppSettings Management
The CMS application uses a hierarchical configuration system that combines appsettings.json files with environment variables. The appsettings.json file contains default settings including connection strings, logging configuration, and JWT settings. Environment-specific overrides are applied through environment variables, with Docker Compose being the primary mechanism for setting these in containerized environments. The configuration system supports hierarchical key naming using double underscores (e.g., ConnectionStrings__DefaultConnection) to represent nested JSON structure. This allows sensitive information like database passwords and API keys to be injected at runtime without being stored in configuration files.

```mermaid
graph TD
Config[Configuration System]
Config --> AppSettings[appsettings.json]
Config --> EnvVars[Environment Variables]
Config --> Docker[Docker Compose]
Config --> Runtime[Runtime Overrides]
AppSettings --> DB[ConnectionStrings]
AppSettings --> Logging[Serilog Configuration]
AppSettings --> JWT[Jwt Settings]
AppSettings --> Hosts[AllowedHosts]
EnvVars --> ASPNETCORE_ENVIRONMENT
EnvVars --> ConnectionStrings__DefaultConnection
EnvVars --> Redis__Configuration
EnvVars --> VITE_API_BASE_URL
Docker --> backend_service
Docker --> frontend_service
Docker --> postgres_service
Docker --> redis_service
style Config fill:#bbf,stroke:#333
style AppSettings fill:#ffb,stroke:#333
style EnvVars fill:#ffb,stroke:#333
```

**Diagram sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L37)
- [docker-compose.yml](file://docker-compose.yml#L50-L53)

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L37)
- [docker-compose.yml](file://docker-compose.yml#L50-L53)

## Security Policies by Environment
Security policies vary significantly between environments to balance developer convenience with production security requirements. In development, CORS policies allow connections from localhost development servers (http://localhost:3002, https://localhost:3002) to facilitate frontend development. In staging and production, CORS policies are restricted to approved domains only. HTTPS redirection is enforced in all environments except during local development debugging. Authentication is implemented using JWT tokens with a secret key configured in appsettings, though development environments may have simplified authentication for testing purposes. The production environment requires full authentication implementation with role-based authorization for all sensitive endpoints.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L58-L67)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L31-L36)

## Logging and Monitoring Configuration
The CMS application uses Serilog for structured logging across all environments. The logging configuration is defined in appsettings.json under the Serilog section, specifying minimum log levels, output sinks, and formatting. In development, logging is set to "Information" level with output to both console and rolling file sinks. The production environment maintains the same basic configuration but may have different log retention policies and monitoring integrations. Health checks are implemented for the database connection and exposed at the /health endpoint. All environments log application startup and critical errors, with production environments having additional monitoring and alerting configured.

```mermaid
flowchart TD
Start([Logging Configuration])
--> LevelSelection["Determine Minimum Level<br>Default: Information"]
--> OverrideCheck["Check Override Rules"]
--> MicrosoftRule["Microsoft: Warning"]
--> SystemRule["System: Warning"]
--> LifetimeRule["Microsoft.Hosting.Lifetime: Information"]
--> SinkSelection["Select WriteTo Sinks"]
--> ConsoleSink["Console Sink"]
--> FileSink["File Sink<br>logs/cms-.txt<br>Rolling: Day"]
--> OutputFormat["Set Output Template"]
--> FinalConfig["Final Configuration Applied"]
style Start fill:#f96,stroke:#333
style FinalConfig fill:#6f9,stroke:#333
style ConsoleSink fill:#bbf,stroke:#333
style FileSink fill:#bbf,stroke:#333
```

**Diagram sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L7-L28)
- [Program.cs](file://backend/CMS.API/Program.cs#L9-L15)

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L7-L28)

## Performance Tuning Parameters
Performance tuning parameters are configured differently across environments to optimize for their specific use cases. The development environment prioritizes developer experience over performance, with features like detailed error messages and Swagger UI enabled. Caching is implemented using MemoryCache in all environments, with Redis caching available but commented out in the code (ready for activation when Redis is configured). Database connection pooling is handled by Npgsql, and the health check includes database connectivity verification. The production environment would benefit from Redis caching activation, query optimization, and proper indexing to handle real-world loads.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L49-L55)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L211-L215)

## Build Promotion Workflows
The build promotion workflow follows a staged approach from development to production. Developers work in feature branches with local development environments. Code is committed to the main repository and automatically built and tested in a CI/CD pipeline. Successful builds are deployed to the staging environment for comprehensive testing, including user acceptance testing and performance evaluation. After validation in staging, approved builds are promoted to production following a defined deployment checklist. The process includes database migration verification, backup procedures, and post-deployment monitoring. Rollback procedures are documented and tested to ensure rapid recovery in case of issues.

```mermaid
graph LR
A[Local Development] --> |Git Push| B[CI/CD Pipeline]
B --> C[Automated Testing]
C --> D{Test Results}
D --> |Pass| E[Staging Deployment]
D --> |Fail| F[Developer Notification]
E --> G[User Acceptance Testing]
G --> H{UAT Results}
H --> |Approved| I[Production Deployment]
H --> |Issues| J[Defect Tracking]
I --> K[Post-Deployment Monitoring]
K --> L{Monitoring Results}
L --> |Normal| M[Complete]
L --> |Issues| N[Rollback Procedure]
style A fill:#f9f,stroke:#333
style E fill:#ff9,stroke:#333
style I fill:#f99,stroke:#333
style M fill:#6f9,stroke:#333
```

**Diagram sources**
- [DEPLOYMENT_GUIDE.md](file://docs/DEPLOYMENT_GUIDE.md#L1-L50)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L248-L280)

**Section sources**
- [DEPLOYMENT_GUIDE.md](file://docs/DEPLOYMENT_GUIDE.md#L1-L50)

## Environment Integrity Validation
Environment integrity is validated through a comprehensive checklist before and after deployment. Pre-production validation includes schema verification, repository implementation testing, and endpoint testing for all 243 API endpoints. Authentication and external integrations (payment gateways, email/SMS services) are thoroughly tested. Performance optimization includes Redis caching, query optimization, and load testing. Post-deployment validation includes user acceptance testing, monitoring for one week, and gathering feedback. Automated health checks verify database connectivity, and backup configurations are tested regularly to ensure data integrity and recovery capability.

**Section sources**
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L250-L260)

## Conclusion
The CMS deployment environments are designed with clear separation between development, staging, and production, each with appropriate configuration for its purpose. The configuration system effectively uses appsettings.json and environment variables to manage settings across environments. Security policies are appropriately strict in production while allowing developer flexibility in development. The build promotion workflow ensures thorough testing before production deployment. To achieve full production readiness, the remaining steps include completing schema validation, implementing all repository interfaces, testing all endpoints, implementing authentication, configuring external integrations, and completing performance optimization. Once these steps are completed, the system will be fully ready for production launch.

**Section sources**
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L283-L316)