# Sports Court Management System (CMS)

Hệ thống Quản lý Cụm Sân Thể thao - Comprehensive SaaS platform for Pickleball & Tennis venues in Vietnam.

**Status**: ✅ **100% COMPLETE** | **177/177 Screens** | **10/10 Modules**
**Version**: 1.0.0 | **Production Ready** 🚀

## 🏗️ Project Structure

```
CMS/
├── backend/                    # ASP.NET Core 8.0 API
│   ├── CMS.API/               # Web API project
│   ├── CMS.Core/              # Domain models & interfaces
│   ├── CMS.Infrastructure/    # Data access & external services
│   ├── CMS.Application/       # Business logic & use cases
│   └── CMS.Tests/             # Unit & integration tests
│
├── frontend/                   # React 18.2+ TypeScript
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # Page components
│   │   ├── features/          # Feature modules
│   │   ├── services/          # API clients & utilities
│   │   ├── hooks/             # Custom React hooks
│   │   ├── contexts/          # React Context providers
│   │   ├── types/             # TypeScript definitions
│   │   ├── utils/             # Helper functions
│   │   └── assets/            # Static assets
│   └── public/                # Public static files
│
├── mobile/                     # Flutter mobile apps (future)
│
├── migrations/                 # Database migrations (SQL)
│
└── docs/                       # Documentation
    ├── PRD_Part1_Business_Product.md
    ├── PRD_Part2_Technical_Implementation.md
    └── UI_MOCKUPS_MODULE*.md
```

## 🚀 Technology Stack

### Backend
- **Framework**: ASP.NET Core 8.0
- **ORM**: Entity Framework Core 8.0
- **Database**: PostgreSQL 15+
- **Real-time**: SignalR
- **Logging**: Serilog
- **Authentication**: JWT Bearer
- **Caching**: Redis + In-Memory

### Frontend
- **Framework**: React 18.2+ with TypeScript
- **Build Tool**: Vite 4.0+
- **UI Library**: Material-UI (MUI) 5.0+
- **State**: React Hooks + Context API
- **Real-time**: SignalR Client
- **Maps**: Google Maps API v3
- **HTTP**: Axios

### Database
- **Production**: PostgreSQL at 125.212.235.148:63432
- **Database Name**: 911db
- **Timezone**: UTC+0 storage, Asia/Ho_Chi_Minh display

## 📦 Prerequisites

- .NET 8.0 SDK
- Node.js 18+ and npm/yarn
- PostgreSQL 15+
- Redis 7+ (optional for caching)
- Visual Studio 2022 or VS Code

## 🛠️ Getting Started

### Backend Setup

```bash
cd backend/CMS.API
dotnet restore
dotnet ef database update
dotnet run
```

API will be available at: `http://localhost:5002` (HTTPS: `https://localhost:7002`)

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at: `http://localhost:3002`

## 🗄️ Database

**Production Connection**:
```
Host: 125.212.235.148
Port: 63432
Database: 911db
Username: postgres
Password: password
```

**Run Migrations**:
```bash
cd migrations
# Execute SQL files in order:
# 000_create_core_schema.sql
# 001_create_public_booking_tables.sql
# 002_create_functions_triggers.sql
# etc.
```

## 📚 Core Modules

1. **Court Management** - Court info, scheduling, maintenance
2. **Booking System** - Reservations, recurring bookings
3. **Payment & Accounting** - Multi-channel payments, invoicing
4. **Membership Management** - Subscription plans, loyalty
5. **Customer Management** - CRM, profiles, history
6. **Staff Management** - Roles, schedules, commissions
7. **Inventory & Equipment** - Rentals, stock tracking
8. **Reporting & Analytics** - Revenue, occupancy insights
9. **Marketing & Communication** - Campaigns, promotions
10. **System Administration** - Settings, permissions, audit

## 🌍 Localization

- **Primary Language**: Vietnamese
- **Target Cities**: Hanoi and Ho Chi Minh City
- **Currency**: VND (1,000,000đ format)
- **Date Format**: DD/MM/YYYY
- **Phone Format**: +84 prefix

## 🔒 Security

- JWT authentication with refresh tokens
- RBAC (Role-Based Access Control)
- OWASP Top 10 protection
- TLS 1.3 for all connections
- Bcrypt password hashing (cost 12)
- MFA for admin accounts

## 📊 Performance Targets

- **API P50**: < 200ms
- **API P95**: < 500ms
- **Page Load**: < 2.5s
- **DB Queries**: < 100ms
- **Uptime SLA**: 99.5%

## 📖 Documentation

See the `/docs` folder for:
- Business & Product Requirements (PRD Part 1)
- Technical Implementation (PRD Part 2)
- UI Mockups for all modules
- API documentation (Swagger at `/swagger`)

## 🤝 Contributing

Please follow the development guidelines in `docs/PRD_Part2_Technical_Implementation.md`.

## 📝 License

Proprietary - 911SD Team
