# API Integration Layer

<cite>
**Referenced Files in This Document**   
- [api.ts](file://frontend/src/services/api.ts)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [courtService.ts](file://frontend/src/services/courtService.ts)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)
- [paymentService.ts](file://frontend/src/services/paymentService.ts)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts)
- [inventoryService.ts](file://frontend/src/services/inventoryService.ts)
- [marketingService.ts](file://frontend/src/services/marketingService.ts)
- [staffService.ts](file://frontend/src/services/staffService.ts)
- [venueService.ts](file://frontend/src/services/venueService.ts)
- [tournamentService.ts](file://frontend/src/services/tournamentService.ts)
- [customerService.ts](file://frontend/src/services/customerService.ts)
- [crmService.ts](file://frontend/src/services/crmService.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [API Configuration](#api-configuration)
3. [Service Module Pattern](#service-module-pattern)
4. [Service Implementation Examples](#service-implementation-examples)
5. [Request/Response Transformation](#requestresponse-transformation)
6. [Error Handling and Authentication](#error-handling-and-authentication)
7. [Service Usage in Components](#service-usage-in-components)
8. [Adding New API Endpoints](#adding-new-api-endpoints)
9. [Conclusion](#conclusion)

## Introduction
The API integration layer in the CMS frontend provides a robust and type-safe interface for communicating with the backend REST API. Built on Axios, this layer abstracts HTTP requests into meaningful service operations with proper error handling, authentication, and TypeScript type safety. The architecture follows a service module pattern where each domain (booking, court, membership, etc.) has its dedicated service file encapsulating related API calls.

This documentation details the configuration of the base API client, the service module pattern implementation, request/response handling, error management, and usage patterns across the application.

**Section sources**
- [api.ts](file://frontend/src/services/api.ts)

## API Configuration
The API integration layer is configured through the `api.ts` file, which creates an Axios instance with base settings and interceptors. The configuration establishes the base URL, default headers, request timeout, and response interceptors for JWT authentication and error handling.

```mermaid
classDiagram
class AxiosInstance {
+baseURL : string
+timeout : number
+headers : object
+interceptors : object
}
class RequestInterceptor {
+add Authorization header
+include JWT token from localStorage
}
class ResponseInterceptor {
+handle 401 Unauthorized
+redirect to login
+return response or reject error
}
AxiosInstance --> RequestInterceptor : "uses"
AxiosInstance --> ResponseInterceptor : "uses"
```

**Diagram sources**
- [api.ts](file://frontend/src/services/api.ts#L1-L42)

The API base URL is configured to leverage Vite's proxy in development, allowing relative URLs that work seamlessly across environments:

```typescript
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
```

The Axios instance is configured with:
- Base URL from environment variable or default `/api`
- 10-second timeout for requests
- Default Content-Type header of `application/json`
- Request interceptor to inject JWT tokens
- Response interceptor to handle authentication failures

**Section sources**
- [api.ts](file://frontend/src/services/api.ts#L1-L42)

## Service Module Pattern
The frontend implements a service module pattern where each domain has its dedicated service file. This pattern encapsulates related API calls, provides type safety through TypeScript interfaces, and abstracts raw HTTP requests into meaningful operations.

The service modules follow a consistent structure:
- Import the configured API instance
- Define TypeScript interfaces for request/response DTOs
- Export a service object with methods for each API operation
- Include helper methods for common operations
- Provide type safety and error handling

```mermaid
graph TB
subgraph "Service Modules"
A[bookingService.ts]
B[courtService.ts]
C[membershipService.ts]
D[paymentService.ts]
E[analyticsService.ts]
F[inventoryService.ts]
G[marketingService.ts]
H[staffService.ts]
I[venueService.ts]
J[tournamentService.ts]
K[customerService.ts]
L[crmService.ts]
end
subgraph "Core"
M[api.ts]
end
M --> A
M --> B
M --> C
M --> D
M --> E
M --> F
M --> G
M --> H
M --> I
M --> J
M --> K
M --> L
```

**Diagram sources**
- [api.ts](file://frontend/src/services/api.ts)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [courtService.ts](file://frontend/src/services/courtService.ts)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)
- [paymentService.ts](file://frontend/src/services/paymentService.ts)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts)
- [inventoryService.ts](file://frontend/src/services/inventoryService.ts)
- [marketingService.ts](file://frontend/src/services/marketingService.ts)
- [staffService.ts](file://frontend/src/services/staffService.ts)
- [venueService.ts](file://frontend/src/services/venueService.ts)
- [tournamentService.ts](file://frontend/src/services/tournamentService.ts)
- [customerService.ts](file://frontend/src/services/customerService.ts)
- [crmService.ts](file://frontend/src/services/crmService.ts)

Each service module exports a service object with methods that return promises, enabling async/await patterns in components. The services handle URL construction, parameter serialization, and response data extraction.

**Section sources**
- [api.ts](file://frontend/src/services/api.ts)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [courtService.ts](file://frontend/src/services/courtService.ts)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)

## Service Implementation Examples
### Booking Service
The booking service encapsulates all API operations related to court bookings. It provides methods for CRUD operations, filtering, and business logic helpers.

```mermaid
classDiagram
class BookingService {
+getAll(query : BookingQueryDto) : Promise<BookingDto[]>
+getById(id : string) : Promise<BookingDto>
+getUpcoming(userId : string) : Promise<BookingDto[]>
+create(data : CreateBookingDto) : Promise<BookingDto>
+update(id : string, data : UpdateBookingDto) : Promise<BookingDto>
+confirm(id : string) : Promise<BookingDto>
+cancel(id : string, reason : string) : Promise<BookingDto>
+complete(id : string) : Promise<BookingDto>
+getByCourtAndDate(courtId : string, startDate : string, endDate : string) : Promise<BookingDto[]>
+calculateDuration(startTime : string, endTime : string) : number
+canCancel(booking : BookingDto, hoursBeforeStart : number) : boolean
+isUpcoming(booking : BookingDto) : boolean
+isActive(booking : BookingDto) : boolean
}
class BookingDto {
+id : string
+courtId : string
+userId : string
+startTime : string
+endTime : string
+status : BookingStatus
+type : BookingType
+totalAmount : number
+paidAmount : number
+remainingAmount : number
+numberOfPlayers : number
+notes? : string
+cancellationReason? : string
+courtName? : string
+userName? : string
+venueName? : string
+createdAt : string
}
class CreateBookingDto {
+courtId : string
+userId : string
+startTime : string
+endTime : string
+type? : BookingType
+numberOfPlayers : number
+notes? : string
+isRecurring? : boolean
+recurrencePattern? : string
}
class UpdateBookingDto {
+startTime : string
+endTime : string
+numberOfPlayers : number
+notes? : string
}
class BookingQueryDto {
+courtId? : string
+userId? : string
+startDate? : string
+endDate? : string
+status? : BookingStatus
+pageNumber? : number
+pageSize? : number
}
BookingService --> BookingDto
BookingService --> CreateBookingDto
BookingService --> UpdateBookingDto
BookingService --> BookingQueryDto
```

**Diagram sources**
- [bookingService.ts](file://frontend/src/services/bookingService.ts#L1-L181)

The booking service demonstrates the service module pattern with:
- Comprehensive CRUD operations
- Filtered queries with URL parameter construction
- Business logic helpers (duration calculation, cancellation rules)
- Type safety through TypeScript interfaces
- Error handling via the base API configuration

**Section sources**
- [bookingService.ts](file://frontend/src/services/bookingService.ts#L1-L181)

### Membership Service
The membership service handles all operations related to membership plans and member management. It includes comprehensive functionality for plan management, member lifecycle operations, and analytics.

```mermaid
classDiagram
class MembershipService {
+getPlans(activeOnly : boolean) : Promise<MembershipPlanDto[]>
+getPlanById(id : string) : Promise<MembershipPlanDto>
+createPlan(data : CreatePlanDto) : Promise<MembershipPlanDto>
+updatePlan(id : string, data : UpdatePlanDto) : Promise<MembershipPlanDto>
+deletePlan(id : string) : Promise<boolean>
+togglePlanStatus(id : string, isActive : boolean) : Promise<MembershipPlanDto>
+getMembers(query? : MembershipQueryDto) : Promise<MembershipDto[]>
+getMemberById(id : string) : Promise<MembershipDto>
+getMemberByUserId(userId : string) : Promise<MembershipDto>
+createMember(data : CreateMembershipDto) : Promise<MembershipDto>
+updateMember(id : string, data : UpdateMembershipDto) : Promise<MembershipDto>
+getUsageStats(memberId : string) : Promise<UsageStatsDto>
+trackUsage(memberId : string, bookingId : string) : Promise<boolean>
+freeze(memberId : string, days : number, reason? : string) : Promise<MembershipDto>
+unfreeze(memberId : string) : Promise<MembershipDto>
+upgrade(memberId : string, newPlanId : string) : Promise<MembershipDto>
+downgrade(memberId : string, newPlanId : string) : Promise<MembershipDto>
+cancel(memberId : string, reason : string) : Promise<MembershipDto>
+renew(memberId : string) : Promise<MembershipDto>
+getStatistics() : Promise<MembershipStatisticsDto>
+getExpiringMembers(days : number) : Promise<MembershipDto[]>
+getRenewalRate(months : number) : Promise<number>
+calculateProgress(membership : MembershipDto) : number
+isExpiringSoon(membership : MembershipDto, daysThreshold : number) : boolean
+getStatusColor(status : MembershipStatus) : string
+getStatusLabel(status : MembershipStatus) : string
+getPlanTypeLabel(type : PlanType) : string
+formatCurrency(amount : number) : string
+getDaysRemaining(endDate : string) : number
}
class MembershipPlanDto {
+id : string
+name : string
+description : string
+planType : PlanType
+price : number
+duration : number
+hours? : number
+discount : number
+benefits : string[]
+isActive : boolean
+maxUsers : number
+sports : string[]
+tags : string[]
+freezeAllowed : boolean
+freezeMaxDays : number
+autoRenewDiscount : number
+loyaltyPoints : number
+guestPassesPerMonth : number
+priorityBooking : boolean
+activeMemberCount : number
+monthlyRevenue : number
+rating : number
+reviewCount : number
+createdAt : string
+updatedAt : string
}
class MembershipDto {
+id : string
+userId : string
+planId : string
+planName : string
+userName : string
+userPhone : string
+userEmail : string
+startDate : string
+endDate : string
+status : MembershipStatus
+points : number
+totalSpent : number
+autoRenew : boolean
+autoRenewPaymentMethod? : string
+hoursUsed? : number
+hoursTotal? : number
+daysUsed : number
+daysTotal : number
+sessionsCount : number
+freezeDaysRemaining : number
+createdAt : string
+updatedAt : string
}
MembershipService --> MembershipPlanDto
MembershipService --> MembershipDto
```

**Diagram sources**
- [membershipService.ts](file://frontend/src/services/membershipService.ts#L1-L444)

The membership service showcases advanced patterns including:
- Comprehensive member lifecycle management (upgrade, downgrade, freeze)
- Business logic helpers with formatting and calculation methods
- Analytics and statistics endpoints
- Type safety with extensive TypeScript interfaces
- Error handling through the base API configuration

**Section sources**
- [membershipService.ts](file://frontend/src/services/membershipService.ts#L1-L444)

## Request/Response Transformation
The API integration layer handles request/response transformation through Axios interceptors and service-level processing. The base API configuration ensures consistent request formatting and response handling across all services.

```mermaid
flowchart TD
A[Component] --> B[Service Method]
B --> C{Request Parameters}
C --> D[Serialize to URL params]
D --> E[Add Headers]
E --> F[Send Request]
F --> G[API Server]
G --> H[Response]
H --> I[Response Interceptor]
I --> J{Status Code}
J --> |200-299| K[Return Data]
J --> |401| L[Handle Unauthorized]
J --> |Other| M[Reject Error]
K --> N[Service Method]
N --> O[Component]
```

**Diagram sources**
- [api.ts](file://frontend/src/services/api.ts#L1-L42)

Request transformation includes:
- Automatic serialization of query parameters
- Default Content-Type header
- JWT token injection in Authorization header
- JSON request body formatting

Response transformation involves:
- Response data extraction (returning `response.data.data`)
- Error handling for non-2xx status codes
- Automatic redirection on 401 Unauthorized
- Consistent error propagation to service callers

**Section sources**
- [api.ts](file://frontend/src/services/api.ts#L1-L42)
- [bookingService.ts](file://frontend/src/services/bookingService.ts#L78-L79)
- [membershipService.ts](file://frontend/src/services/membershipService.ts#L179-L180)

## Error Handling and Authentication
The API integration layer implements comprehensive error handling and authentication through Axios interceptors. The response interceptor handles 401 Unauthorized errors by clearing the authentication token and redirecting to the login page.

```mermaid
sequenceDiagram
participant Component
participant Service
participant API
participant Interceptor
Component->>Service : Call service method
Service->>API : Send request
API-->>Interceptor : Return 401 Unauthorized
Interceptor->>Interceptor : Clear accessToken
Interceptor->>Interceptor : Redirect to /login
Interceptor-->>Service : Reject error
Service-->>Component : Propagate error
```

**Diagram sources**
- [api.ts](file://frontend/src/services/api.ts#L28-L38)

The authentication mechanism:
- Retrieves JWT token from localStorage
- Injects token in Authorization header for all requests
- Handles token expiration by redirecting to login
- Prevents unauthorized access to protected resources

Error handling includes:
- Centralized 401 handling for authentication
- Promise rejection for error propagation
- Consistent error format across services
- No additional error handling required in service methods

**Section sources**
- [api.ts](file://frontend/src/services/api.ts#L14-L38)

## Service Usage in Components
Services are used in components through async/await patterns, often combined with React hooks for state management. Components import the relevant service and call its methods, handling loading states and errors appropriately.

```mermaid
flowchart TD
A[Component] --> B[useState for loading]
A --> C[useState for data]
A --> D[useState for error]
A --> E[useEffect or handler]
E --> F[Set loading true]
E --> G[Call service method]
G --> H{Success?}
H --> |Yes| I[Set data]
H --> |No| J[Set error]
H --> K[Set loading false]
I --> K
J --> K
K --> L[Render UI]
```

**Diagram sources**
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)

Typical usage patterns include:
- Using useState for loading, data, and error states
- Calling service methods in useEffect or event handlers
- Using async/await for cleaner asynchronous code
- Handling errors with try/catch blocks
- Managing loading states to improve UX

Example usage pattern:
```typescript
const [bookings, setBookings] = useState<BookingDto[]>([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState<string | null>(null)

useEffect(() => {
  const fetchBookings = async () => {
    try {
      setLoading(true)
      const result = await bookingService.getAll()
      setBookings(result)
    } catch (err) {
      setError('Failed to fetch bookings')
    } finally {
      setLoading(false)
    }
  }
  
  fetchBookings()
}, [])
```

**Section sources**
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)

## Adding New API Endpoints
To add new API endpoints, follow the established service module pattern:

1. **Identify the domain** - Determine which service module the endpoint belongs to (booking, court, membership, etc.)

2. **Define TypeScript interfaces** - Create interfaces for request and response DTOs:
```typescript
export interface NewEndpointDto {
  id: string
  name: string
  value: number
  createdAt: string
}

export interface CreateNewEndpointDto {
  name: string
  value: number
}
```

3. **Add the service method** - Implement the method in the appropriate service file:
```typescript
async createNewEndpoint(data: CreateNewEndpointDto) {
  const response = await api.post<{ success: boolean; data: NewEndpointDto }>(
    '/new-endpoint', 
    data
  )
  return response.data.data
}
```

4. **Handle query parameters** - For GET requests with filters, use URLSearchParams:
```typescript
async getByFilters(filters: FilterDto) {
  const params = new URLSearchParams()
  if (filters.status) params.append('status', filters.status)
  if (filters.date) params.append('date', filters.date)
  
  const url = `/new-endpoint?${params.toString()}`
  const response = await api.get<{ success: boolean; data: NewEndpointDto[] }>(url)
  return response.data.data || []
}
```

5. **Add helper methods** - Include any business logic helpers:
```typescript
calculateValue(base: number, multiplier: number): number {
  return base * multiplier
}
```

6. **Maintain consistency** - Follow existing patterns for:
- Method naming conventions
- Error handling
- Type safety
- Response data extraction
- Loading state management

The existing services provide comprehensive examples of these patterns and should be used as reference when adding new endpoints.

**Section sources**
- [api.ts](file://frontend/src/services/api.ts)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)

## Conclusion
The API integration layer in the CMS frontend provides a robust, type-safe, and maintainable interface for communicating with the backend API. The service module pattern ensures separation of concerns, with each domain having its dedicated service file that encapsulates related API operations.

Key features of the implementation include:
- Centralized API configuration with Axios
- JWT authentication handling through interceptors
- Comprehensive error handling and redirection
- Type safety with TypeScript interfaces
- Consistent service patterns across domains
- Business logic helpers within service modules
- Async/await patterns for cleaner asynchronous code
- Loading state management in components

This architecture enables efficient development, reduces code duplication, and provides a clear separation between API integration concerns and component logic. New API endpoints can be added following the established patterns, ensuring consistency and maintainability across the codebase.

**Section sources**
- [api.ts](file://frontend/src/services/api.ts)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [courtService.ts](file://frontend/src/services/courtService.ts)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)