# Development Guide - CMS

Hướng dẫn phát triển cho dự án Sports Court Management System.

## 📋 Prerequisites

### Required Software
- **.NET SDK 8.0+**: [Download](https://dotnet.microsoft.com/download)
- **Node.js 18+**: [Download](https://nodejs.org/)
- **PostgreSQL 15+**: [Download](https://www.postgresql.org/download/)
- **Redis 7+** (Optional): [Download](https://redis.io/download)
- **Docker Desktop** (Optional): [Download](https://www.docker.com/products/docker-desktop)

### Development Tools
- **Visual Studio 2022** or **VS Code**
- **Postman** or **Insomnia** for API testing
- **pgAdmin 4** or **DBeaver** for database management

## 🚀 Quick Start

### 1. Clone and Setup

```bash
cd /mnt/c/Users/Admin/source/repos/CMS
```

### 2. Backend Setup

```bash
cd backend

# Restore dependencies
dotnet restore

# Update database connection in appsettings.json
# For local development, use the local PostgreSQL instance

# Run migrations
cd CMS.API
dotnet ef database update

# Run the API
dotnet run
```

Backend API will be available at: `https://localhost:5001`
Swagger UI: `https://localhost:5001/swagger`

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your configuration
# VITE_API_BASE_URL=http://localhost:5000

# Start development server
npm run dev
```

Frontend will be available at: `http://localhost:5173`

### 4. Using Docker (Alternative)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 🏗️ Project Architecture

### Clean Architecture Layers

```
CMS.API (Presentation Layer)
    ├── Controllers - REST API endpoints
    ├── Hubs - SignalR real-time hubs
    ├── Middleware - Custom middleware
    └── Extensions - Service extensions

CMS.Application (Application Layer)
    ├── DTOs - Data Transfer Objects
    ├── Services - Business logic services
    ├── Validators - Input validation
    └── Mappings - AutoMapper profiles

CMS.Core (Domain Layer)
    ├── Entities - Domain models
    ├── Interfaces - Repository interfaces
    ├── Enums - Domain enumerations
    └── Exceptions - Domain exceptions

CMS.Infrastructure (Infrastructure Layer)
    ├── Data - Database context
    ├── Repositories - Data access implementation
    ├── Services - External service integrations
    └── Caching - Redis/Memory cache
```

### Frontend Architecture

```
frontend/src
    ├── components - Reusable UI components
    ├── pages - Page-level components
    ├── features - Feature-specific modules
    ├── services - API clients and utilities
    ├── hooks - Custom React hooks
    ├── contexts - React Context providers
    ├── types - TypeScript type definitions
    └── utils - Helper functions
```

## 🗄️ Database

### Local Development Database

```bash
# Create local database
createdb cms_dev

# Run migrations in order
psql -d cms_dev -f migrations/000_create_extensions.sql
psql -d cms_dev -f migrations/001_create_base_tables.sql
psql -d cms_dev -f migrations/002_create_functions_triggers.sql
psql -d cms_dev -f migrations/003_seed_sample_data.sql
```

### Production Database

**Connection Details**:
- Host: 125.212.235.148
- Port: 63432
- Database: 911db
- Username: postgres
- Password: password

**Important**: Never commit production credentials. Use environment variables.

## 🧪 Testing

### Backend Tests

```bash
cd backend/CMS.Tests
dotnet test
```

### Frontend Tests

```bash
cd frontend
npm run test
```

## 📝 Coding Standards

### C# Backend

- Follow C# naming conventions (PascalCase for classes/methods, camelCase for local variables)
- Use `async/await` for all I/O operations
- Implement repository pattern for data access
- Use dependency injection
- Add XML comments for public APIs
- Keep controllers thin - move logic to services

**Example Controller**:

```csharp
[ApiController]
[Route("api/[controller]")]
public class VenuesController : ControllerBase
{
    private readonly IVenueService _venueService;

    public VenuesController(IVenueService venueService)
    {
        _venueService = venueService;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<VenueDto>>> GetVenues()
    {
        var venues = await _venueService.GetAllVenuesAsync();
        return Ok(venues);
    }
}
```

### TypeScript Frontend

- Use functional components with hooks
- Follow React best practices
- Use TypeScript for type safety
- Implement proper error handling
- Keep components small and focused
- Use Material-UI components consistently

**Example Component**:

```typescript
import { useState, useEffect } from 'react'
import { Venue } from '@types'
import { api } from '@services/api'

export const VenueList: React.FC = () => {
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        const response = await api.get<Venue[]>('/venues')
        setVenues(response.data)
      } catch (error) {
        console.error('Error fetching venues:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchVenues()
  }, [])

  if (loading) return <div>Loading...</div>

  return (
    <div>
      {venues.map(venue => (
        <div key={venue.id}>{venue.name}</div>
      ))}
    </div>
  )
}
```

## 🔧 Common Tasks

### Adding a New Entity

1. Create entity in `CMS.Core/Entities`
2. Add DbSet to `ApplicationDbContext`
3. Create migration: `dotnet ef migrations add AddEntityName`
4. Update database: `dotnet ef database update`
5. Create DTOs in `CMS.Application/DTOs`
6. Implement repository in `CMS.Infrastructure/Repositories`
7. Create service in `CMS.Application/Services`
8. Add controller in `CMS.API/Controllers`

### Adding a New API Endpoint

1. Create/update service method
2. Add controller action
3. Test with Swagger/Postman
4. Create TypeScript types in frontend
5. Add API client method
6. Implement UI component

### Working with SignalR

**Backend Hub**:
```csharp
public class CourtStatusHub : Hub
{
    public async Task SendCourtStatusUpdate(Guid courtId, CourtStatus status)
    {
        await Clients.All.SendAsync("ReceiveCourtStatus", courtId, status);
    }
}
```

**Frontend Client**:
```typescript
import { signalRService } from '@services/signalr'

// Connect
await signalRService.connect('court-status')

// Listen for updates
signalRService.on('ReceiveCourtStatus', (courtId, status) => {
  console.log(`Court ${courtId} status: ${status}`)
})

// Disconnect
await signalRService.disconnect()
```

## 🐛 Debugging

### Backend Debugging

- Use Visual Studio or VS Code debugger
- Check logs in `logs/` folder
- Use Serilog for structured logging
- Enable detailed errors in Development mode

### Frontend Debugging

- Use React DevTools browser extension
- Check browser console for errors
- Use Network tab to inspect API calls
- Enable Redux DevTools for state debugging

## 📦 Deployment

### Backend Deployment

```bash
# Publish for production
dotnet publish -c Release -o ./publish

# Deploy to IIS or Linux server
```

### Frontend Deployment

```bash
# Build for production
npm run build

# Deploy dist/ folder to web server or CDN
```

### Docker Deployment

```bash
# Build images
docker-compose build

# Deploy to production
docker-compose -f docker-compose.prod.yml up -d
```

## 🔐 Security Checklist

- [ ] Never commit sensitive data (passwords, API keys)
- [ ] Use environment variables for configuration
- [ ] Implement JWT authentication
- [ ] Validate all user inputs
- [ ] Use parameterized queries (EF Core does this automatically)
- [ ] Implement CORS properly
- [ ] Use HTTPS in production
- [ ] Hash passwords with bcrypt
- [ ] Implement rate limiting
- [ ] Regular security audits

## 📚 Additional Resources

- [ASP.NET Core Documentation](https://docs.microsoft.com/en-us/aspnet/core/)
- [React Documentation](https://react.dev/)
- [Material-UI Documentation](https://mui.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [SignalR Documentation](https://docs.microsoft.com/en-us/aspnet/core/signalr/)

## 🤝 Contributing

1. Create feature branch from `develop`
2. Follow coding standards
3. Write tests for new features
4. Update documentation
5. Submit pull request

## ❓ Getting Help

- Check documentation in `/docs` folder
- Review existing code examples
- Contact team lead for clarification
- Check GitHub issues for known problems
