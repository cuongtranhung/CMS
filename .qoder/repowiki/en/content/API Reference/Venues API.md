# Venues API

<cite>
**Referenced Files in This Document**   
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs)
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs)
- [venueService.ts](file://frontend/src/services/venueService.ts)
- [VenueDetail.tsx](file://frontend/src/pages/Public/VenueDetail.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Endpoints](#core-endpoints)
3. [Venue Data Structure](#venue-data-structure)
4. [Request/Response Schemas](#requestresponse-schemas)
5. [Usage Examples](#usage-examples)
6. [Integration with Frontend Components](#integration-with-frontend-components)
7. [Error Handling](#error-handling)

## Introduction

The Venues API provides comprehensive management capabilities for sports venue clusters (cụm sân) within the CMS system. This API enables CRUD operations for venues, retrieval of venue-specific data including operating hours and configurations, and supports filtering and querying capabilities for frontend display. The system integrates tightly with court and booking management modules, forming a core part of the facility management ecosystem.

The API follows RESTful conventions with JSON payloads and returns standardized ApiResponse wrappers for all responses. All endpoints require authentication and are protected by tenant isolation to ensure data security across multiple organizations.

**Section sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L1-L278)

## Core Endpoints

### GET /api/venues
Retrieves a list of all venues accessible to the authenticated user.

**Parameters**
- None

**Authentication**: Required

### GET /api/venues/by-city/{city}
Retrieves venues filtered by city location.

**Parameters**
- `city` (path): City name for filtering venues

**Authentication**: Required

### GET /api/venues/active
Retrieves only venues with active status.

**Parameters**
- None

**Authentication**: Required

### GET /api/venues/{id}
Retrieves detailed information about a specific venue.

**Parameters**
- `id` (path): GUID identifier of the venue

**Authentication**: Required

### GET /api/venues/{id}/with-courts
Retrieves venue information including its associated courts.

**Parameters**
- `id` (path): GUID identifier of the venue

**Authentication**: Required

### POST /api/venues
Creates a new venue.

**Parameters**
- Request body: CreateVenueDto object

**Authentication**: Required

### PUT /api/venues/{id}
Updates an existing venue.

**Parameters**
- `id` (path): GUID identifier of the venue
- Request body: UpdateVenueDto object

**Authentication**: Required

### DELETE /api/venues/{id}
Soft deletes a venue (marks as inactive).

**Parameters**
- `id` (path): GUID identifier of the venue

**Authentication**: Required

**Section sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L22-L247)

## Venue Data Structure

The Venue entity represents a cluster of sports courts and contains comprehensive information about the facility including location, contact details, operating hours, and media.

### Entity Relationships
- One Venue contains multiple Courts (1:N)
- Each Venue belongs to a Tenant (organization)
- Venues can have multiple bookings scheduled against their courts

### Field Definitions
- **Id**: Unique GUID identifier
- **TenantId**: Organization identifier for multi-tenancy
- **Name**: Display name of the venue
- **Slug**: URL-friendly identifier unique within tenant
- **Contact Information**: Phone, email, and address fields
- **Geographic Coordinates**: Latitude and longitude for mapping
- **OpeningHours**: JSON string storing daily operating hours
- **Status**: Current status (active, inactive, maintenance)
- **IsPubliclyListed**: Flag indicating public visibility
- **PrimaryPhotoUrl**: URL of main promotional image
- **Audit Fields**: CreatedAt and UpdatedAt timestamps

**Section sources**
- [Venue.cs](file://backend/CMS.Core/Entities/Venue.cs#L1-L48)
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs#L3-L45)

## Request/Response Schemas

### VenueDto (Response)
```json
{
  "id": "string",
  "tenantId": "string",
  "name": "string",
  "slug": "string",
  "description": "string",
  "phone": "string",
  "email": "string",
  "addressLine1": "string",
  "ward": "string",
  "district": "string",
  "city": "string",
  "latitude": 0.0,
  "longitude": 0.0,
  "openingHours": "string",
  "status": "string",
  "isPubliclyListed": true,
  "publicListingId": "string",
  "avgRating": 0.0,
  "totalReviews": 0,
  "primaryPhotoUrl": "string",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### CreateVenueDto (Request)
```json
{
  "tenantId": "string",
  "name": "string",
  "slug": "string",
  "description": "string",
  "phone": "string",
  "email": "string",
  "addressLine1": "string",
  "ward": "string",
  "district": "string",
  "city": "string",
  "latitude": 0.0,
  "longitude": 0.0,
  "openingHours": "string",
  "status": "string",
  "isPubliclyListed": true,
  "primaryPhotoUrl": "string"
}
```

### UpdateVenueDto (Request)
```json
{
  "name": "string",
  "slug": "string",
  "description": "string",
  "phone": "string",
  "email": "string",
  "addressLine1": "string",
  "ward": "string",
  "district": "string",
  "city": "string",
  "latitude": 0.0,
  "longitude": 0.0,
  "openingHours": "string",
  "status": "string",
  "isPubliclyListed": true,
  "primaryPhotoUrl": "string"
}
```

**Section sources**
- [VenueDtos.cs](file://backend/CMS.Application/DTOs/VenueDtos.cs#L3-L111)

## Usage Examples

### Venue Setup
```javascript
// Create a new venue
const newVenue = {
  tenantId: "tenant-guid",
  name: "Pickleball Center West",
  slug: "pickleball-center-west",
  phone: "024 9999 8888",
  email: "west@pickleball.vn",
  addressLine1: "789 Tran Phu, Ha Dong",
  district: "Ha Dong",
  city: "Hanoi",
  latitude: 20.9876,
  longitude: 105.7654,
  openingHours: "{\"mon\":{\"open\":\"06:00\",\"close\":\"22:00\"},\"tue\":{\"open\":\"06:00\",\"close\":\"22:00\"}}",
  isPubliclyListed: true
};

// POST /api/venues
```

### Configuration Update
```javascript
// Update venue operating hours
const updatedHours = {
  openingHours: "{\"mon\":{\"open\":\"07:00\",\"close\":\"21:00\"},\"tue\":{\"open\":\"07:00\",\"close\":\"21:00\"}}"
};

// PUT /api/venues/{venue-id}
```

### Public Venue Retrieval
```javascript
// Get active venues in Hanoi
// GET /api/venues/by-city/Hanoi
// Filter client-side for active status
```

**Section sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L138-L170)
- [venueService.ts](file://frontend/src/services/venueService.ts#L23-L47)

## Integration with Frontend Components

### VenueList Integration
The Venues API directly supports the VenueList component by providing:
- Complete venue listings for administrative views
- Active venue filtering for public displays
- City-based filtering for location-specific searches
- Minimal data transfer with only essential fields

### VenueDetail Integration
The VenueDetail component utilizes multiple API endpoints:
- `GET /api/venues/{id}` for basic venue information
- `GET /api/venues/{id}/with-courts` for court availability display
- Related court and booking APIs for real-time scheduling

The component implements caching strategies and handles loading states appropriately during API calls.

```mermaid
sequenceDiagram
participant Frontend
participant API
participant Repository
Frontend->>API : GET /api/venues/{id}/with-courts
API->>Repository : GetVenueWithCourtsAsync(id)
Repository-->>API : Venue with Courts
API-->>Frontend : ApiResponse<VenueDto>
Frontend->>Frontend : Render VenueDetail
```

**Diagram sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L113-L133)
- [VenueDetail.tsx](file://frontend/src/pages/Public/VenueDetail.tsx#L160-L796)

**Section sources**
- [venueService.ts](file://frontend/src/services/venueService.ts#L23-L47)
- [VenueDetail.tsx](file://frontend/src/pages/Public/VenueDetail.tsx#L1-L797)

## Error Handling

The API implements comprehensive error handling with appropriate HTTP status codes:

### Success Responses
- **200 OK**: Successful GET, PUT, DELETE operations
- **201 Created**: Successful POST operations
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Unexpected server errors

### Error Response Structure
All errors return in the standardized ApiResponse format:
```json
{
  "success": false,
  "message": "Descriptive error message",
  "data": null,
  "errors": []
}
```

The API logs all errors with contextual information including venue IDs and operation types for debugging purposes.

**Section sources**
- [VenuesController.cs](file://backend/CMS.API/Controllers/VenuesController.cs#L36-L40)