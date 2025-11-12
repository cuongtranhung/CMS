# Technology Stack

<cite>
**Referenced Files in This Document**   
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [package.json](file://frontend/package.json)
- [vite.config.ts](file://frontend/vite.config.ts)
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)
- [CMS.Infrastructure.csproj](file://backend/CMS.Infrastructure/CMS.Infrastructure.csproj)
- [signalr.ts](file://frontend/src/services/signalr.ts)
- [api.ts](file://frontend/src/services/api.ts)
- [docker-compose.yml](file://docker-compose.yml)
</cite>

## Table of Contents
1. [Full-Stack Technology Overview](#full-stack-technology-overview)
2. [Backend Technology Stack](#backend-technology-stack)
3. [Frontend Technology Stack](#frontend-technology-stack)
4. [Database and Caching](#database-and-caching)
5. [Supporting Technologies](#supporting-technologies)
6. [Framework Configuration](#framework-configuration)
7. [Version Compatibility Matrix](#version-compatibility-matrix)
8. [Dependency Management](#dependency-management)

## Full-Stack Technology Overview

The CMS (Court Management System) employs a modern full-stack architecture with a clear separation of concerns between frontend and backend components. The technology stack has been carefully selected to provide high performance, scalability, maintainability, and developer productivity.

The system follows a microservices-inspired architecture with a single backend API serving a rich frontend application. The backend is built on ASP.NET Core 8.0, providing a robust, high-performance foundation for the API layer. The frontend leverages React 18.2+ with TypeScript 5.2+ to create a dynamic, responsive user interface. PostgreSQL 15+ serves as the primary relational database, while Redis provides optional caching capabilities for improved performance.

This technology combination enables real-time features through SignalR, comprehensive logging with Serilog, interactive API documentation via Swagger, and efficient frontend builds using Vite. The stack supports the complex requirements of sports court management, including booking systems, membership management, inventory tracking, and analytics.

**Section sources**
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)
- [package.json](file://frontend/package.json)
- [docker-compose.yml](file://docker-compose.yml)

## Backend Technology Stack

The backend of the CMS is built on ASP.NET Core 8.0, Microsoft's modern, high-performance, cross-platform framework for building web applications and APIs. ASP.NET Core 8.0 was selected for its exceptional performance characteristics, robust security features, and extensive ecosystem.

The framework provides built-in support for dependency injection, configuration management, logging, and health checks, which are all leveraged in the CMS implementation. The modular middleware pipeline allows for flexible request processing, and the framework's native support for asynchronous programming enables efficient handling of I/O operations.

ASP.NET Core's strong typing and compile-time checking, combined with C#'s rich feature set, contribute to code reliability and maintainability. The framework's excellent tooling support and extensive documentation ecosystem further enhance developer productivity.

The backend follows a layered architecture with clear separation between API controllers, application services, domain entities, and data access components. This architecture promotes testability, maintainability, and adherence to SOLID principles.

**Section sources**
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [CMS.Infrastructure.csproj](file://backend/CMS.Infrastructure/CMS.Infrastructure.csproj)

## Frontend Technology Stack

The frontend of the CMS is built using React 18.2+ with TypeScript 5.2+, providing a modern, component-based architecture for building user interfaces. React was chosen for its component reusability, virtual DOM for efficient rendering, and strong ecosystem of libraries and tools.

TypeScript enhances the development experience by providing static typing, which catches errors at compile time, improves code documentation, and enables better tooling support with IntelliSense and refactoring capabilities. The combination of React and TypeScript results in more maintainable, scalable, and robust frontend code.

The UI components are organized in a modular structure with clear separation between presentational components and business logic. The application uses React Router for client-side routing, enabling a single-page application (SPA) experience with smooth navigation between different views.

State management is handled through React's built-in hooks (useState, useEffect, useContext) combined with React Hook Form for form handling and validation. For more complex state scenarios, the application leverages custom hooks and context providers to share state across components.

**Section sources**
- [package.json](file://frontend/package.json)
- [vite.config.ts](file://frontend/vite.config.ts)
- [tsconfig.json](file://frontend/tsconfig.json)

## Database and Caching

The CMS uses PostgreSQL 15+ as its primary relational database, chosen for its robustness, reliability, and advanced feature set. PostgreSQL provides excellent support for complex queries, transactions, and data integrity constraints, making it ideal for the CMS's requirements.

The database schema is managed through Entity Framework Core 8.0 with code-first migrations, allowing for version-controlled database schema changes. This approach enables consistent database evolution across development, testing, and production environments.

PostgreSQL extensions are utilized to enhance functionality:
- `uuid-ossp` for UUID generation
- `pg_trgm` for trigram matching in text search operations

For caching, the CMS supports both in-memory caching and Redis. The system is configured with ASP.NET Core's built-in memory cache for basic caching needs. Additionally, Redis caching is available as an optional configuration, providing distributed caching capabilities for improved performance in clustered environments.

The docker-compose.yml file defines both PostgreSQL and Redis services, facilitating local development and testing of the complete stack. The PostgreSQL container uses version 15-alpine, while Redis uses version 7-alpine, ensuring compatibility with the application requirements.

```mermaid
graph TD
A[Frontend] --> B[Backend API]
B --> C[PostgreSQL Database]
B --> D[Redis Cache]
D --> E[(Key-Value Store)]
C --> F[(Relational Database)]
subgraph "Data Layer"
C
D
end
subgraph "Application Layer"
B
end
subgraph "Presentation Layer"
A
end
```

**Diagram sources**
- [docker-compose.yml](file://docker-compose.yml)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [Program.cs](file://backend/CMS.API/Program.cs)

**Section sources**
- [docker-compose.yml](file://docker-compose.yml)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [000_create_extensions.sql](file://migrations/000_create_extensions.sql)

## Supporting Technologies

The CMS leverages several supporting technologies to enhance functionality, developer experience, and operational capabilities.

### SignalR for Real-time Communication
SignalR enables real-time features in the CMS, allowing the server to push updates to connected clients instantly. This is particularly valuable for features like court status updates, booking confirmations, and staff shift notifications.

The backend configures SignalR through the `AddSignalR()` method in Program.cs, while the frontend uses the `@microsoft/signalr` package to establish connections and handle events. The SignalR service in the frontend provides a clean abstraction for connecting to hubs, subscribing to events, and managing connection lifecycle.

### Serilog for Structured Logging
Serilog provides structured logging capabilities, replacing the default ASP.NET Core logging system. This enables more effective log analysis and monitoring. The configuration in appsettings.json specifies both console and file sinks, with daily rolling log files for easier log management.

Serilog's structured approach allows for richer log data with properties that can be easily queried and analyzed. The logging configuration includes enrichment from the log context, providing additional contextual information for troubleshooting.

### Swagger for API Documentation
Swagger (via Swashbuckle) provides interactive API documentation, making it easier for developers to understand and test the API endpoints. The configuration in Program.cs enables Swagger generation with custom metadata about the API.

The API documentation is accessible at `/swagger` and provides detailed information about endpoints, request/response formats, and authentication requirements. This self-documenting API approach reduces the learning curve for new developers and facilitates integration with external systems.

### Vite for Frontend Build
Vite serves as the frontend build tool, providing a fast development server with hot module replacement (HMR) and an optimized build process for production. Vite's use of native ES modules in development results in faster startup times compared to traditional bundlers.

The Vite configuration includes aliases for common paths (e.g., @ for src), improving import readability and maintainability. The development server is configured to proxy API requests to the backend, simplifying development with the full stack.

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [package.json](file://frontend/package.json)
- [vite.config.ts](file://frontend/vite.config.ts)
- [signalr.ts](file://frontend/src/services/signalr.ts)

## Framework Configuration

### Backend Configuration (Program.cs and appsettings.json)
The backend configuration follows ASP.NET Core's recommended patterns for service registration and middleware configuration.

In Program.cs, services are registered with the dependency injection container, including:
- Entity Framework Core with PostgreSQL
- Custom repositories
- SignalR
- Memory cache
- CORS policies
- Health checks

The HTTP request pipeline is configured with appropriate middleware for HTTPS redirection, CORS, authorization, and routing. The Swagger middleware is conditionally enabled in development environments.

The appsettings.json file contains configuration for:
- Database connection strings
- Serilog settings
- JWT authentication parameters
- Allowed hosts

The connection string configuration includes separate entries for default and production connections, facilitating environment-specific configuration. The Serilog configuration specifies both console and file output with daily rolling intervals.

### Frontend Configuration (vite.config.ts and package.json)
The frontend configuration is managed through Vite and npm scripts. The Vite configuration sets up:
- React plugin for JSX processing
- Path aliases for easier imports
- Development server on port 3002
- Proxy to the backend API on port 5002

The package.json file defines scripts for development, building, linting, and previewing the application. The dependencies include React, Material-UI components, Axios for HTTP requests, and various utility libraries.

```mermaid
classDiagram
class Program {
+WebApplicationBuilder builder
+ConfigureSerilog()
+AddControllers()
+AddSwaggerGen()
+AddDbContext~ApplicationDbContext~
+AddScoped~IVenueRepository, VenueRepository~
+AddSignalR()
+AddMemoryCache()
+AddCors()
+AddHealthChecks()
+Build() WebApplication
}
class Startup {
+ConfigureServices(IServiceCollection services)
+Configure(IApplicationBuilder app, IWebHostEnvironment env)
}
class appsettings_json {
+ConnectionStrings
+Serilog
+AllowedHosts
+Jwt
}
class vite_config_ts {
+plugins[react()]
+resolve.alias
+server.port
+server.proxy
}
class package_json {
+scripts
+dependencies
+devDependencies
}
Program --> appsettings_json : "reads configuration from"
vite_config_ts --> package_json : "used by scripts in"
Program --> Startup : "replaces"
```

**Diagram sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [vite.config.ts](file://frontend/vite.config.ts)
- [package.json](file://frontend/package.json)

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [vite.config.ts](file://frontend/vite.config.ts)

## Version Compatibility Matrix

The CMS technology stack maintains careful version compatibility across all components:

| Component | Version | Notes |
|---------|--------|-------|
| **Backend** | | |
| ASP.NET Core | 8.0 | Target framework |
| Entity Framework Core | 8.0 | Database ORM |
| Npgsql | 8.0 | PostgreSQL provider |
| Serilog | 8.0 | Structured logging |
| SignalR | 1.1.0 | Real-time communication |
| **Frontend** | | |
| React | 18.2.0 | UI library |
| TypeScript | 5.2.2 | Superset of JavaScript |
| Vite | 5.4.20 | Build tool |
| **Database** | | |
| PostgreSQL | 15-alpine | Primary database |
| Redis | 7-alpine | Caching |
| **Client Libraries** | | |
| @microsoft/signalr | 8.0.0 | SignalR client |
| axios | 1.6.2 | HTTP client |

The version selection ensures compatibility between related components, particularly between the .NET backend and its dependencies. The frontend dependencies are also carefully versioned to avoid conflicts, with compatible versions of React, TypeScript, and associated tooling.

**Section sources**
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)
- [CMS.Infrastructure.csproj](file://backend/CMS.Infrastructure/CMS.Infrastructure.csproj)
- [package.json](file://frontend/package.json)
- [docker-compose.yml](file://docker-compose.yml)

## Dependency Management

### Backend Dependency Management
The backend uses NuGet for dependency management, with dependencies declared in .csproj files. The CMS.API.csproj and CMS.Infrastructure.csproj files specify all required packages and their versions.

Key dependencies include:
- **Microsoft.EntityFrameworkCore**: 8.0.0 - Core ORM functionality
- **Npgsql.EntityFrameworkCore.PostgreSQL**: 8.0.0 - PostgreSQL provider
- **Swashbuckle.AspNetCore**: 6.5.0 - Swagger integration
- **Serilog.AspNetCore**: 8.0.0 - Structured logging
- **Microsoft.AspNetCore.SignalR**: 1.1.0 - Real-time communication
- **StackExchange.Redis**: 2.7.10 - Redis client

The project uses explicit versioning to ensure consistent builds across environments. Project references are used to connect the API layer with the Application and Infrastructure layers, maintaining proper architectural boundaries.

### Frontend Dependency Management
The frontend uses npm for dependency management, with dependencies declared in package.json. The package-lock.json file ensures reproducible installs by locking dependency versions.

Key dependencies include:
- **React ecosystem**: react, react-dom, react-router-dom
- **UI components**: @mui/material, @mui/icons-material
- **State management**: react-hook-form, @hookform/resolvers
- **HTTP client**: axios
- **Real-time**: @microsoft/signalr
- **Build tooling**: vite, @vitejs/plugin-react

The dependency strategy balances functionality with bundle size considerations. DevDependencies are separated from production dependencies, and the build process optimizes the final bundle for production deployment.

The alias configuration in both vite.config.ts and tsconfig.json improves code maintainability by providing shorter, more readable import paths, reducing the risk of broken imports when files are moved.

**Section sources**
- [CMS.API.csproj](file://backend/CMS.API/CMS.API.csproj)
- [CMS.Infrastructure.csproj](file://backend/CMS.Infrastructure/CMS.Infrastructure.csproj)
- [package.json](file://frontend/package.json)
- [vite.config.ts](file://frontend/vite.config.ts)
- [tsconfig.json](file://frontend/tsconfig.json)