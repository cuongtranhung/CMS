# Developer Onboarding Guide

<cite>
**Referenced Files in This Document**   
- [docker-compose.yml](file://docker-compose.yml)
- [README.md](file://README.md)
- [CLAUDE.md](file://CLAUDE.md)
- [restart-backend.ps1](file://restart-backend.ps1)
- [test-backend.sh](file://test-backend.sh)
- [frontend/package.json](file://frontend/package.json)
- [backend/CMS.API/Program.cs](file://backend/CMS.API/Program.cs)
- [backend/CMS.Core/Entities/BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs)
- [backend/CMS.Infrastructure/Data/ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs)
- [backend/CMS.Application/DTOs/Common/ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs)
- [frontend/vite.config.ts](file://frontend/vite.config.ts)
- [frontend/src/services/api.ts](file://frontend/src/services/api.ts)
</cite>

## Table of Contents
1. [Development Environment Setup](#development-environment-setup)
2. [IDE Configuration](#ide-configuration)
3. [Backend Development Setup](#backend-development-setup)
4. [Frontend Development Setup](#frontend-development-setup)
5. [Coding Standards and Conventions](#coding-standards-and-conventions)
6. [Code Organization Principles](#code-organization-principles)
7. [Feature Development Process](#feature-development-process)
8. [API Endpoint Creation](#api-endpoint-creation)
9. [Testing Strategies](#testing-strategies)
10. [Debugging Techniques](#debugging-techniques)
11. [Performance Profiling](#performance-profiling)
12. [Hot-Reload Capabilities](#hot-reload-capabilities)
13. [Contribution Workflow](#contribution-workflow)
14. [Code Review Process](#code-review-process)

## Development Environment Setup

The CMS project uses a modern technology stack with ASP.NET Core 8.0 for the backend and React 18.2+ with TypeScript for the frontend. The development environment can be set up using either Docker for containerized development or local installation of dependencies.

For containerized development, use the provided docker-compose.yml file which configures PostgreSQL 15, Redis 7, backend API, and frontend application with proper networking and volume mounts for hot-reload capabilities.

For local development, install the following prerequisites:
- .NET 8.0 SDK
- Node.js 18+ and npm/yarn
- PostgreSQL 15+
- Redis 7+ (optional for caching)
- Visual Studio 2022 or VS Code

**Section sources**
- [README.md](file://README.md#L67-L73)
- [docker-compose.yml](file://docker-compose.yml#L1-L97)

## IDE Configuration

For optimal development experience, configure your IDE with the following settings:

**For Visual Studio Code:**
- Install C# extension for .NET development
- Install ESLint and Prettier for frontend code formatting
- Configure TypeScript 5.2+ support
- Set up debugging configurations for both backend and frontend
- Enable path intellisense for easier import statements

**For Visual Studio 2022:**
- Ensure .NET 8.0 targeting pack is installed
- Configure project dependencies properly
- Set up startup projects for both backend and frontend
- Enable live unit testing if available

The project follows strict type checking in both C# (nullable reference types) and TypeScript (strict mode) to ensure code quality and prevent runtime errors.

**Section sources**
- [README.md](file://README.md#L73)
- [frontend/package.json](file://frontend/package.json#L1-L48)
- [frontend/tsconfig.json](file://frontend/tsconfig.json)

## Backend Development Setup

To set up the backend development environment:

1. Navigate to the backend/CMS.API directory
2. Restore NuGet packages: `dotnet restore`
3. Apply database migrations: `dotnet ef database update`
4. Run the application: `dotnet run`

The backend API will be available at `http://localhost:5002` (HTTP) or `https://localhost:7002` (HTTPS). The Swagger UI for API documentation is accessible at `/swagger`.

For containerized development, use `docker-compose up` to start all services including PostgreSQL, Redis, backend, and frontend with proper dependencies and health checks.

The backend uses Serilog for structured logging with logs stored in the mounted volume. The restart-backend.ps1 script provides a convenient way to restart the backend API by killing the process on port 5002 and starting a new instance.

```mermaid
flowchart TD
Start["Start Development Setup"] --> Prerequisites["Install .NET 8.0 SDK"]
Prerequisites --> Navigate["Navigate to backend/CMS.API"]
Navigate --> Restore["Run 'dotnet restore'"]
Restore --> Migrate["Run 'dotnet ef database update'"]
Migrate --> Run["Run 'dotnet run'"]
Run --> Verify["Verify API at http://localhost:5002"]
Verify --> Complete["Setup Complete"]
Docker["Alternative: Use Docker"] --> Compose["Run 'docker-compose up'"]
Compose --> Verify
```

**Diagram sources**
- [README.md](file://README.md#L77-L84)
- [docker-compose.yml](file://docker-compose.yml#L43-L66)
- [restart-backend.ps1](file://restart-backend.ps1#L1-L31)

**Section sources**
- [README.md](file://README.md#L77-L84)
- [docker-compose.yml](file://docker-compose.yml#L43-L66)
- [restart-backend.ps1](file://restart-backend.ps1#L1-L51)

## Frontend Development Setup

To set up the frontend development environment:

1. Navigate to the frontend directory
2. Install dependencies: `npm install`
3. Start development server: `npm run dev`

The frontend application will be available at `http://localhost:3002`. The project uses Vite 5.0+ as the build tool, providing fast hot-module replacement and an excellent development experience.

Environment variables are configured through Vite's environment system. The VITE_API_BASE_URL is set to `http://localhost:5002` to connect to the backend API, and VITE_SIGNALR_HUB_URL is configured for real-time features.

The frontend stack includes:
- React 18.2+ with TypeScript 5.2+
- Material-UI 5.14+ for UI components
- React Router 6.20+ for routing
- Axios for HTTP requests
- @microsoft/signalr for real-time communication
- Recharts for data visualization
- react-hook-form with yup for form validation

```mermaid
flowchart TD
Start["Start Frontend Setup"] --> Navigate["Navigate to frontend directory"]
Navigate --> Install["Run 'npm install'"]
Install --> Start["Run 'npm run dev'"]
Start --> Verify["Verify app at http://localhost:3002"]
Verify --> Complete["Setup Complete"]
Config["Environment Configuration"] --> Variables["Set VITE_API_BASE_URL=http://localhost:5002"]
Variables --> SignalR["Set VITE_SIGNALR_HUB_URL=http://localhost:5002/hubs"]
SignalR --> Install
```

**Diagram sources**
- [README.md](file://README.md#L88-L94)
- [docker-compose.yml](file://docker-compose.yml#L67-L85)
- [frontend/package.json](file://frontend/package.json#L1-L48)
- [frontend/vite.config.ts](file://frontend/vite.config.ts)

**Section sources**
- [README.md](file://README.md#L88-L94)
- [frontend/package.json](file://frontend/package.json#L1-L48)
- [frontend/vite.config.ts](file://frontend/vite.config.ts)

## Coding Standards and Conventions

The CMS project follows strict coding standards to ensure consistency and maintainability across the codebase.

**C# Coding Standards:**
- Follow SOLID principles and DRY (Don't Repeat Yourself)
- Use dependency injection for all service dependencies
- Implement async/await pattern for all I/O operations
- Follow PascalCase for types, methods, and properties
- Use camelCase for local variables and parameters
- Include XML documentation comments for all public members
- Handle exceptions gracefully with proper logging
- Use nullable reference types to prevent null reference exceptions

**TypeScript Coding Standards:**
- Enable strict mode in tsconfig.json
- Use TypeScript interfaces for all data structures
- Follow camelCase naming convention
- Use PascalCase for component names
- Implement proper type annotations
- Use React hooks following the Rules of Hooks
- Structure custom hooks in the /hooks directory

**Naming Conventions:**
- Controller classes end with "Controller" (e.g., VenuesController)
- DTO classes end with "Dto" (e.g., VenueDto)
- Service classes end with "Service" (e.g., VenueService)
- Repository interfaces start with "I" (e.g., IVenueRepository)
- Component files use PascalCase (e.g., VenueForm.tsx)
- Hook files start with "use" (e.g., useAuth.ts)

All entities inherit from BaseEntity which includes standard audit fields: created_at, updated_at, created_by, updated_by, and deleted_at for soft deletes.

**Section sources**
- [CLAUDE.md](file://CLAUDE.md#L184-L237)
- [backend/CMS.Core/Entities/BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L1-L20)
- [frontend/src/types/index.ts](file://frontend/src/types/index.ts)

## Code Organization Principles

The CMS project follows a clean architecture pattern with clear separation of concerns across multiple layers.

**Backend Architecture:**
- **CMS.API**: Presentation layer containing controllers, middleware, and API configuration
- **CMS.Application**: Application layer with DTOs, interfaces, and business logic services
- **CMS.Core**: Domain layer with entities, enums, and core interfaces
- **CMS.Infrastructure**: Infrastructure layer with data access, repositories, and external service integrations
- **CMS.Tests**: Test layer for unit and integration tests

Controllers follow RESTful conventions with proper HTTP verbs and status codes. API endpoints are versioned via URL path (/api/v1/). The project uses the repository pattern for data access, with generic IRepository and specific repository implementations.

**Frontend Architecture:**
- **components**: Reusable UI components organized by feature or common functionality
- **pages**: Page-level components representing different views in the application
- **services**: API clients and utility functions for communicating with the backend
- **hooks**: Custom React hooks for shared logic
- **contexts**: React Context providers for global state management
- **types**: TypeScript interfaces and types
- **utils**: Helper functions and utilities

The frontend follows a feature-based organization within the pages directory, with each module (Analytics, Bookings, CRM, etc.) having its own subdirectory containing related components.

```mermaid
graph TB
subgraph Backend
API[CMS.API<br>Controllers, Startup]
Application[CMS.Application<br>DTOs, Services]
Core[CMS.Core<br>Entities, Enums]
Infrastructure[CMS.Infrastructure<br>Repositories, DbContext]
API --> Application
Application --> Core
Application --> Infrastructure
Infrastructure --> Core
end
subgraph Frontend
Pages[Pages<br>Feature Modules]
Components[Components<br>Reusable UI]
Services[Services<br>API Clients]
Hooks[Hooks<br>Custom Logic]
Contexts[Contexts<br>Global State]
Types[Types<br>TypeScript Definitions]
Pages --> Components
Pages --> Services
Pages --> Hooks
Pages --> Contexts
Services --> Types
end
API < --> Services
```

**Diagram sources**
- [README.md](file://README.md#L10-L39)
- [project_structure](file://#L1-L200)
- [backend/CMS.API/Program.cs](file://backend/CMS.API/Program.cs#L1-L50)

**Section sources**
- [README.md](file://README.md#L10-L39)
- [project_structure](file://#L1-L200)

## Feature Development Process

The process for adding new features to the CMS application follows a structured approach to ensure consistency and maintainability.

1. **Feature Planning**: Define the requirements, user stories, and acceptance criteria
2. **Database Design**: If new data entities are needed, design the database schema
3. **Backend Implementation**: Create entities, DTOs, repositories, services, and controllers
4. **Frontend Implementation**: Develop components, pages, and integrate with backend APIs
5. **Testing**: Write unit and integration tests for both frontend and backend
6. **Documentation**: Update relevant documentation and API specifications

When modifying existing functionality, follow these guidelines:
- Never break existing API contracts; use versioning for breaking changes
- Write tests to capture current behavior before making changes
- Use feature flags for large changes that need gradual rollout
- Follow the Open/Closed Principle: open for extension, closed for modification

For complex business logic, implement services in the CMS.Application layer that can be easily tested and reused across multiple controllers.

**Section sources**
- [CLAUDE.md](file://CLAUDE.md#L184-L237)
- [backend/CMS.Application/Services/MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L50)
- [frontend/src/services/bookingService.ts](file://frontend/src/services/bookingService.ts#L1-L30)

## API Endpoint Creation

To create new API endpoints in the CMS backend, follow these steps:

1. **Define the DTOs**: Create request and response DTOs in the CMS.Application/DTOs directory
2. **Implement Repository Interface**: Define the data access contract in CMS.Core/Interfaces
3. **Implement Repository**: Create the repository implementation in CMS.Infrastructure/Repositories
4. **Create Controller**: Add a new controller or extend an existing one in CMS.API/Controllers
5. **Register Dependencies**: Register the repository and service in Program.cs
6. **Test the Endpoint**: Verify functionality through manual testing or automated tests

API endpoints should follow RESTful conventions:
- Use proper HTTP verbs (GET, POST, PUT, DELETE)
- Return appropriate status codes (200, 201, 400, 401, 403, 404, 500)
- Use consistent response format with ApiResponse<T> wrapper
- Implement pagination for list endpoints (default: 20 items)
- Include proper error messages and validation details

Authentication and authorization should be handled using JWT Bearer tokens with role-based access control (RBAC). All endpoints requiring authentication should be decorated with the [Authorize] attribute.

```mermaid
sequenceDiagram
participant Client as "Frontend Client"
participant Controller as "API Controller"
participant Service as "Application Service"
participant Repository as "Repository"
participant Database as "PostgreSQL"
Client->>Controller : HTTP Request (POST /api/venues)
Controller->>Controller : Validate input using DTO
Controller->>Service : Call service method
Service->>Repository : Call repository method
Repository->>Database : Execute database operation
Database-->>Repository : Return result
Repository-->>Service : Return entity
Service-->>Controller : Return DTO
Controller-->>Client : Return ApiResponse<VenueDto>
```

**Diagram sources**
- [backend/CMS.API/Controllers/VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L1-L200)
- [backend/CMS.Application/DTOs/Common/ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs#L1-L30)
- [backend/CMS.Infrastructure/Repositories/VenueRepository.cs](file://backend/CMS.Infrastructure/Repositories/VenueRepository.cs#L1-L50)

**Section sources**
- [backend/CMS.API/Controllers/VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L1-L200)
- [backend/CMS.Application/DTOs/Common/ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs#L1-L30)

## Testing Strategies

The CMS project employs a comprehensive testing strategy to ensure reliability and maintainability.

**Unit Testing:**
- Target 80%+ coverage for business logic services
- Focus on services, validators, and calculation engines
- Use xUnit for .NET and Jest/React Testing Library for frontend
- Mock dependencies using Moq for .NET and Jest mocks for frontend
- Test edge cases and error conditions

**Integration Testing:**
- Target 70%+ coverage for API endpoints
- Test controllers, repositories, and database queries
- Use WebApplicationFactory for API integration tests
- TestContainers for database integration tests
- Verify data persistence and retrieval

**End-to-End Testing:**
- Test critical user flows (booking, payment, registration)
- Use Playwright or Cypress for browser automation
- Test real user scenarios across frontend and backend
- Validate data consistency across the system

**Performance Testing:**
- Monitor API response times (P50 < 200ms, P95 < 500ms)
- Test database query performance (< 100ms)
- Load test critical endpoints
- Profile memory usage and identify bottlenecks

The test-backend.sh script provides basic API endpoint testing to verify that core endpoints are functioning correctly. For comprehensive testing, implement unit and integration tests using the appropriate testing frameworks.

**Section sources**
- [CLAUDE.md](file://CLAUDE.md#L230-L237)
- [backend/docs/MODULES_5-10_VALIDATION_PLAN.md](file://backend/docs/MODULES_5-10_VALIDATION_PLAN.md#L716-L737)
- [backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md](file://backend/docs/VALIDATION_SUMMARY_MODULES_5-10.md#L275-L292)
- [test-backend.sh](file://test-backend.sh#L1-L70)

## Debugging Techniques

Effective debugging is essential for maintaining and enhancing the CMS application. The following techniques and tools are recommended:

**Backend Debugging:**
- Use Visual Studio or VS Code debugger with breakpoints
- Examine logs from Serilog (stored in mounted volumes)
- Use Swagger UI to test API endpoints manually
- Enable detailed error messages in Development environment
- Use database query logging to debug EF Core issues
- Implement structured logging with context information

**Frontend Debugging:**
- Use browser developer tools (Chrome DevTools)
- Utilize React Developer Tools extension
- Check console for warnings and errors
- Use Redux DevTools if state management is implemented
- Enable source maps for proper debugging of TypeScript

**API Debugging:**
- Use tools like Postman or curl to test endpoints
- Examine request/response headers and payloads
- Check authentication token validity
- Verify CORS configuration
- Test error handling scenarios

The restart-backend.ps1 script includes health check verification to confirm the API is running properly after restart. The test-backend.sh script provides basic endpoint testing to verify core functionality.

**Section sources**
- [restart-backend.ps1](file://restart-backend.ps1#L33-L51)
- [test-backend.sh](file://test-backend.sh#L1-L70)
- [backend/CMS.API/Program.cs](file://backend/CMS.API/Program.cs#L1-L50)
- [frontend/src/services/api.ts](file://frontend/src/services/api.ts#L1-L30)

## Performance Profiling

The CMS application is designed with performance in mind, targeting specific performance metrics:

- API P50 response time: < 200ms
- API P95 response time: < 500ms
- Page load time: < 2.5s
- Database query time: < 100ms
- Uptime SLA: 99.5%

To achieve these targets, implement the following performance optimization strategies:

**Caching Strategy:**
- Redis for distributed caching with appropriate TTLs
- Court availability: 10 seconds (real-time critical)
- Pricing rules: 1 hour
- User profiles: 30 minutes
- Sessions: 24 hours
- Implement in-memory caching for frequently accessed data

**Database Optimization:**
- Normalize schema to 3NF
- Create appropriate indexes on frequently queried columns
- Use database views for complex queries
- Implement query optimization and execution plan analysis
- Use connection pooling

**Frontend Optimization:**
- Code splitting with dynamic imports
- Lazy loading of components
- Memoization of expensive calculations
- Virtualization of large lists
- Image optimization and lazy loading

**API Optimization:**
- Implement pagination for list endpoints
- Use projection to select only needed fields
- Batch related operations
- Implement efficient data transfer objects
- Use compression for large payloads

Monitor performance using application insights and set up alerts for performance degradation.

**Section sources**
- [README.md](file://README.md#L149-L155)
- [CLAUDE.md](file://CLAUDE.md#L205-L215)
- [backend/CMS.Infrastructure/Data/ApplicationDbContext.cs](file://backend/CMS.Infrastructure/Data/ApplicationDbContext.cs#L1-L50)

## Hot-Reload Capabilities

The CMS development environment supports hot-reload capabilities for both frontend and backend components.

**Frontend Hot-Reload:**
- Vite provides instant feedback on code changes
- Changes to React components, styles, and logic are reflected immediately
- State preservation during hot reload
- Fast rebuild times due to ES modules
- Hot Module Replacement (HMR) for seamless updates

**Backend Hot-Reload:**
- When running in Docker, code changes are mounted to the container
- The application automatically detects changes and restarts
- For local development, manual restart may be required
- Use dotnet watch for file watching and automatic restart

The docker-compose.yml configuration includes volume mounts that enable hot-reload:
- ./backend:/app - mounts the backend source code
- ./frontend:/app - mounts the frontend source code
- /app/node_modules - prevents node_modules from being overwritten

This setup allows developers to make changes to the codebase and see the results immediately without lengthy rebuild processes.

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L64-L65)
- [docker-compose.yml](file://docker-compose.yml#L83-L84)
- [frontend/vite.config.ts](file://frontend/vite.config.ts#L1-L30)

## Contribution Workflow

The contribution workflow for the CMS project follows a structured process to ensure code quality and collaboration:

1. **Create Feature Branch**: Branch from main with a descriptive name (feature/venue-management, bugfix/login-issue)
2. **Implement Changes**: Follow coding standards and best practices
3. **Write Tests**: Implement appropriate unit and integration tests
4. **Commit Changes**: Use conventional commit messages (feat:, fix:, docs:, style:, refactor:, test:, chore:)
5. **Push Branch**: Push to remote repository
6. **Create Pull Request**: Submit pull request with detailed description
7. **Code Review**: Address feedback from reviewers
8. **Merge to Main**: After approval, merge to main branch

For large features, consider using feature flags to enable gradual rollout and testing in production-like environments.

**Section sources**
- [README.md](file://README.md#L165-L167)
- [CLAUDE.md](file://CLAUDE.md#L277-L280)

## Code Review Process

The code review process ensures code quality, knowledge sharing, and adherence to project standards.

**Review Checklist:**
- Code follows established coding standards and conventions
- Proper error handling and logging implemented
- Security considerations addressed (authentication, authorization, input validation)
- Performance implications considered
- Appropriate tests included
- Documentation updated if needed
- No sensitive information exposed
- Code is maintainable and readable

**Review Process:**
1. Pull request is created with a clear description of changes
2. Automated checks run (linting, tests, build)
3. At least one team member reviews the code
4. Reviewer provides feedback and suggestions
5. Author addresses feedback and updates code
6. Reviewer approves when satisfied
7. Code is merged to main branch

Focus areas for code review include:
- Business logic correctness
- Edge case handling
- Security vulnerabilities
- Performance bottlenecks
- Code duplication
- Test coverage
- API contract consistency

The goal of code review is not only to catch bugs but also to improve code quality, share knowledge, and maintain consistency across the codebase.

**Section sources**
- [README.md](file://README.md#L165-L167)
- [CLAUDE.md](file://CLAUDE.md#L184-L237)
- [backend/CMS.Application/DTOs/Common/ApiResponse.cs](file://backend/CMS.Application/DTOs/Common/ApiResponse.cs#L1-L30)