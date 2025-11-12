# Court Management

<cite>
**Referenced Files in This Document**   
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [CourtPricing.cs](file://backend/CMS.Core/Entities/CourtPricing.cs)
- [CourtMaintenance.cs](file://backend/CMS.Core/Entities/CourtMaintenance.cs)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)
- [CourtPricingController.cs](file://backend/CMS.API/Controllers/CourtPricingController.cs)
- [CourtMaintenanceController.cs](file://backend/CMS.API/Controllers/CourtMaintenanceController.cs)
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs)
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs)
- [CourtMaintenanceDtos.cs](file://backend/CMS.Application/DTOs/CourtMaintenanceDtos.cs)
- [CourtRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtRepository.cs)
- [CourtPricingRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtPricingRepository.cs)
- [CourtMaintenanceRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtMaintenanceRepository.cs)
- [CourtDetail.tsx](file://frontend/src/pages/Courts/CourtDetail.tsx)
- [PricingRules.tsx](file://frontend/src/pages/Courts/PricingRules.tsx)
- [MaintenanceSchedule.tsx](file://frontend/src/pages/Courts/MaintenanceSchedule.tsx)
- [MaintenanceHistory.tsx](file://frontend/src/pages/Courts/MaintenanceHistory.tsx)
- [courtService.ts](file://frontend/src/services/courtService.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Domain Model](#core-domain-model)
3. [API Endpoints](#api-endpoints)
4. [Frontend Components](#frontend-components)
5. [Integration with Booking and Analytics](#integration-with-booking-and-analytics)
6. [Dynamic Pricing Implementation](#dynamic-pricing-implementation)
7. [Common Issues and Solutions](#common-issues-and-solutions)
8. [Conclusion](#conclusion)

## Introduction

The Court Management module provides comprehensive functionality for managing individual playing surfaces within sports venues. This includes detailed configuration of court types, surface materials, lighting, and technical specifications. The system supports pickleball, tennis, and badminton courts with flexible pricing and maintenance scheduling. The module integrates with Booking and Analytics systems to provide real-time availability tracking and utilization insights. The implementation follows a clean architecture pattern with well-defined separation between domain entities, application services, and presentation layers.

## Core Domain Model

The Court Management module is built around three core entities: Court, CourtPricing, and CourtMaintenance. These entities represent the fundamental building blocks for managing playing surfaces and their associated business rules.

```mermaid
classDiagram
class Court {
+Guid TenantId
+Guid VenueId
+string Name
+int DisplayOrder
+string SportType
+string? CourtSurface
+string Status
+decimal? BasePricePeak
+decimal? BasePriceOffPeak
+bool IsPubliclyBookable
+string? PublicDisplayName
+string? PublicDescription
+string? CourtNumber
+bool? HasLighting
+bool? IsIndoor
+int? MaxPlayers
+string? Features
}
class CourtPricing {
+Guid CourtId
+string Name
+decimal BasePrice
+string PriceType
}
class CourtMaintenance {
+Guid CourtId
+string Title
+string Description
+DateTime ScheduledDate
+string Status
}
Court --> CourtPricing : "has many"
Court --> CourtMaintenance : "has many"
Court --> Venue : "belongs to"
Court --> Booking : "has many"
```

**Diagram sources**
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L8-L40)
- [CourtPricing.cs](file://backend/CMS.Core/Entities/CourtPricing.cs#L6-L14)
- [CourtMaintenance.cs](file://backend/CMS.Core/Entities/CourtMaintenance.cs#L6-L15)

### Court Entity

The Court entity represents an individual playing surface within a venue. It contains comprehensive information about the court's physical characteristics, operational status, and booking configuration. Key attributes include:

- **SportType**: Specifies the sport played on the court (pickleball, tennis, or badminton)
- **CourtSurface**: Describes the surface material (e.g., asphalt, concrete, acrylic)
- **Status**: Tracks the current operational state (available, occupied, maintenance, reserved)
- **BasePricePeak/BasePriceOffPeak**: Defines standard pricing during peak and off-peak hours
- **Features**: JSON field storing additional technical specifications and amenities

The entity supports both database-stored fields and legacy properties that may be migrated to the Features JSON field for flexibility.

**Section sources**
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L8-L40)
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs#L3-L28)

### CourtPricing Entity

The CourtPricing entity defines dynamic pricing rules that extend beyond simple peak/off-peak rates. It enables venue operators to implement sophisticated pricing strategies based on time, day, and special conditions. The entity supports:

- **Time-based pricing**: Different rates for specific time ranges
- **Day-of-week rules**: Weekend vs. weekday pricing
- **Seasonal pricing**: Validity periods for temporary rate changes
- **Pricing types**: Standard, promotional, or special event rates

This flexible structure allows for complex pricing models while maintaining clear audit trails of rate changes.

**Section sources**
- [CourtPricing.cs](file://backend/CMS.Core/Entities/CourtPricing.cs#L6-L14)
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs#L5-L20)

### CourtMaintenance Entity

The CourtMaintenance entity tracks all maintenance activities for a court, including scheduled preventive maintenance and unscheduled repairs. Key features include:

- **ScheduledDate**: Planned maintenance date and time
- **Status**: Lifecycle tracking (scheduled, in-progress, completed, cancelled)
- **Cost**: Financial tracking of maintenance expenses
- **PerformedBy**: Staff or contractor responsible for the work
- **Notes**: Detailed documentation of work performed

The entity supports comprehensive maintenance history tracking for both operational planning and financial reporting.

**Section sources**
- [CourtMaintenance.cs](file://backend/CMS.Core/Entities/CourtMaintenance.cs#L6-L15)
- [CourtMaintenanceDtos.cs](file://backend/CMS.Application/DTOs/CourtMaintenanceDtos.cs#L5-L18)

## API Endpoints

The Court Management module exposes a comprehensive set of RESTful API endpoints for managing court operations. These endpoints follow consistent patterns for CRUD operations and specialized functionality.

### Court Status Management

The system provides dedicated endpoints for updating court status, enabling real-time synchronization across systems:

```mermaid
sequenceDiagram
participant Frontend as "Frontend UI"
participant API as "CourtsController"
participant Repository as "CourtRepository"
Frontend->>API : PATCH /api/courts/{id}/status
API->>Repository : UpdateCourtStatusAsync(id, status)
Repository->>Repository : GetByIdAsync(id)
Repository->>Repository : UpdateAsync(court)
Repository-->>API : Success
API-->>Frontend : 200 OK with updated court
```

**Diagram sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L238-L257)
- [CourtRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtRepository.cs#L56-L63)

### Pricing Rule Configuration

Pricing rules are managed through a dedicated controller with endpoints for creating, updating, and retrieving pricing configurations:

- `GET /api/court-pricing/by-court/{courtId}`: Retrieve all pricing rules for a court
- `POST /api/court-pricing`: Create a new pricing rule
- `PUT /api/court-pricing/{id}`: Update an existing pricing rule
- `DELETE /api/court-pricing/{id}`: Remove a pricing rule

The API supports validation of overlapping time periods to prevent conflicting pricing rules.

**Section sources**
- [CourtPricingController.cs](file://backend/CMS.API/Controllers/CourtPricingController.cs)
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs)

### Maintenance Scheduling

Maintenance operations are managed through specialized endpoints that support scheduling, status updates, and history retrieval:

- `GET /api/court-maintenance/by-court/{courtId}`: Retrieve maintenance history
- `POST /api/court-maintenance`: Schedule new maintenance
- `PUT /api/court-maintenance/{id}`: Update maintenance details
- `PATCH /api/court-maintenance/{id}/complete`: Mark maintenance as completed

The API enforces business rules such as preventing double-booking of maintenance slots.

**Section sources**
- [CourtMaintenanceController.cs](file://backend/CMS.API/Controllers/CourtMaintenanceController.cs)
- [CourtMaintenanceDtos.cs](file://backend/CMS.Application/DTOs/CourtMaintenanceDtos.cs)

## Frontend Components

The frontend implementation provides a comprehensive set of components for managing court operations through an intuitive user interface.

### Court Details Interface

The CourtDetail component displays comprehensive information about a specific court, including:

- Basic identification and status
- Technical specifications (surface, lighting, indoor/outdoor)
- Current pricing information
- Real-time availability status
- Quick action buttons for status changes

The interface is designed for rapid assessment of court conditions by venue staff.

**Section sources**
- [CourtDetail.tsx](file://frontend/src/pages/Courts/CourtDetail.tsx)
- [courtService.ts](file://frontend/src/services/courtService.ts)

### Pricing Rules Management

The PricingRules component enables venue managers to configure and manage dynamic pricing strategies:

- Visual calendar view of pricing rules
- Form-based rule creation with time range selection
- Conflict detection for overlapping rules
- Activation scheduling for future pricing changes
- Historical view of pricing changes

The interface provides immediate feedback on how pricing rules will affect booking costs.

**Section sources**
- [PricingRules.tsx](file://frontend/src/pages/Courts/PricingRules.tsx)
- [courtService.ts](file://frontend/src/services/courtService.ts)

### Maintenance History and Scheduling

The MaintenanceSchedule and MaintenanceHistory components provide comprehensive maintenance management:

- Calendar view of scheduled maintenance
- Form for creating new maintenance tasks
- Detailed history of completed work with costs
- Filterable views by status, date, and maintenance type
- Integration with staff scheduling for assignment

The interface ensures maintenance activities are properly documented and tracked.

**Section sources**
- [MaintenanceSchedule.tsx](file://frontend/src/pages/Courts/MaintenanceSchedule.tsx)
- [MaintenanceHistory.tsx](file://frontend/src/pages/Courts/MaintenanceHistory.tsx)
- [courtService.ts](file://frontend/src/services/courtService.ts)

## Integration with Booking and Analytics

The Court Management module integrates seamlessly with other system components to provide comprehensive operational insights.

### Booking System Integration

When a court's status changes to "maintenance", the system automatically:

1. Blocks new bookings for the affected time period
2. Notifies existing booking holders of potential conflicts
3. Provides options for rescheduling affected bookings
4. Updates real-time availability displays

This integration ensures data consistency across the system and prevents booking conflicts.

```mermaid
flowchart TD
A[Court Status Update] --> B{Status = Maintenance?}
B --> |Yes| C[Block New Bookings]
B --> |Yes| D[Notify Existing Bookings]
B --> |Yes| E[Update Availability]
B --> |No| F[Process as Normal]
```

**Diagram sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L238-L257)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)

### Analytics Integration

Court utilization data flows to the Analytics module for comprehensive reporting:

- **Utilization Dashboard**: Tracks court usage by time, day, and venue
- **Revenue Reports**: Correlates court usage with revenue generation
- **Maintenance Cost Analysis**: Tracks maintenance expenses by court and type
- **Predictive Analytics**: Forecasts future utilization based on historical patterns

This integration enables data-driven decision making for venue optimization.

**Section sources**
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs)

## Dynamic Pricing Implementation

The dynamic pricing system implements a flexible rule-based engine that calculates booking costs based on multiple factors.

### Pricing Rule Evaluation

When calculating the price for a booking, the system evaluates rules in the following priority order:

1. **Specific date rules** (e.g., holidays, special events)
2. **Day-of-week + time range rules** 
3. **Seasonal rules** (date range based)
4. **Default peak/off-peak rates**

The engine resolves overlapping rules by selecting the most specific applicable rule.

### Price Calculation Example

For a 2-hour booking from 17:00-19:00 on a Friday:

```mermaid
flowchart LR
A[Booking Request] --> B{Check Specific Date Rules}
B --> |None| C{Check Day-of-Week Rules}
C --> |Friday 17:00-20:00| D[Apply Weekend Peak Rate]
D --> E[Calculate Total: 2hrs × 200,000 VND]
E --> F[Total: 400,000 VND]
```

**Diagram sources**
- [CourtPricing.cs](file://backend/CMS.Core/Entities/CourtPricing.cs)
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs#L55-L69)

The implementation ensures transparent pricing for customers while maximizing revenue potential for venues.

**Section sources**
- [CourtPricingRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtPricingRepository.cs)
- [CourtPricingDtos.cs](file://backend/CMS.Application/DTOs/CourtPricingDtos.cs)

## Common Issues and Solutions

### Overlapping Maintenance Schedules

**Issue**: Multiple maintenance tasks scheduled simultaneously for the same court.

**Solution**: The system implements validation in the CourtMaintenanceRepository to check for overlapping time periods:

```mermaid
flowchart TD
A[Create Maintenance Request] --> B{Check Overlaps}
B --> |Overlaps Found| C[Reject with Error]
B --> |No Overlaps| D[Schedule Maintenance]
D --> E[Update Court Status]
```

The frontend also provides visual conflict detection in the maintenance calendar.

**Section sources**
- [CourtMaintenanceRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtMaintenanceRepository.cs)
- [MaintenanceSchedule.tsx](file://frontend/src/pages/Courts/MaintenanceSchedule.tsx)

### Real-Time Court Status Synchronization

**Issue**: Court status changes not immediately reflected across all system components.

**Solution**: The system implements a multi-layer synchronization strategy:

1. **API-level**: Immediate database update with transactional consistency
2. **Cache-level**: Redis cache invalidation for court status
3. **Frontend-level**: SignalR real-time updates to subscribed clients
4. **Search-level**: Background sync to search index for availability queries

This ensures consistent court status across all system components with minimal latency.

**Section sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L238-L257)
- [CourtRepository.cs](file://backend/CMS.Infrastructure/Repositories/CourtRepository.cs#L56-L63)

## Conclusion

The Court Management module provides a comprehensive solution for managing sports venue playing surfaces. The implementation features a robust domain model with Court, CourtPricing, and CourtMaintenance entities that support flexible configuration of physical and operational characteristics. The API endpoints enable programmatic management of court operations, while the frontend components provide an intuitive interface for venue staff. Integration with Booking and Analytics modules ensures data consistency and enables data-driven decision making. The dynamic pricing system supports sophisticated revenue management strategies, while conflict prevention mechanisms maintain operational integrity. The solution addresses common challenges such as maintenance scheduling conflicts and real-time status synchronization through comprehensive validation and multi-layer synchronization strategies.