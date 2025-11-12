# Deployment Architecture

<cite>
**Referenced Files in This Document**   
- [docker-compose.yml](file://docker-compose.yml)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [backup_database.sh](file://backups/backup_database.sh)
- [test-backend.sh](file://test-backend.sh)
- [restart-backend.ps1](file://restart-backend.ps1)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Containerization Strategy](#containerization-strategy)
3. [Multi-Container Orchestration](#multi-container-orchestration)
4. [Environment Configuration and Secret Management](#environment-configuration-and-secret-management)
5. [Health Checks and Service Dependencies](#health-checks-and-service-dependencies)
6. [Logging and Monitoring Setup](#logging-and-monitoring-setup)
7. [Deployment Workflows](#deployment-workflows)
8. [Scaling Considerations](#scaling-considerations)
9. [Backup and Disaster Recovery](#backup-and-disaster-recovery)
10. [CI/CD Integration](#cicd-integration)

## Introduction
The CMS (Court Management System) employs a modern containerized deployment architecture designed for consistency across development, staging, and production environments. This document details the deployment infrastructure, focusing on Docker-based containerization, service orchestration via docker-compose, and operational practices for reliable system operation. The architecture comprises multiple services including a .NET backend API, PostgreSQL database, Redis cache, and a React frontend, all orchestrated to ensure high availability, scalability, and maintainability.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L1-L97)

## Containerization Strategy
The CMS application utilizes Docker to containerize each component, ensuring environment consistency and simplifying dependency management. The backend API is built from a Dockerfile located in the CMS.API project directory, while the frontend React application has its own Dockerfile. Each service runs in an isolated container with defined resource boundaries and dependencies.

The backend container is built using the .NET SDK image and hosts the CMS.API application, exposing port 80 internally, which is mapped to port 5002 on the host. The frontend container serves the React application on port 80, exposed as port 3002. Both applications are developed with container-first principles, ensuring minimal configuration differences between environments.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L43-L66)
- [docker-compose.yml](file://docker-compose.yml#L67-L85)

## Multi-Container Orchestration
Service orchestration is managed through docker-compose, defining four primary services: PostgreSQL database, Redis cache, backend API, and frontend application. These services are connected via a shared bridge network named "cms-network", enabling internal communication while exposing only necessary ports to the host.

```mermaid
graph TB
subgraph "CMS Network"
direction LR
Postgres[(PostgreSQL<br/>Port 5432)]
Redis[(Redis<br/>Port 6379)]
Backend[Backend API<br/>Port 5002]
Frontend[Frontend App<br/>Port 3002]
end
Frontend --> Backend
Backend --> Postgres
Backend --> Redis
style Postgres fill:#f9f,stroke:#333
style Redis fill:#bbf,stroke:#333
style Backend fill:#f96,stroke:#333
style Frontend fill:#6f9,stroke:#333
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L5-L97)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L3-L97)

## Environment Configuration and Secret Management
Configuration is managed through environment variables injected into containers at runtime. The backend service uses ASP.NET Core's configuration system with environment-specific settings. Connection strings and Redis configuration are passed via environment variables, allowing different values for development, staging, and production.

Sensitive credentials such as database passwords are currently defined in plain text within the docker-compose file for development purposes. In production, these should be managed through Docker secrets or external configuration management systems. The appsettings.json file contains configuration for Serilog, JWT authentication, and connection strings, with production values pointing to a remote PostgreSQL instance.

```mermaid
flowchart TD
A["Environment Configuration"] --> B["Development"]
A --> C["Production"]
B --> D["docker-compose.yml"]
D --> E["POSTGRES_PASSWORD=postgres_dev_password"]
D --> F["ConnectionStrings__DefaultConnection=..."]
C --> G["External Secret Management"]
G --> H["Docker Secrets"]
G --> I["Hashicorp Vault"]
G --> J["AWS Secrets Manager"]
K["appsettings.json"] --> L["JWT Secret Key"]
K --> M["Serilog Paths"]
K --> N["ProductionConnection"]
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L9-L11)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L2-L6)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L49-L54)
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L38)

## Health Checks and Service Dependencies
The deployment architecture implements comprehensive health checks to ensure service reliability and proper startup sequencing. The PostgreSQL container uses pg_isready to verify database readiness, while Redis employs redis-cli ping to confirm service availability. These health checks are configured with 10-second intervals, 5-second timeouts, and 5 retry attempts before failure.

Service dependencies are explicitly defined using docker-compose's depends_on condition with service_healthy checks. The backend service waits for both PostgreSQL and Redis to be healthy before starting, preventing race conditions during application initialization. The frontend depends on the backend service, ensuring API availability before serving the user interface.

```mermaid
sequenceDiagram
participant Docker as Docker Engine
participant Postgres as PostgreSQL
participant Redis as Redis
participant Backend as Backend API
participant Frontend as Frontend
Docker->>Postgres : Start Container
loop Health Check
Docker->>Postgres : pg_isready -U postgres
Postgres-->>Docker : Ready
end
Docker->>Redis : Start Container
loop Health Check
Docker->>Redis : redis-cli ping
Redis-->>Docker : PONG
end
Docker->>Backend : Start (after Postgres & Redis healthy)
Backend->>Postgres : Connect to Database
Backend->>Redis : Connect to Cache
Backend->>Docker : Report Ready
Docker->>Frontend : Start (after Backend)
Frontend->>Backend : API Requests
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L20-L24)
- [docker-compose.yml](file://docker-compose.yml#L37-L41)
- [docker-compose.yml](file://docker-compose.yml#L57-L60)
- [docker-compose.yml](file://docker-compose.yml#L79-L80)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L20-L41)
- [restart-backend.ps1](file://restart-backend.ps1#L33-L38)
- [test-backend.sh](file://test-backend.sh#L19-L26)

## Logging and Monitoring Setup
Logging is implemented using Serilog with both console and file sinks. The backend service writes logs to a rolling file pattern (logs/cms-.txt) with daily rotation, capturing timestamps, log levels, messages, and exceptions. Log volumes are mounted to preserve logs across container restarts.

The system includes health monitoring endpoints accessible at /health, which are tested by both PowerShell and Bash scripts. These scripts verify API availability and response integrity, providing immediate feedback during deployment and maintenance operations. The architecture also includes a system_health_metrics table for storing performance metrics with appropriate indexing for query efficiency.

```mermaid
flowchart LR
A[Backend API] --> B[Serilog]
B --> C[Console Output]
B --> D[File Sink]
D --> E["logs/cms-.txt<br/>(Daily Rolling)"]
F[Monitoring Scripts] --> G[Health Endpoint]
G --> H[/health]
H --> I[Status Response]
F --> J[Automated Testing]
K[system_health_metrics] --> L[idx_health_measured]
K --> M[measured_at DESC]
```

**Diagram sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L7-L29)
- [migrations/000_create_core_schema.sql](file://migrations/000_create_core_schema.sql#L1004-L1017)
- [test-backend.sh](file://test-backend.sh#L19-L26)
- [restart-backend.ps1](file://restart-backend.ps1#L33-L38)

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L7-L29)
- [test-backend.sh](file://test-backend.sh#L1-L71)
- [restart-backend.ps1](file://restart-backend.ps1#L1-L52)

## Deployment Workflows
The CMS supports multiple deployment workflows for different environments. Development deployments use docker-compose up to start all services with volume mounts for live code reloading. The restart-backend.ps1 script provides a Windows-friendly way to restart the backend API by killing the process on port 5002 and starting a new instance.

For testing, the test-backend.sh script performs automated health checks and endpoint validation, verifying the API's basic functionality. This script tests key endpoints including /health, /api/venues, /api/courts, and /api/bookings, providing immediate feedback on system status.

```mermaid
flowchart TD
A[Development Deployment] --> B[docker-compose up]
B --> C[Volume Mounts]
C --> D[Live Code Reload]
E[Backend Restart] --> F[restart-backend.ps1]
F --> G[Kill Port 5002]
G --> H[Start dotnet run]
H --> I[Test Health Endpoint]
J[API Testing] --> K[test-backend.sh]
K --> L[Health Check]
K --> M[GET /api/venues]
K --> N[GET /api/courts]
K --> O[GET /api/bookings]
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L64-L65)
- [restart-backend.ps1](file://restart-backend.ps1#L1-L52)
- [test-backend.sh](file://test-backend.sh#L1-L71)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L64-L65)
- [restart-backend.ps1](file://restart-backend.ps1#L1-L52)
- [test-backend.sh](file://test-backend.sh#L1-L71)

## Scaling Considerations
The current docker-compose configuration is optimized for development but provides a foundation for scaling in production. The separation of services allows for independent scaling of components based on load patterns. The database and Redis cache are configured with persistent volumes to maintain data integrity during scaling operations.

In production, the backend service can be scaled horizontally by increasing the number of API container instances behind a load balancer. The stateless nature of the backend API enables easy horizontal scaling, while the PostgreSQL database may require read replicas for high-traffic scenarios. Redis persistence is enabled with append-only file (AOF) mode to ensure cache durability.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L36)
- [docker-compose.yml](file://docker-compose.yml#L16-L17)
- [docker-compose.yml](file://docker-compose.yml#L33)

## Backup and Disaster Recovery
A comprehensive backup strategy is implemented through the backup_database.sh script, which performs regular PostgreSQL database dumps. The script generates timestamped backup files and optionally compresses them with gzip to reduce storage requirements. A retention policy keeps only the last 7 compressed backups, automatically removing older archives to manage disk space.

Backups are stored in the ./backups directory with filenames following the pattern backup_YYYYMMDD_HHMMSS.sql. The script includes error handling to detect backup failures and exit with a non-zero status code. In disaster recovery scenarios, backups can be restored using pg_restore or by piping the SQL file directly to psql.

```mermaid
flowchart LR
A[Production Database] --> B[backup_database.sh]
B --> C[Timestamped SQL File]
C --> D[gzip Compression]
D --> E[Compressed Backup]
E --> F[./backups/ directory]
F --> G[Retention Policy]
G --> H[Keep Last 7 Backups]
H --> I[Automatic Cleanup]
J[Disaster] --> K[Restore Process]
K --> L[pg_restore or psql]
L --> M[Recover Database]
```

**Diagram sources**
- [backup_database.sh](file://backups/backup_database.sh#L1-L66)

**Section sources**
- [backup_database.sh](file://backups/backup_database.sh#L1-L66)

## CI/CD Integration
The deployment architecture supports CI/CD integration through scriptable operations and containerized components. The docker-compose setup enables consistent environments from development to production. Automated testing scripts can be integrated into CI pipelines to validate deployments before promotion.

Deployment scripts provide hooks for automated workflows, with clear success/failure indicators through exit codes. The separation of configuration from code allows for environment-specific deployments using the same container images. Future enhancements could include integration with GitHub Actions, GitLab CI, or other pipeline tools to automate building, testing, and deploying container images.

**Section sources**
- [test-backend.sh](file://test-backend.sh#L1-L71)
- [restart-backend.ps1](file://restart-backend.ps1#L1-L52)
- [docker-compose.yml](file://docker-compose.yml#L1-L97)