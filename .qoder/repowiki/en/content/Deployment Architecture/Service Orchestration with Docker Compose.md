# Service Orchestration with Docker Compose

<cite>
**Referenced Files in This Document**   
- [docker-compose.yml](file://docker-compose.yml)
- [restart-backend.ps1](file://restart-backend.ps1)
- [test-backend.ps1](file://test-backend.ps1)
- [test-backend.sh](file://test-backend.sh)
- [backend/CMS.API/Controllers/HealthController.cs](file://backend/CMS.API/Controllers/HealthController.cs)
- [frontend/src/services/api.ts](file://frontend/src/services/api.ts)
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
This document provides comprehensive documentation for the service orchestration of the CMS application using Docker Compose. The system is designed as a multi-container application with a clear separation of concerns between the frontend, backend, database, and caching layers. The orchestration enables efficient development, testing, and deployment workflows by containerizing all components and their dependencies.

The CMS platform is a comprehensive management system for sports facilities, handling venues, bookings, memberships, payments, inventory, and analytics. The Docker Compose configuration enables developers to run the entire stack with a single command, ensuring consistency across development environments while providing flexibility for customization and scaling.

## Project Structure

```mermaid
graph TD
A[docker-compose.yml] --> B[backend]
A --> C[frontend]
A --> D[postgres]
A --> E[redis]
B --> F[CMS.API]
B --> G[CMS.Application]
B --> H[CMS.Core]
B --> I[CMS.Infrastructure]
C --> J[src]
C --> K[public]
D --> L[migrations]
E --> M[data]
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L1-L97)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L1-L97)

## Core Components

The Docker Compose configuration defines four primary services that work together to form the complete CMS application stack. The postgres service provides persistent data storage using PostgreSQL 15, configured with volume mounting for data persistence and automatic initialization of database schema through migration scripts. The redis service offers in-memory caching capabilities with append-only file persistence, enhancing application performance for frequently accessed data. The backend service hosts the .NET API application, built from the CMS.API project with development environment configuration and proper service dependencies. The frontend service runs the React application, configured to communicate with the backend API and automatically reload on code changes.

All services are connected through a custom bridge network named "cms-network", enabling secure inter-container communication while exposing only necessary ports to the host system. The configuration includes health checks for database and cache services, ensuring that dependent services only start when their dependencies are fully operational.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L5-L96)

## Architecture Overview

```mermaid
graph TB
subgraph "Host Machine"
subgraph "Docker Network: cms-network"
Backend[Backend API Service]
Frontend[Frontend React App]
Postgres[(PostgreSQL Database)]
Redis[(Redis Cache)]
end
Browser[Web Browser]
end
Browser --> |HTTP 3002| Frontend
Frontend --> |HTTP 80| Backend
Backend --> |Database Connection| Postgres
Backend --> |Cache Operations| Redis
style Backend fill:#4B9CD3,stroke:#333
style Frontend fill:#61DAFB,stroke:#333
style Postgres fill:#336791,stroke:#333
style Redis fill:#DC382D,stroke:#333
click Backend "https://docs.docker.com/compose/" "Backend Service Configuration"
click Frontend "https://docs.docker.com/compose/" "Frontend Service Configuration"
click Postgres "https://docs.docker.com/compose/" "PostgreSQL Configuration"
click Redis "https://docs.docker.com/compose/" "Redis Configuration"
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L5-L96)

## Detailed Component Analysis

### Service Configuration Analysis

#### Backend API Service
```mermaid
classDiagram
class BackendService {
+container_name : cms-backend
+build_context : ./backend
+dockerfile : CMS.API/Dockerfile
+environment : ASPNETCORE_ENVIRONMENT=Development
+port_mapping : 5002 : 80
+volume_mounts : ./backend : /app, backend_logs : /app/logs
+networks : cms-network
+depends_on : postgres, redis (healthy)
}
class EnvironmentVariables {
+ASPNETCORE_ENVIRONMENT : Development
+ASPNETCORE_URLS : http : //+ : 80
+ConnectionStrings__DefaultConnection : Host=postgres;Port=5432;Database=cms_dev;Username=postgres;Password=postgres_dev_password
+Redis__Configuration : redis : 6379
}
BackendService --> EnvironmentVariables : "uses"
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L43-L66)

#### Database and Cache Services
```mermaid
sequenceDiagram
participant Host
participant Docker
participant Postgres
participant Redis
Host->>Docker : docker-compose up
Docker->>Postgres : Start container
Postgres->>Postgres : Initialize database
Postgres->>Postgres : Apply migrations from ./migrations
Postgres->>Docker : Report healthy
Docker->>Redis : Start container
Redis->>Redis : Start with appendonly yes
Redis->>Docker : Report healthy
Docker->>Backend : Start backend service
Backend->>Postgres : Connect to database
Backend->>Redis : Connect to cache
Backend->>Docker : Application ready
Note over Postgres,Redis : Services start in dependency order<br/>with health checks ensuring readiness
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L5-L42)
- [docker-compose.yml](file://docker-compose.yml#L57-L60)

#### Frontend Service Configuration
```mermaid
flowchart TD
Start([Frontend Service Start]) --> BuildContext["Build Context: ./frontend"]
BuildContext --> Dockerfile["Dockerfile: Dockerfile"]
Dockerfile --> EnvironmentVars["Environment Variables"]
EnvironmentVars --> ApiUrl["VITE_API_BASE_URL=http://localhost:5002"]
EnvironmentVars --> SignalrUrl["VITE_SIGNALR_HUB_URL=http://localhost:5002/hubs"]
EnvironmentVars --> PortMapping["Port Mapping: 3002:80"]
PortMapping --> VolumeMounts["Volume Mounts"]
VolumeMounts --> SourceMount["./frontend:/app"]
VolumeMounts --> NodeModules["/app/node_modules (anonymous volume)"]
VolumeMounts --> Network["Network: cms-network"]
Network --> DependsOn["Depends on: backend"]
DependsOn --> End([Frontend Ready])
style Start fill:#f9f,stroke:#333
style End fill:#f9f,stroke:#333
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L68-L85)

## Dependency Analysis

```mermaid
graph LR
A[Frontend] --> B[Backend]
B --> C[PostgreSQL]
B --> D[Redis]
C --> E[postgres_data Volume]
D --> F[redis_data Volume]
B --> G[backend_logs Volume]
A --> H[./frontend Volume]
B --> I[./backend Volume]
subgraph Volumes
E
F
G
H
I
end
subgraph Networks
J[cms-network]
end
A --> J
B --> J
C --> J
D --> J
style Volumes fill:#f0f0f0,stroke:#666,dashed
style Networks fill:#e0e0e0,stroke:#666,dashed
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml#L86-L97)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L86-L97)

## Performance Considerations

The Docker Compose configuration includes several performance-oriented features. The Redis cache service is configured with append-only file persistence (`--appendonly yes`), providing a balance between data durability and performance. Volume mounts are used for both frontend and backend services, enabling live reloading during development without requiring container rebuilds. The PostgreSQL database uses a dedicated named volume for data storage, ensuring data persistence across container restarts while maintaining good I/O performance.

The service dependencies are carefully orchestrated with health checks, preventing race conditions where the backend might attempt to connect to database or cache services before they are fully ready. This dependency management ensures reliable startup sequences and reduces application errors during initialization. The network configuration uses a custom bridge network, optimizing container-to-container communication within the Docker environment.

## Troubleshooting Guide

Common issues and their solutions:

1. **Database initialization failures**: Ensure migration scripts in the ./migrations directory are valid and compatible with PostgreSQL 15. Check container logs with `docker logs cms-postgres` for specific error messages.

2. **Backend startup failures**: Verify that the CMS.API/Dockerfile exists and is correctly configured. Check that the backend service has sufficient time to build, especially on first run.

3. **Inter-service communication issues**: Confirm all services are connected to the cms-network. Test connectivity using `docker exec` to run network diagnostic commands from within containers.

4. **Volume mount problems**: Ensure the host directories (./backend, ./frontend, ./migrations) exist and have appropriate read permissions. On Windows systems, verify file path compatibility.

5. **Port conflicts**: Check if ports 5432 (PostgreSQL), 6379 (Redis), 5002 (Backend), and 3002 (Frontend) are available on the host machine.

The system includes health check endpoints that can be used for monitoring: the backend exposes a health endpoint at `/health` (implemented in HealthController.cs), and both database and cache services have built-in health checks that Docker uses to determine service readiness.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L20-L24)
- [docker-compose.yml](file://docker-compose.yml#L37-L41)
- [backend/CMS.API/Controllers/HealthController.cs](file://backend/CMS.API/Controllers/HealthController.cs#L1-L19)
- [restart-backend.ps1](file://restart-backend.ps1#L33-L51)

## Conclusion

The Docker Compose configuration provides a robust foundation for developing and running the CMS application. It effectively orchestrates multiple containers with proper dependencies, networking, and data persistence. The setup enables rapid development with live reloading, consistent environments across development teams, and a clear path for potential production deployment with appropriate modifications.

The architecture follows Docker best practices with separation of concerns, proper volume management for data persistence, and health checks for reliable service startup. While currently optimized for development, the configuration could be extended with environment-specific overrides, resource limits, and additional monitoring services for production use. The clear service boundaries and well-defined interfaces make the system maintainable and extensible for future requirements.