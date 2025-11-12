# Containerization Strategy

<cite>
**Referenced Files in This Document**   
- [docker-compose.yml](file://docker-compose.yml)
- [CMS.API\Controllers\HealthController.cs](file://backend/CMS.API/Controllers/HealthController.cs)
- [vite.config.ts](file://frontend/vite.config.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Containerization Overview](#containerization-overview)
3. [Docker Compose Architecture](#docker-compose-architecture)
4. [Backend API Containerization](#backend-api-containerization)
5. [Frontend Application Containerization](#frontend-application-containerization)
6. [Service Dependencies and Health Checks](#service-dependencies-and-health-checks)
7. [Environment Configuration and Variable Injection](#environment-configuration-and-variable-injection)
8. [Networking and Volume Management](#networking-and-volume-management)
9. [Development Workflow Integration](#development-workflow-integration)
10. [Best Practices and Optimization](#best-practices-and-optimization)

## Introduction
This document details the containerization strategy implemented for the CMS platform, focusing on the orchestration of backend and frontend components using Docker. The architecture enables consistent deployment across environments, simplifies dependency management, and supports seamless development workflows. The system leverages Docker Compose to coordinate multiple services including the .NET backend API, React frontend, PostgreSQL database, and Redis cache.

## Containerization Overview
The CMS platform employs containerization to ensure environment consistency from development to production. The strategy encapsulates the backend API, frontend application, and supporting services into isolated containers that can be reliably deployed across different environments. This approach eliminates "it works on my machine" issues and enables reproducible builds through declarative configuration.

```mermaid
graph TB
subgraph "CMS Containerized Architecture"
Frontend[Frontend React App]
Backend[Backend API Service]
Postgres[(PostgreSQL Database)]
Redis[(Redis Cache)]
end
Frontend --> Backend
Backend --> Postgres
Backend --> Redis
Client[Client Browser] --> Frontend
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)

## Docker Compose Architecture
The container orchestration is managed through docker-compose.yml, which defines four primary services: PostgreSQL database, Redis cache, backend API, and frontend application. The configuration uses Docker Compose version 3.8, ensuring compatibility with modern Docker installations. All services are connected through a custom bridge network named "cms-network," enabling internal service communication while maintaining isolation from other systems.

```mermaid
graph TD
A["docker-compose.yml"] --> B["postgres:15-alpine"]
A --> C["redis:7-alpine"]
A --> D["backend API"]
A --> E["frontend React App"]
B --> F["postgres_data Volume"]
C --> G["redis_data Volume"]
D --> H["backend_logs Volume"]
D --> I["./backend Mount"]
E --> J["./frontend Mount"]
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)

## Backend API Containerization
The backend API service is built from the ./backend context using the Dockerfile located at CMS.API/Dockerfile. The container runs on port 80 internally, mapped to host port 5002, allowing access to the .NET application through http://localhost:5002. The service configuration includes environment variables for ASP.NET Core settings, database connection strings, and Redis configuration, enabling proper integration with dependent services.

The backend container mounts the local ./backend directory to /app within the container, facilitating live code reloading during development. This volume mapping allows developers to make code changes without rebuilding the container. Additionally, a dedicated backend_logs volume persists application logs, ensuring they survive container restarts.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)

## Frontend Application Containerization
The frontend React application is containerized using a Dockerfile in the root of the frontend directory. Built from the ./frontend context, the container exposes the application on port 80, mapped to host port 3002 for external access. Environment variables VITE_API_BASE_URL and VITE_SIGNALR_HUB_URL are injected to configure API endpoints, pointing to the backend service running on localhost:5002.

The frontend container implements a two-volume strategy: the local ./frontend directory is mounted to /app for live development, while /app/node_modules is declared as an anonymous volume to prevent host node_modules from overriding the container's dependencies. This configuration ensures that npm packages installed within the container are preserved and not affected by the host filesystem.

```mermaid
flowchart TD
A["Frontend Build Process"] --> B["Read vite.config.ts"]
B --> C["Set API Base URL"]
C --> D["Set SignalR Hub URL"]
D --> E["Build React Application"]
E --> F["Serve on Port 80"]
F --> G["Map to Host Port 3002"]
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml)
- [vite.config.ts](file://frontend/vite.config.ts)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)
- [vite.config.ts](file://frontend/vite.config.ts)

## Service Dependencies and Health Checks
The containerization strategy implements a robust dependency management system through Docker Compose's depends_on condition. The backend service waits for both postgres and redis services to be healthy before starting, ensuring database and cache availability. Each infrastructure service includes comprehensive health checks: PostgreSQL uses pg_isready to verify database readiness, while Redis executes redis-cli ping to confirm service availability.

The health check configurations are tuned for reliability, with 10-second intervals, 5-second timeouts, and 5 retry attempts before marking a service as unhealthy. This prevents premature startup of dependent services and ensures system stability during initialization. The frontend service depends only on the backend, reflecting the actual runtime dependencies of the application architecture.

```mermaid
sequenceDiagram
participant DockerCompose
participant Postgres
participant Redis
participant Backend
participant Frontend
DockerCompose->>Postgres : Start Service
DockerCompose->>Redis : Start Service
loop Health Check
Postgres-->>DockerCompose : pg_isready -U postgres
Redis-->>DockerCompose : redis-cli ping
end
DockerCompose->>Backend : Start (after Postgres & Redis healthy)
DockerCompose->>Frontend : Start (after Backend)
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)

## Environment Configuration and Variable Injection
Environment variables are injected into containers to configure application behavior without modifying container images. The backend service receives ASPNETCORE_ENVIRONMENT=Development to enable development-specific features and logging. Connection strings are passed securely through environment variables, with the DefaultConnection pointing to the postgres service using internal Docker networking.

The frontend application receives API endpoint configurations through VITE_API_BASE_URL and VITE_SIGNALR_HUB_URL, allowing the React application to communicate with the backend API. These environment variables are set at container runtime, enabling different configurations for various deployment environments without rebuilding the container image.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)

## Networking and Volume Management
All services are connected through the cms-network bridge network, enabling internal communication via service names as hostnames. This allows the backend to connect to postgres and redis using their service names rather than IP addresses, simplifying configuration and improving portability.

The strategy employs multiple volume types: named volumes (postgres_data, redis_data, backend_logs) for persistent data storage, and bind mounts (./backend, ./frontend) for development synchronization. The named volumes use the local driver, storing data on the host machine and preserving database state and logs across container restarts.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)

## Development Workflow Integration
The containerization strategy is designed to support efficient development workflows. The volume mounts enable live code reloading, where changes to source files are immediately reflected in the running containers. Developers can work on the backend C# code or frontend React components using their preferred IDE, with changes automatically available in the containerized environment.

Supporting scripts like restart-backend.ps1 demonstrate integration with the containerization strategy, providing convenient utilities for managing the backend service during development. The health check system ensures that services are fully operational before dependent components start, reducing debugging time for connectivity issues.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)
- [restart-backend.ps1](file://restart-backend.ps1)

## Best Practices and Optimization
The containerization implementation follows several Docker best practices. The use of Alpine-based images (postgres:15-alpine, redis:7-alpine) reduces image size and attack surface. Service health checks ensure reliable startup sequences, while explicit network configuration provides isolation and predictable service discovery.

For production deployment, the strategy could be enhanced with multi-stage Docker builds to minimize image sizes, though this configuration prioritizes development convenience. The separation of concerns between services follows microservices principles, allowing independent scaling and maintenance. Security could be further improved by using Docker secrets for sensitive configuration rather than environment variables.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)