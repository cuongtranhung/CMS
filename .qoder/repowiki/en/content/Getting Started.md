# Getting Started

<cite>
**Referenced Files in This Document**   
- [docker-compose.yml](file://docker-compose.yml)
- [appsettings.json](file://backend/CMS.API/appsettings.json)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [README.md](file://README.md)
- [README_MIGRATIONS.md](file://migrations/README_MIGRATIONS.md)
- [test-backend.sh](file://test-backend.sh)
- [test-backend.ps1](file://test-backend.ps1)
- [restart-backend.ps1](file://restart-backend.ps1)
- [package.json](file://frontend/package.json)
- [vite.config.ts](file://frontend/vite.config.ts)
</cite>

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Installation Methods](#installation-methods)
3. [Environment Setup](#environment-setup)
4. [Database Initialization](#database-initialization)
5. [Running the Application](#running-the-application)
6. [Verification Steps](#verification-steps)
7. [Troubleshooting](#troubleshooting)

## Prerequisites

Before installing the CMS project, ensure you have the following prerequisites installed on your system:

- **.NET 8.0 SDK**: Required for building and running the backend API
- **Node.js 18+ and npm/yarn**: Required for frontend development and package management
- **PostgreSQL 15+**: Database server for data storage and management
- **Redis 7+**: Optional caching service for improved performance
- **Docker and Docker Compose**: Required for containerized deployment
- **Visual Studio 2022 or VS Code**: Recommended IDEs for development

**Section sources**
- [README.md](file://README.md#L67-L73)

## Installation Methods

### Docker Deployment (Recommended)

The CMS project provides a complete Docker Compose configuration for easy deployment. This method sets up all required services including PostgreSQL, Redis, backend API, and frontend.

```bash
# Clone the repository
git clone https://github.com/your-repo/cms.git
cd cms

# Start all services using Docker Compose
docker-compose up --build
```

The `docker-compose.yml` file configures the following services:
- **PostgreSQL**: Database service with automatic migration execution
- **Redis**: Caching service with persistence enabled
- **Backend API**: ASP.NET Core application on port 5002
- **Frontend**: React application on port 3002

**Section sources**
- [docker-compose.yml](file://docker-compose.yml#L1-L97)

### Direct Deployment

For direct deployment without Docker, install the required SDKs and run the applications separately.

**Backend Setup:**
```bash
# Navigate to backend directory
cd backend/CMS.API

# Restore NuGet packages
dotnet restore

# Run the application
dotnet run
```

**Frontend Setup:**
```bash
# Navigate to frontend directory
cd frontend

# Install npm packages
npm install

# Start development server
npm run dev
```

**Section sources**
- [README.md](file://README.md#L77-L96)

## Environment Setup

### Configuration Files

The main configuration file for the backend is `appsettings.json`, which contains connection strings and application settings.

**Key Configuration Settings:**
- **ConnectionStrings**: Database and Redis connection information
- **Serilog**: Logging configuration with file output
- **Jwt**: JWT authentication settings
- **AllowedHosts**: CORS configuration

The frontend uses environment variables defined in the build process, with the API base URL configured in `vite.config.ts`.

**Section sources**
- [appsettings.json](file://backend/CMS.API/appsettings.json#L1-L38)
- [vite.config.ts](file://frontend/vite.config.ts#L1-L31)

### Environment Variables

**Backend Environment Variables:**
- `ASPNETCORE_ENVIRONMENT`: Set to "Development" or "Production"
- `ConnectionStrings__DefaultConnection`: Database connection string
- `Redis__Configuration`: Redis server configuration

**Frontend Environment Variables:**
- `VITE_API_BASE_URL`: Base URL for API requests
- `VITE_SIGNALR_HUB_URL`: URL for SignalR real-time communication

## Database Initialization

### Migration Process

The CMS project includes a comprehensive database migration system with SQL scripts located in the `migrations/` directory.

**Migration Files:**
1. `000_create_core_schema.sql` - Core system tables (43 tables)
2. `001_create_public_booking_tables.sql` - Public booking features (8 tables)
3. `002_create_functions_triggers.sql` - Database functions and triggers
4. `003_seed_sample_data.sql` - Sample data for testing
5. `004_add_remaining_30_tables.sql` - Advanced features (29 tables)

**Execution Order:**
```bash
# Execute migrations in order
psql -U postgres -d cms_dev -f migrations/000_create_core_schema.sql
psql -U postgres -d cms_dev -f migrations/001_create_public_booking_tables.sql
psql -U postgres -d cms_dev -f migrations/002_create_functions_triggers.sql
psql -U postgres -d cms_dev -f migrations/003_seed_sample_data.sql
psql -U postgres -d cms_dev -f migrations/004_add_remaining_30_tables.sql
```

**Section sources**
- [README_MIGRATIONS.md](file://migrations/README_MIGRATIONS.md#L1-L206)

### Entity Framework Core

The backend uses Entity Framework Core for database operations. You can also use EF Core commands to manage the database:

```bash
# Apply migrations using EF Core
dotnet ef database update

# Generate new migration
dotnet ef migrations add MigrationName
```

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L32-L34)

## Running the Application

### Starting Services

**Using Docker:**
```bash
# Start all services in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Direct Execution:**
```bash
# Windows PowerShell script to restart backend
./restart-backend.ps1

# Unix shell script to test backend
./test-backend.sh
```

**Section sources**
- [restart-backend.ps1](file://restart-backend.ps1#L1-L31)
- [test-backend.sh](file://test-backend.sh#L1-L51)
- [test-backend.ps1](file://test-backend.ps1#L1-L43)

### Service Management Commands

**Windows:**
```powershell
# Start backend
dotnet run --project backend/CMS.API/CMS.API.csproj

# Stop process on port 5002
Get-NetTCPConnection -LocalPort 5002 | Stop-Process -Force
```

**Unix-based Systems:**
```bash
# Start backend
dotnet run --project backend/CMS.API/CMS.API.csproj

# Stop process on port 5002
lsof -i :5002 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

## Verification Steps

### Health Check

Verify that the application is running by checking the health endpoint:

```bash
# Health check
curl http://localhost:5002/health

# Expected response: {"status":"Healthy"}
```

**Section sources**
- [Program.cs](file://backend/CMS.API/Program.cs#L85-L86)

### API Verification

Test key API endpoints to ensure proper functionality:

```bash
# Test venues endpoint
curl http://localhost:5002/api/venues

# Test courts endpoint
curl http://localhost:5002/api/courts

# Test authentication endpoint
curl -X POST http://localhost:5002/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@cms.com","password":"password"}'
```

**Section sources**
- [test-backend.sh](file://test-backend.sh#L1-L51)

### UI Access

1. Open your browser and navigate to `http://localhost:3002`
2. Verify that the login page loads correctly
3. Check that all static assets (CSS, JavaScript) are loading
4. Test basic navigation between pages

The frontend is configured to proxy API requests to the backend service running on port 5002.

**Section sources**
- [vite.config.ts](file://frontend/vite.config.ts#L22-L28)

## Troubleshooting

### Common Issues and Solutions

**Database Connection Issues:**
- Verify PostgreSQL is running and accessible
- Check connection string in `appsettings.json`
- Ensure ports are not blocked by firewall
- Confirm database name, username, and password

**Migration Errors:**
- Ensure migrations are executed in the correct order
- Verify database user has sufficient privileges
- Check for syntax errors in SQL files
- Confirm database encoding is UTF-8

**Service Startup Problems:**
- Check that required ports (5002, 5432, 6379) are not in use
- Verify all dependencies are installed
- Check file permissions for configuration files
- Review logs for specific error messages

**Frontend-Backend Communication:**
- Verify CORS settings in backend
- Check API URL configuration in frontend
- Ensure both services are running
- Test API endpoints directly with curl or Postman

**Section sources**
- [README.md](file://README.md#L100-L107)
- [docker-compose.yml](file://docker-compose.yml#L50-L53)