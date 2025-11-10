# Project Structure - CMS

Complete directory structure for Sports Court Management System.

## 📁 Root Directory

```
CMS/
├── .editorconfig                 # Editor configuration
├── .gitignore                    # Git ignore rules
├── README.md                     # Project overview
├── DEVELOPMENT_GUIDE.md          # Development guide
├── PROJECT_STRUCTURE.md          # This file
├── docker-compose.yml            # Docker compose configuration
│
├── backend/                      # ASP.NET Core backend
│   ├── CMS.sln                  # Visual Studio solution
│   ├── CMS.API/                 # Web API project
│   ├── CMS.Core/                # Domain layer
│   ├── CMS.Infrastructure/      # Infrastructure layer
│   ├── CMS.Application/         # Application layer
│   └── CMS.Tests/               # Test project
│
├── frontend/                     # React frontend
│   ├── package.json             # Node dependencies
│   ├── vite.config.ts           # Vite configuration
│   ├── tsconfig.json            # TypeScript configuration
│   ├── index.html               # HTML entry point
│   ├── public/                  # Static assets
│   └── src/                     # Source code
│
├── mobile/                       # Flutter mobile apps (future)
│   ├── ios/                     # iOS app
│   └── android/                 # Android app
│
├── migrations/                   # Database migrations
│   ├── README.md                # Migration guide
│   ├── 000_create_extensions.sql
│   ├── 001_create_base_tables.sql
│   ├── 002_create_functions_triggers.sql
│   └── 003_seed_sample_data.sql
│
└── docs/                         # Documentation
    ├── PRD_Part1_Business_Product.md
    ├── PRD_Part2_Technical_Implementation.md
    └── UI_MOCKUPS_MODULE*.md
```

## 🎯 Backend Structure (ASP.NET Core)

```
backend/
├── CMS.API/                      # Presentation Layer
│   ├── Controllers/             # REST API controllers
│   │   ├── VenuesController.cs
│   │   ├── CourtsController.cs
│   │   ├── BookingsController.cs
│   │   ├── UsersController.cs
│   │   └── PaymentsController.cs
│   ├── Hubs/                    # SignalR hubs
│   │   ├── CourtStatusHub.cs
│   │   └── NotificationHub.cs
│   ├── Middleware/              # Custom middleware
│   │   ├── ExceptionMiddleware.cs
│   │   └── LoggingMiddleware.cs
│   ├── Extensions/              # Service extensions
│   │   ├── ServiceExtensions.cs
│   │   └── SwaggerExtensions.cs
│   ├── Program.cs               # Application entry point
│   ├── appsettings.json         # Configuration
│   └── CMS.API.csproj          # Project file
│
├── CMS.Core/                     # Domain Layer
│   ├── Entities/                # Domain entities
│   │   ├── BaseEntity.cs
│   │   ├── Venue.cs
│   │   ├── Court.cs
│   │   ├── User.cs
│   │   ├── Booking.cs
│   │   ├── Payment.cs
│   │   └── Membership.cs
│   ├── Interfaces/              # Repository interfaces
│   │   ├── IRepository.cs
│   │   ├── IVenueRepository.cs
│   │   └── IBookingRepository.cs
│   ├── Enums/                   # Domain enumerations
│   │   ├── CourtEnums.cs
│   │   ├── BookingEnums.cs
│   │   ├── PaymentEnums.cs
│   │   └── UserEnums.cs
│   ├── Exceptions/              # Domain exceptions
│   │   ├── DomainException.cs
│   │   └── ValidationException.cs
│   └── CMS.Core.csproj
│
├── CMS.Infrastructure/           # Infrastructure Layer
│   ├── Data/                    # Database context
│   │   ├── ApplicationDbContext.cs
│   │   └── Configurations/     # Entity configurations
│   ├── Repositories/            # Repository implementations
│   │   ├── Repository.cs
│   │   ├── VenueRepository.cs
│   │   └── BookingRepository.cs
│   ├── Services/                # External services
│   │   ├── EmailService.cs
│   │   ├── SmsService.cs
│   │   └── PaymentGatewayService.cs
│   ├── Caching/                 # Cache implementations
│   │   ├── RedisCacheService.cs
│   │   └── MemoryCacheService.cs
│   └── CMS.Infrastructure.csproj
│
├── CMS.Application/              # Application Layer
│   ├── DTOs/                    # Data Transfer Objects
│   │   ├── VenueDto.cs
│   │   ├── CourtDto.cs
│   │   ├── BookingDto.cs
│   │   └── UserDto.cs
│   ├── Services/                # Business logic services
│   │   ├── VenueService.cs
│   │   ├── CourtService.cs
│   │   ├── BookingService.cs
│   │   └── UserService.cs
│   ├── Validators/              # Input validators
│   │   ├── CreateVenueValidator.cs
│   │   └── CreateBookingValidator.cs
│   ├── Mappings/                # AutoMapper profiles
│   │   └── MappingProfile.cs
│   └── CMS.Application.csproj
│
└── CMS.Tests/                    # Test Project
    ├── UnitTests/               # Unit tests
    │   ├── Services/
    │   └── Validators/
    ├── IntegrationTests/        # Integration tests
    │   ├── Controllers/
    │   └── Repositories/
    └── CMS.Tests.csproj
```

## ⚛️ Frontend Structure (React + TypeScript)

```
frontend/
├── public/                       # Static assets
│   ├── vite.svg
│   └── favicon.ico
│
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── common/             # Common components
│   │   │   ├── Button/
│   │   │   ├── Input/
│   │   │   ├── Card/
│   │   │   ├── Modal/
│   │   │   └── Table/
│   │   ├── layout/             # Layout components
│   │   │   ├── Header/
│   │   │   ├── Sidebar/
│   │   │   ├── Footer/
│   │   │   └── MainLayout/
│   │   └── forms/              # Form components
│   │       ├── VenueForm/
│   │       └── BookingForm/
│   │
│   ├── pages/                   # Page components
│   │   ├── Dashboard/
│   │   ├── Venues/
│   │   │   ├── VenueList.tsx
│   │   │   ├── VenueDetail.tsx
│   │   │   └── CreateVenue.tsx
│   │   ├── Courts/
│   │   ├── Bookings/
│   │   ├── Users/
│   │   ├── Payments/
│   │   ├── Reports/
│   │   └── Settings/
│   │
│   ├── features/                # Feature modules
│   │   ├── auth/               # Authentication
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   └── authSlice.ts
│   │   ├── booking/            # Booking management
│   │   │   ├── BookingCalendar.tsx
│   │   │   ├── BookingList.tsx
│   │   │   └── bookingSlice.ts
│   │   └── court/              # Court management
│   │       ├── CourtGrid.tsx
│   │       └── CourtStatus.tsx
│   │
│   ├── services/                # API clients & utilities
│   │   ├── api.ts              # Axios configuration
│   │   ├── signalr.ts          # SignalR service
│   │   ├── venueService.ts
│   │   ├── courtService.ts
│   │   └── bookingService.ts
│   │
│   ├── hooks/                   # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   └── useSignalR.ts
│   │
│   ├── contexts/                # React Context providers
│   │   ├── AuthContext.tsx
│   │   ├── ThemeContext.tsx
│   │   └── NotificationContext.tsx
│   │
│   ├── types/                   # TypeScript definitions
│   │   ├── index.ts
│   │   ├── venue.ts
│   │   ├── court.ts
│   │   └── booking.ts
│   │
│   ├── utils/                   # Helper functions
│   │   ├── formatters.ts       # Date, currency formatters
│   │   ├── validators.ts       # Input validation
│   │   └── constants.ts        # App constants
│   │
│   ├── assets/                  # Assets
│   │   ├── images/
│   │   ├── icons/
│   │   └── styles/
│   │
│   ├── App.tsx                  # Root component
│   ├── main.tsx                 # Entry point
│   ├── theme.ts                 # MUI theme
│   └── index.css                # Global styles
│
├── package.json                 # Dependencies
├── vite.config.ts              # Vite config
├── tsconfig.json               # TypeScript config
├── .eslintrc.cjs               # ESLint config
└── .env.example                # Environment variables
```

## 📊 Database Structure

```
migrations/
├── README.md                    # Migration instructions
├── 000_create_extensions.sql   # PostgreSQL extensions
├── 001_create_base_tables.sql  # Core tables
├── 002_create_functions_triggers.sql  # DB functions
├── 003_seed_sample_data.sql    # Sample data
└── 004_add_remaining_30_tables.sql    # Additional tables
```

## 📝 Documentation Structure

```
docs/
├── PRD_Part1_Business_Product.md      # Business requirements
├── PRD_Part2_Technical_Implementation.md  # Technical specs
├── UI_MOCKUPS_MODULE1.md              # Court Management UI
├── UI_MOCKUPS_MODULE3.md              # Payment & Accounting UI
├── UI_MOCKUPS_MODULE7.md              # Inventory UI
├── UI_MOCKUPS_MODULE9.md              # Marketing UI
└── UI_MOCKUPS_MODULE10.md             # System Admin UI
```

## 🎨 Component Organization Best Practices

### Component Structure Example

```
components/
└── Button/
    ├── Button.tsx              # Component implementation
    ├── Button.test.tsx         # Unit tests
    ├── Button.stories.tsx      # Storybook stories (optional)
    ├── Button.module.css       # Component styles (if not using MUI)
    └── index.ts                # Barrel export
```

### Feature Module Structure

```
features/
└── booking/
    ├── components/            # Feature-specific components
    │   ├── BookingForm.tsx
    │   └── BookingCard.tsx
    ├── hooks/                 # Feature-specific hooks
    │   └── useBooking.ts
    ├── services/              # Feature-specific services
    │   └── bookingApi.ts
    ├── types/                 # Feature-specific types
    │   └── booking.types.ts
    └── index.ts               # Barrel export
```

## 🔧 Configuration Files Location

- **Backend Config**: `backend/CMS.API/appsettings.json`
- **Frontend Config**: `frontend/.env`
- **Docker Config**: `docker-compose.yml`
- **Database Config**: Connection strings in appsettings.json
- **TypeScript Config**: `frontend/tsconfig.json`
- **ESLint Config**: `frontend/.eslintrc.cjs`
- **Vite Config**: `frontend/vite.config.ts`

## 🚀 Key Entry Points

- **Backend API**: `backend/CMS.API/Program.cs`
- **Frontend App**: `frontend/src/main.tsx`
- **Database Context**: `backend/CMS.Infrastructure/Data/ApplicationDbContext.cs`
- **API Routes**: `backend/CMS.API/Controllers/`
- **Frontend Routes**: Defined in `frontend/src/App.tsx` (with React Router)

## 📦 Dependencies Overview

### Backend Dependencies
- ASP.NET Core 8.0
- Entity Framework Core 8.0
- Npgsql (PostgreSQL)
- Serilog (Logging)
- AutoMapper
- FluentValidation
- SignalR

### Frontend Dependencies
- React 18.2+
- TypeScript
- Material-UI (MUI)
- Axios
- React Router
- SignalR Client
- Vite

## 🎯 Module Organization

The system is organized into 10 core modules:
1. Court Management
2. Booking System
3. Payment & Accounting
4. Membership Management
5. Customer Management
6. Staff Management
7. Inventory & Equipment
8. Reporting & Analytics
9. Marketing & Communication
10. System Administration

Each module has corresponding:
- Backend entities and services
- Frontend pages and components
- Database tables and migrations
- API endpoints
- UI mockup documentation
