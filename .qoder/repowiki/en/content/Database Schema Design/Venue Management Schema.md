# Venue Management Schema

<cite>
**Referenced Files in This Document**   
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [VenueConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/VenueConfiguration.cs)
- [CourtConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs)
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Data Model Overview](#data-model-overview)
3. [Venue Entity](#venue-entity)
4. [Court Entity](#court-entity)
5. [One-to-Many Relationship](#one-to-many-relationship)
6. [Database Configuration via EF Core Fluent API](#database-configuration-via-ef-core-fluent-api)
7. [Shadow Properties and Audit Tracking](#shadow-properties-and-audit-tracking)
8. [Usage Examples](#usage-examples)
9. [Performance Considerations](#performance-considerations)
10. [Conclusion](#conclusion)

## Introduction
This document provides comprehensive documentation for the Venue and Court entities within the CMS system. It details the data model, relationship structure, configuration, and usage patterns for managing sports court venues and their associated courts. The schema supports multi-tenant operations with features for public listing, availability management, and geospatial queries.

## Data Model Overview

```mermaid
erDiagram
VENUE {
uuid id PK
uuid tenant_id FK
string name
string slug
text description
string phone
string email
string address_line1
string ward
string district
string city
decimal latitude
decimal longitude
jsonb opening_hours
string status
boolean is_publicly_listed
uuid public_listing_id
decimal avg_rating
integer total_reviews
string primary_photo_url
timestamp created_at
timestamp updated_at
timestamp deleted_at
}
COURT {
uuid id PK
uuid tenant_id FK
uuid venue_id FK
string name
integer display_order
string sport_type
string court_surface
string status
decimal base_price_peak
decimal base_price_offpeak
boolean is_publicly_bookable
string public_display_name
string public_description
timestamp created_at
timestamp updated_at
timestamp deleted_at
}
VENUE ||--o{ COURT : contains
```

**Diagram sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [VenueConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/VenueConfiguration.cs)
- [CourtConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs)

**Section sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)

## Venue Entity

The `Venue` entity represents a sports court venue (Cụm sân) and serves as the parent in the one-to-many relationship with courts. It contains comprehensive information about the venue's identity, location, contact details, and operational status.

### Field Definitions
- **Id**: Unique identifier (UUID) for the venue
- **TenantId**: Tenant identifier for multi-tenant isolation
- **Name**: Official name of the venue
- **Slug**: URL-friendly identifier, unique per tenant
- **Description**: Detailed description of the venue
- **Phone/Email**: Contact information
- **AddressLine1/Ward/District/City**: Complete address hierarchy
- **Latitude/Longitude**: Geographic coordinates for geospatial queries
- **OpeningHours**: Operating hours stored as JSONB in the database
- **Status**: Operational status (active, inactive, maintenance)
- **IsPubliclyListed**: Flag indicating public visibility
- **PublicListingId**: Reference to public listing record
- **AvgRating/TotalReviews**: Review metrics
- **PrimaryPhotoUrl**: URL to primary promotional image
- **CreatedAt/UpdatedAt/DeletedAt**: Audit and soft-delete timestamps

**Section sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)

## Court Entity

The `Court` entity represents an individual court within a venue and serves as the child in the one-to-many relationship. Each court belongs to exactly one venue and inherits tenant context for isolation.

### Field Definitions
- **Id**: Unique identifier (UUID) for the court
- **TenantId**: Tenant identifier for multi-tenant isolation
- **VenueId**: Foreign key to parent venue
- **Name**: Display name of the court
- **DisplayOrder**: Ordering sequence for presentation
- **SportType**: Type of sport (pickleball, tennis, badminton)
- **CourtSurface**: Surface material description
- **Status**: Current status (available, occupied, maintenance, reserved)
- **BasePricePeak/BasePriceOffPeak**: Pricing structure
- **IsPubliclyBookable**: Flag indicating public booking availability
- **PublicDisplayName/PublicDescription**: Public-facing information
- **CreatedAt/UpdatedAt/DeletedAt**: Audit and soft-delete timestamps

**Section sources**
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs)

## One-to-Many Relationship

The relationship between Venue and Court is a one-to-many association where one venue can have multiple courts, but each court belongs to exactly one venue. This relationship is enforced through foreign key constraints and configured for cascading deletes.

### Relationship Characteristics
- **Cardinality**: One Venue → Many Courts
- **Foreign Key**: `Court.VenueId` references `Venue.Id`
- **Delete Behavior**: Cascade - deleting a venue automatically deletes all associated courts
- **Query Filter**: Soft-delete pattern where deleted records are filtered from queries
- **Navigation Properties**: 
  - `Venue.Courts`: Collection of associated courts
  - `Court.Venue`: Reference to parent venue

```mermaid
classDiagram
class Venue {
+Guid Id
+Guid TenantId
+string Name
+string Slug
+string AddressLine1
+string District
+string City
+decimal? Latitude
+decimal? Longitude
+string? OpeningHours
+string Status
+bool IsPubliclyListed
+ICollection<Court> Courts
}
class Court {
+Guid Id
+Guid TenantId
+Guid VenueId
+string Name
+int DisplayOrder
+string SportType
+string? CourtSurface
+string Status
+bool IsPubliclyBookable
+Venue Venue
}
Venue "1" --> "0..*" Court : contains
```

**Diagram sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L6-L47)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L8-L41)
- [VenueConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/VenueConfiguration.cs#L75-L78)

**Section sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs)
- [VenueConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/VenueConfiguration.cs)

## Database Configuration via EF Core Fluent API

The entity configurations are implemented using EF Core's Fluent API in the `VenueConfiguration` and `CourtConfiguration` classes, providing precise control over database schema mapping.

### Venue Configuration Highlights
- **Table Mapping**: Maps to `venues` table
- **Property Configuration**: Snake_case column naming with appropriate data types and constraints
- **Indexes**: 
  - `idx_venues_tenant` on TenantId
  - `idx_venues_tenant_slug` (unique) on TenantId + Slug
  - `idx_venues_city` on City for location-based queries
  - `idx_venues_status` on Status for operational filtering
- **Query Filter**: Soft-delete filter excluding records where `DeletedAt` is not null

### Court Configuration Highlights
- **Table Mapping**: Maps to `courts` table
- **Property Configuration**: Snake_case column naming with appropriate data types
- **Indexes**:
  - `idx_courts_venue` on VenueId for venue-based queries
  - `idx_courts_status` on Status for availability filtering
- **Ignored Properties**: Legacy fields (CourtNumber, HasLighting, IsIndoor, MaxPlayers, Features) are excluded from database mapping
- **Relationship**: Configured with cascade delete from venue to courts

**Section sources**
- [VenueConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/VenueConfiguration.cs)
- [CourtConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs)

## Shadow Properties and Audit Tracking

The system implements audit tracking through shadow properties and concurrency control mechanisms, though these are not directly exposed in the entity models.

### Audit Implementation
- **CreatedAt/UpdatedAt**: Standard timestamp fields tracked by the infrastructure layer
- **DeletedAt**: Shadow property enabling soft-delete functionality
- **TenantId**: Multi-tenant isolation field ensuring data separation across tenants
- **Concurrency Control**: Implicitly handled through database transactions and update patterns

The `BaseEntity` class (not shown in excerpts) likely provides the foundation for these audit properties, with EF Core configuration handling their persistence and management.

**Section sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L6)
- [Court.cs](file://backend/CMS.Core/Entities/Court.cs#L8)
- [VenueConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/VenueConfiguration.cs#L55-L57)
- [CourtConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs#L44-L46)

## Usage Examples

### Court Availability Check
The system supports querying for available courts within a time range through the `GetAvailableCourts` endpoint, which joins venue and court data with booking information to determine availability.

```mermaid
sequenceDiagram
participant Client
participant CourtsController
participant CourtRepository
participant VenueRepository
Client->>CourtsController : POST /api/courts/available
CourtsController->>VenueRepository : GetByIdAsync(venueId)
VenueRepository-->>CourtsController : Venue
CourtsController->>CourtRepository : GetAvailableCourtsAsync()
CourtRepository-->>CourtsController : List<Court>
CourtsController->>Client : Return CourtDto[] with availability
```

**Diagram sources**
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs#L80-L95)
- [CourtDtos.cs](file://backend/CMS.Application/DTOs/CourtDtos.cs#L74-L80)

### Venue Search and Filtering
The API provides multiple endpoints for venue discovery, including city-based filtering and active venue retrieval, leveraging the indexed database fields for performance.

```mermaid
sequenceDiagram
participant Client
participant VenuesController
participant VenueRepository
Client->>VenuesController : GET /api/venues/by-city/{city}
VenuesController->>VenueRepository : GetVenuesByCityAsync(city)
VenueRepository-->>VenuesController : List<Venue>
VenuesController->>Client : Return VenueDto[]
```

**Diagram sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L46-L56)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)

**Section sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs)
- [CourtsController.cs](file://backend/CMS.API/Controllers/CourtsController.cs)

## Performance Considerations

### Geospatial Queries
While the current schema includes latitude and longitude fields, dedicated geospatial indexing (e.g., PostGIS) would enhance performance for distance-based queries and location searches. The existing `idx_venues_city` index supports city-level filtering efficiently.

### Multi-Venue Tenant Isolation
The `TenantId` field on both entities ensures data isolation across tenants. The `idx_venues_tenant` and implicit tenant filtering in queries prevent cross-tenant data access and support scalable multi-tenancy.

### Indexing Strategy
The configuration includes strategic indexes:
- **Venue**: Tenant, City, Status, and Public listing indexes support common filtering scenarios
- **Court**: Venue and Status indexes optimize venue-based court retrieval and availability checks
- **Composite Index**: Unique constraint on TenantId + Slug prevents duplicate venue slugs within a tenant

These indexes balance query performance with write overhead, particularly important for the frequently accessed venue and court data.

**Section sources**
- [VenueConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/VenueConfiguration.cs#L65-L69)
- [CourtConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/CourtConfiguration.cs#L54-L55)

## Conclusion
The Venue and Court entities form a robust foundation for managing sports facilities within the CMS system. The one-to-many relationship structure, combined with multi-tenant isolation, soft-delete capabilities, and strategic indexing, provides a scalable solution for venue management. The separation of concerns between entities, configurations, DTOs, and controllers follows clean architectural principles, enabling maintainable and extensible code. Future enhancements could include full geospatial indexing and more sophisticated pricing models, building upon this solid foundation.