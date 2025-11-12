# System Overview

<cite>
**Referenced Files in This Document**   
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs)
- [Program.cs](file://backend/CMS.API/Program.cs)
- [README.md](file://README.md)
- [PROJECT_COMPLETE_ACHIEVEMENT.md](file://PROJECT_COMPLETE_ACHIEVEMENT.md)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md)
- [CLAUDE.md](file://CLAUDE.md)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts)
- [migrations/003_seed_sample_data.sql](file://migrations/003_seed_sample_data.sql)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Capabilities](#core-capabilities)
3. [Full-Stack Architecture](#full-stack-architecture)
4. [Business Value and Workflows](#business-value-and-workflows)
5. [System Context Diagram](#system-context-diagram)
6. [Component Architecture](#component-architecture)
7. [Usage Scenarios](#usage-scenarios)
8. [Scalability and Maintainability](#scalability-and-maintainability)

## Introduction

The Sports Court Management System (CMS) is a comprehensive SaaS platform designed for sports venue operators in Vietnam, specifically targeting pickleball and tennis court clusters in Hanoi and Ho Chi Minh City. The system provides a complete digital solution for managing all aspects of sports venue operations, from court scheduling and bookings to membership management, staff operations, inventory, and advanced analytics.

The platform enables venue owners to increase revenue by up to 30% through digital transformation, offering both an administrative dashboard for staff and a public booking website for customers. With support for multi-gateway payments including MoMo, VNPay, and ZaloPay, the system is tailored to the Vietnamese market's payment preferences.

The CMS platform has achieved 100% completion with 177 frontend screens and 243 backend API endpoints, representing a production-ready enterprise-grade solution built in approximately 120 hours with AI assistance, achieving 60% time savings compared to manual development.

**Section sources**
- [README.md](file://README.md#L1-L172)
- [PROJECT_COMPLETE_ACHIEVEMENT.md](file://PROJECT_COMPLETE_ACHIEVEMENT.md#L1-L241)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L1-L316)

## Core Capabilities

The CMS platform offers a comprehensive suite of features organized into ten primary modules that address all aspects of sports venue management:

### Venue Management
The system provides complete management of sports venues (referred to as "cụm sân" in Vietnamese), including venue profiles, contact information, operating hours, geographic coordinates, and public listing status. Each venue can contain multiple courts with individual configurations for type, surface, and features. The system supports dynamic pricing rules based on time of day, day of week, and peak/off-peak periods.

### Booking System
A real-time booking system enables customers to search for available courts, view real-time availability calendars, and make reservations online. The system supports various booking types including single bookings, recurring bookings (daily, weekly), group bookings, and waitlist management. Booking rules enforce minimum 30-minute slots and allow reservations up to 30 days in advance.

### Memberships
The membership module supports subscription-based revenue models with 12 different membership plans available in monthly, quarterly, and annual durations. The system includes a loyalty program with four tiers and 1.2 million points, member-only benefits, priority booking privileges, and automated recurring billing. Membership analytics track customer lifetime value (CLV) with an average of 1.85 million VND.

### Staff Operations
Comprehensive staff management capabilities include role-based access control (RBAC) with roles for administrators, managers, receptionists, and coaches. The system supports staff scheduling, shift assignments, GPS-based attendance tracking, commission calculations, and payroll processing for up to 24 staff members per venue.

### Inventory Management
The inventory module manages equipment rentals, retail point-of-sale (POS) operations, and stock tracking for up to 345 items. Features include barcode scanning, equipment maintenance scheduling, rental management, purchase orders, and stock alerts. The system tracks equipment condition and maintenance history to ensure optimal facility operations.

### Marketing
Advanced marketing capabilities include RFM (Recency, Frequency, Monetary) segmentation with nine customer segments, A/B testing for campaigns, voucher management, and marketing automation with a return on advertising spend (ROAS) of 18.5x. The system supports multi-channel communication via email, SMS, and push notifications through integrated services like SendGrid and Firebase.

### Analytics
The analytics module provides comprehensive business intelligence with executive dashboards, revenue reporting, cash flow analysis, and predictive analytics. Key features include cohort analysis, churn prediction with 87.5% machine learning accuracy, utilization heatmaps, and custom report building. Financial reports include profit and loss statements, aging reports, and operational metrics.

**Section sources**
- [PROJECT_COMPLETE_ACHIEVEMENT.md](file://PROJECT_COMPLETE_ACHIEVEMENT.md#L64-L104)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L55-L85)
- [CLAUDE.md](file://CLAUDE.md#L104-L114)

## Full-Stack Architecture

The CMS platform follows a modern full-stack architecture with a clean separation between the frontend and backend components, leveraging industry-standard technologies for both layers.

### Backend Architecture
The backend is built on ASP.NET Core 8.0, utilizing Entity Framework Core 8.0 for data access and PostgreSQL 15+ as the primary database. The architecture follows clean architecture principles with distinct layers:
- **CMS.Core**: Contains domain entities, interfaces, and enums
- **CMS.Application**: Houses business logic, services, and data transfer objects (DTOs)
- **CMS.Infrastructure**: Implements data access through repositories and database context
- **CMS.API**: Provides RESTful API endpoints through controllers

The backend exposes 243 API endpoints across 44 controllers, following RESTful conventions with proper HTTP verbs and status codes. API versioning is implemented via URL path (/api/v1/), and comprehensive documentation is available through Swagger/OpenAPI.

### Frontend Architecture
The frontend is built with React 18.2+ and TypeScript 5.2+, using Material-UI 5.14+ for the user interface components. The application is structured with Vite 5.0 as the build tool and follows React best practices with hooks for state management and React Router 6.20+ for navigation.

The frontend consists of 177 screens organized into feature-based modules, with reusable components in a shared library. Services handle API communication through Axios, and real-time updates are managed through SignalR client integration. The application is mobile-responsive and supports Vietnamese localization with proper date, currency, and phone number formatting.

### Integration Points
Key integration points between the frontend and backend include:
- **API Services**: 14 dedicated service classes in the frontend that map to backend controllers
- **Authentication**: JWT-based authentication with mock implementation for development
- **Real-time Updates**: SignalR for live court status changes, booking notifications, and payment confirmations
- **Background Jobs**: Hangfire for scheduled tasks such as billing, reminders, and report generation
- **Caching**: Redis for sessions, court availability, pricing rules, and user profiles

**Section sources**
- [README.md](file://README.md#L42-L61)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L120-L141)
- [CLAUDE.md](file://CLAUDE.md#L21-L48)
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L103)

## Business Value and Workflows

The CMS platform delivers significant business value to sports venue operators by streamlining operations, increasing revenue, and enhancing customer experience.

### Operational Workflows
The system supports end-to-end operational workflows for venue management:

1. **Venue Setup**: Administrators configure venue details, court types, operating hours, and pricing rules through the admin dashboard.
2. **Booking Management**: Customers search for venues, check real-time availability, and book courts through the public website or mobile app.
3. **Check-in Process**: Customers use QR code check-in at the venue, with staff verifying bookings and managing court assignments.
4. **Payment Processing**: The system supports multiple payment channels including cash, bank transfer, and popular Vietnamese e-wallets (MoMo, VNPay, ZaloPay).
5. **Membership Management**: Automated billing for subscription plans, loyalty point tracking, and membership benefits management.
6. **Staff Scheduling**: Managers create shifts, assign staff to roles, and track attendance and performance metrics.
7. **Inventory Operations**: Equipment rentals, retail sales, and stock management with barcode scanning capabilities.
8. **Reporting and Analytics**: Daily, weekly, and monthly reporting on revenue, occupancy, customer insights, and financial performance.

### Customer Experience
The platform enhances customer experience through several key features:
- **Public Booking Website**: Customers can search venues by location, sport type, and availability, with real-time calendar views.
- **Mobile-Responsive Design**: Seamless experience across desktop, tablet, and mobile devices.
- **Virtual Membership Cards**: Digital membership cards accessible through the mobile app.
- **Loyalty Program**: Four-tier loyalty program with points accumulation and redemption.
- **QR Code Check-in**: Streamlined check-in process at the venue.
- **My Bookings Dashboard**: Customers can view and manage their booking history and upcoming reservations.

### Revenue Optimization
The system enables multiple revenue streams and optimization strategies:
- **Dynamic Pricing**: Peak/off-peak pricing rules with different rates for various time slots.
- **Membership Subscriptions**: Recurring revenue from 12 different membership plans.
- **Equipment Rentals**: Revenue from racket, ball, and apparel rentals.
- **Retail Sales**: Point-of-sale operations for sports equipment and apparel.
- **Tournament Management**: Revenue from organizing and hosting tournaments with participant fees.
- **Marketing Campaigns**: Targeted promotions and vouchers to increase utilization during off-peak hours.

**Section sources**
- [PROJECT_COMPLETE_ACHIEVEMENT.md](file://PROJECT_COMPLETE_ACHIEVEMENT.md#L74-L81)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L65-L85)
- [CLAUDE.md](file://CLAUDE.md#L251-L276)

## System Context Diagram

The following diagram illustrates the high-level system context and external interactions of the CMS platform:

```mermaid
graph TD
Users[Users<br/>Customers, Staff, Owners]
CDN[CDN / CloudFlare<br/>Static Assets]
LB[Load Balancer<br/>AWS ELB / Nginx]
WebServers[Web Servers<br/>React SPA]
APIServers[API Servers<br/>ASP.NET Core]
Mobile[Mobile Apps<br/>Flutter]
BackgroundJobs[Background Jobs<br/>Hangfire]
RealTime[Real-time<br/>SignalR]
PostgreSQL[(PostgreSQL<br/>Master + Slave)]
Redis[(Redis<br/>Cache)]
AWSS3[(AWS S3<br/>Files)]
Users --> CDN
CDN --> LB
LB --> WebServers
LB --> APIServers
WebServers --> APIServers
APIServers --> BackgroundJobs
APIServers --> RealTime
APIServers --> PostgreSQL
APIServers --> Redis
APIServers --> AWSS3
Mobile --> APIServers
BackgroundJobs --> PostgreSQL
BackgroundJobs --> Redis
RealTime --> WebServers
RealTime --> Mobile
```

**Diagram sources**
- [CLAUDE.md](file://CLAUDE.md#L67-L91)

## Component Architecture

The CMS platform follows a clean architecture pattern with well-defined component boundaries and dependencies:

```mermaid
graph TD
subgraph Frontend
WebSPA[React SPA]
MobileApp[Flutter Mobile App]
Kiosk[PWA Kiosk]
end
subgraph Backend
API[API Layer<br/>Controllers]
Application[Application Layer<br/>Services, DTOs]
Domain[Domain Layer<br/>Entities, Interfaces]
Infrastructure[Infrastructure Layer<br/>Repositories, EF Core]
end
subgraph Data
PostgreSQL[(PostgreSQL)]
Redis[(Redis)]
S3[(AWS S3)]
end
subgraph External
PaymentGateways[Payment Gateways<br/>MoMo, VNPay, ZaloPay]
Messaging[Message Services<br/>SendGrid, Esms.vn]
Maps[Google Maps API]
Push[FCM]
end
WebSPA --> API
MobileApp --> API
Kiosk --> API
API --> Application
Application --> Domain
Application --> Infrastructure
Infrastructure --> PostgreSQL
Infrastructure --> Redis
Infrastructure --> S3
API --> PaymentGateways
API --> Messaging
API --> Maps
API --> Push
```

**Diagram sources**
- [CLAUDE.md](file://CLAUDE.md#L67-L91)
- [Program.cs](file://backend/CMS.API/Program.cs#L1-L103)

## Usage Scenarios

### Administrator Workflow
Administrators use the system to manage overall venue operations:
1. Log in to the admin dashboard with email admin@cms.vn (any password for mock auth)
2. Configure venue details, court types, and operating hours
3. Set up pricing rules for peak and off-peak periods
4. Create and manage membership plans with different benefits and pricing
5. Schedule staff shifts and assign roles
6. Monitor financial performance through executive dashboards
7. Generate reports on revenue, occupancy, and customer analytics
8. Create marketing campaigns and promotions

### Staff Workflow
Staff members use the system for day-to-day operations:
1. Check in using GPS-based attendance tracking
2. View assigned shifts and court assignments
3. Assist customers with bookings and check-in
4. Process payments through multiple channels
5. Manage equipment rentals and retail sales
6. Record court maintenance activities
7. Handle customer inquiries through the support ticket system
8. Check out and submit daily performance metrics

### Customer Workflow
Customers interact with the system through the public website or mobile app:
1. Search for venues by location, sport type, and availability
2. View venue details, photos, and customer reviews
3. Select a time slot and book a court
4. Receive booking confirmation via email or SMS
5. Check in at the venue using QR code
6. Use virtual membership card for benefits
7. Participate in loyalty program and earn points
8. View booking history and upcoming reservations

**Section sources**
- [PROJECT_COMPLETE_ACHIEVEMENT.md](file://PROJECT_COMPLETE_ACHIEVEMENT.md#L181-L219)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L65-L85)
- [CLAUDE.md](file://CLAUDE.md#L181-L219)

## Scalability and Maintainability

The CMS platform is designed with scalability and maintainability as core principles, following clean architecture and industry best practices.

### Scalability
The system is architected to handle growth in users, venues, and transactions:
- **Horizontal Scaling**: Web and API servers can be deployed across multiple instances behind a load balancer
- **Database Scaling**: PostgreSQL supports master-slave replication for read scaling
- **Caching Strategy**: Redis caching for high-frequency data like court availability (10-second TTL) and pricing rules (1-hour TTL)
- **Background Processing**: Hangfire for offloading intensive tasks like report generation and billing
- **Auto-scaling**: Configured to scale based on CPU utilization (scale up at >70%, scale down at <30%)

### Extensibility
The clean architecture enables easy extension of functionality:
- **Modular Design**: Ten distinct modules can be developed and deployed independently
- **Repository Pattern**: Abstracted data access layer allows for easy database migrations or replacements
- **Dependency Injection**: All services are registered through DI, enabling easy testing and replacement
- **API Versioning**: Versioned endpoints allow for backward-compatible changes
- **Event-Driven Architecture**: SignalR enables real-time updates without tight coupling

### Maintainability
The system incorporates several features to ensure long-term maintainability:
- **Clean Code**: Adherence to SOLID principles and DRY (Don't Repeat Yourself)
- **Comprehensive Documentation**: 60+ documentation files covering API specifications, module details, and deployment guides
- **Automated Testing**: Unit, integration, and end-to-end tests for critical booking and payment flows
- **Logging and Monitoring**: Serilog for structured logging and health checks for system monitoring
- **CI/CD Pipeline**: Automated deployment processes with rollback capabilities
- **Code Quality**: Static analysis tools and code reviews to maintain high standards

The platform has achieved enterprise-grade quality with zero compilation errors and is ready for production deployment after validation and integration testing.

**Section sources**
- [CLAUDE.md](file://CLAUDE.md#L186-L192)
- [PROJECT_COMPLETE_ACHIEVEMENT.md](file://PROJECT_COMPLETE_ACHIEVEMENT.md#L221-L241)
- [FINAL_PROJECT_SUMMARY.md](file://FINAL_PROJECT_SUMMARY.md#L160-L168)