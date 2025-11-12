# Memberships API

<cite>
**Referenced Files in This Document**   
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs)
- [MembershipPlansController.cs](file://backend/CMS.API/Controllers/MembershipPlansController.cs)
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs)
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs)
- [MembershipPlanDtos.cs](file://backend/CMS.Application/DTOs/MembershipPlanDtos.cs)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Components](#core-components)
3. [Endpoint Reference](#endpoint-reference)
4. [Proration Logic](#proration-logic)
5. [Data Models](#data-models)
6. [Frontend Integration](#frontend-integration)
7. [Error Handling](#error-handling)
8. [Usage Examples](#usage-examples)

## Introduction
The Memberships API provides comprehensive functionality for managing membership subscriptions within the CMS platform. This API enables users to create, upgrade, downgrade, freeze, and cancel memberships through a robust set of endpoints in the MembershipsController and MembershipPlansController. The system incorporates sophisticated proration logic for billing calculations during plan changes, ensuring accurate financial transactions. Membership and plan data are represented through standardized DTOs (Data Transfer Objects) that define request/response formats with support for trial periods, billing cycles, and auto-renewal settings. The API integrates with payment systems for invoice generation and handles various error scenarios such as insufficient payment methods or conflicting freeze requests. Frontend components like UpgradeDowngrade and FreezeRequests provide user-friendly interfaces for membership management.

## Core Components

The Memberships API consists of two primary controllers that handle all membership-related operations. The MembershipsController manages individual membership subscriptions, including CRUD operations and lifecycle actions like upgrades, downgrades, freezes, and cancellations. It interacts with the MembershipProratedService to calculate billing adjustments during plan changes. The MembershipPlansController handles the management of membership plans, allowing administrators to create, update, and retrieve available plans. Both controllers utilize DTOs to standardize data exchange between the frontend and backend. The system maintains detailed records of membership usage, freeze requests, and upgrade history through related entities. Integration with payment systems ensures proper invoice generation and transaction processing when membership changes occur.

**Section sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L10-L760)
- [MembershipPlansController.cs](file://backend/CMS.API/Controllers/MembershipPlansController.cs#L10-L364)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L1-L55)

## Endpoint Reference

### MembershipsController Endpoints

```mermaid
flowchart TD
A[MembershipsController] --> B[GET /api/memberships]
A --> C[GET /api/memberships/{id}]
A --> D[GET /api/memberships/by-user/{userId}]
A --> E[POST /api/memberships]
A --> F[PUT /api/memberships/{id}]
A --> G[POST /api/memberships/{id}/freeze]
A --> H[POST /api/memberships/{id}/unfreeze]
A --> I[POST /api/memberships/{id}/upgrade]
A --> J[POST /api/memberships/{id}/downgrade]
A --> K[POST /api/memberships/{id}/cancel]
A --> L[POST /api/memberships/{id}/renew]
A --> M[GET /api/memberships/analytics]
A --> N[GET /api/memberships/expiring]
A --> O[GET /api/memberships/usage/{id}]
```

**Diagram sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L10-L760)

### MembershipPlansController Endpoints

```mermaid
flowchart TD
P[MembershipPlansController] --> Q[GET /api/membership-plans]
P --> R[GET /api/membership-plans/{id}]
P --> S[GET /api/membership-plans/active]
P --> T[GET /api/membership-plans/public]
P --> U[POST /api/membership-plans]
P --> V[PUT /api/membership-plans/{id}]
P --> W[DELETE /api/membership-plans/{id}]
P --> X[PATCH /api/membership-plans/{id}/toggle]
```

**Diagram sources**
- [MembershipPlansController.cs](file://backend/CMS.API/Controllers/MembershipPlansController.cs#L10-L364)

## Proration Logic

The MembershipProratedService implements proration calculations for membership upgrades and downgrades. When upgrading a membership, the service calculates the unused value of the current plan based on remaining days and daily rate, then determines the prorated cost of the new plan. The difference represents the additional amount due. For downgrades, the service calculates the credit amount that should be applied based on the difference between the unused portion of the current plan and the prorated cost of the new plan. The proration calculation takes into account the current membership's start and end dates, the current plan's price and duration, and the new plan's price and duration. When a membership has expired, the full price of the new plan is charged regardless of upgrade or downgrade direction.

```mermaid
flowchart TD
Start([Proration Calculation]) --> CheckStatus{"Membership Active?"}
CheckStatus --> |No| FullPrice["Charge Full New Plan Price"]
CheckStatus --> |Yes| CalculateRemaining["Calculate Remaining Days"]
CalculateRemaining --> CalculateUnused["Calculate Unused Amount"]
CalculateUnused --> CheckDirection{"Upgrade or Downgrade?"}
CheckDirection --> |Upgrade| CalculateDue["Amount Due = New Plan Prorated - Unused Amount"]
CheckDirection --> |Downgrade| CalculateCredit["Credit Amount = Unused Amount - New Plan Prorated"]
CalculateDue --> AdjustEndDate["Adjust End Date Based on New Plan"]
CalculateCredit --> AdjustEndDate
AdjustEndDate --> Complete([Return Calculation Result])
```

**Diagram sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L8-L164)

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L8-L164)

## Data Models

### Membership DTO Structure

```mermaid
classDiagram
class MembershipDto {
+Guid Id
+Guid UserId
+string UserName
+string UserEmail
+Guid MembershipPlanId
+string PlanName
+MembershipType PlanType
+MembershipTier PlanTier
+DateTime StartDate
+DateTime EndDate
+MembershipStatus Status
+string StatusName
+int LoyaltyPoints
+decimal TotalSpent
+bool AutoRenew
+int TotalFreezeDaysUsed
+int RemainingFreezeDays
+DateTime? FreezeStartDate
+DateTime? FreezeEndDate
+string? FreezeReason
+int GuestPassesUsed
+int RemainingGuestPasses
+int BookingsMade
+decimal TotalSavings
+int DaysRemaining
+bool IsExpiringSoon
+DateTime CreatedAt
}
```

**Diagram sources**
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs#L4-L33)

### Membership Plan DTO Structure

```mermaid
classDiagram
class MembershipPlanDto {
+Guid Id
+string Name
+string Description
+MembershipType Type
+string TypeName
+MembershipTier Tier
+string TierName
+decimal Price
+int DurationDays
+int DiscountPercentage
+int MaxGuestPasses
+int MaxFreezeDays
+string[] Benefits
+bool IsActive
+int DisplayOrder
+int ActiveMembersCount
+DateTime CreatedAt
}
```

**Diagram sources**
- [MembershipPlanDtos.cs](file://backend/CMS.Application/DTOs/MembershipPlanDtos.cs#L4-L23)

### Prorated Calculation DTO

```mermaid
classDiagram
class ProratedCalculationDto {
+decimal CurrentPlanPrice
+decimal NewPlanPrice
+int DaysRemaining
+int TotalDays
+decimal UnusedAmount
+decimal AmountDue
+decimal CreditAmount
+bool IsUpgrade
+string Description
}
```

**Diagram sources**
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs#L132-L143)

## Frontend Integration

Frontend components interact with the Memberships API through service calls that map to the backend endpoints. The UpgradeDowngrade component facilitates plan changes by first calling the upgrade/downgrade endpoint with ApplyProration=false to preview the financial impact, then applying the change when confirmed by the user. The FreezeRequests component manages membership freezes by validating remaining freeze days against the plan's MaxFreezeDays limit before submitting freeze requests. Both components handle the display of membership status, remaining benefits, and expiration warnings based on the data returned from the API. The service layer transforms backend DTOs into frontend-compatible interfaces, handling date formatting and currency display.

```mermaid
sequenceDiagram
participant UI as Frontend Component
participant Service as membershipService
participant API as Memberships API
participant DB as Database
UI->>Service : Request membership data
Service->>API : GET /api/memberships/{id}
API->>DB : Retrieve membership with plan details
DB-->>API : Return membership data
API-->>Service : Return MembershipDto
Service-->>UI : Transform and display data
UI->>Service : Initiate upgrade preview
Service->>API : POST /api/memberships/{id}/upgrade (ApplyProration=false)
API->>MembershipProratedService : CalculateUpgradeProration()
MembershipProratedService-->>API : Return ProratedCalculationDto
API-->>Service : Return calculation result
Service-->>UI : Display upgrade preview
UI->>Service : Confirm upgrade
Service->>API : POST /api/memberships/{id}/upgrade (ApplyProration=true)
API->>DB : Update membership plan and end date
API->>DB : Create MembershipUpgrade record
DB-->>API : Confirm update
API-->>Service : Return updated membership
Service-->>UI : Refresh membership display
```

**Diagram sources**
- [membershipService.ts](file://frontend/src/services/membershipService.ts)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L338-L396)

**Section sources**
- [membershipService.ts](file://frontend/src/services/membershipService.ts)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L338-L396)

## Error Handling

The Memberships API implements comprehensive error handling for various scenarios. When attempting to create a membership for a user who already has an active membership, the API returns a 400 Bad Request response. Freeze operations validate that the requested freeze days do not exceed the remaining available freeze days defined by the membership plan. Upgrade requests verify that the new plan has a higher price than the current plan, while downgrades require a lower-priced plan. The system prevents multiple concurrent freezes by checking the current freeze status before processing freeze requests. Cancellation operations validate that the membership is not already cancelled. All error responses follow the ApiResponse format with descriptive error messages to guide frontend handling.

```mermaid
flowchart TD
A[API Request] --> B{Validate Request}
B --> |Invalid| C[Return 400 with Error Message]
B --> |Valid| D{Business Logic Check}
D --> |Failed| E[Return 400 with Specific Error]
D --> |Passed| F[Process Request]
F --> G{Database Operation}
G --> |Failed| H[Return 500 with Error]
G --> |Success| I[Return 200 with Result]
C --> |Example| J["User already has active membership"]
E --> |Example| K["Freeze days exceed remaining allowance"]
E --> |Example| L["New plan price not higher for upgrade"]
E --> |Example| M["Membership already cancelled"]
```

**Diagram sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L154-L158)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L266-L270)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L364-L367)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L488-L491)

**Section sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs)

## Usage Examples

### Membership Activation
To activate a new membership, send a POST request to /api/memberships with a CreateMembershipDto containing the UserId and MembershipPlanId. The system automatically sets the StartDate to the current date and calculates the EndDate based on the plan's DurationDays. The membership status is set to Active, and AutoRenew is configured according to the request.

### Plan Upgrade with Proration
To upgrade a membership, send a POST request to /api/memberships/{id}/upgrade with an UpgradeMembershipDto containing the NewPlanId. Setting ApplyProration=false returns a preview of the proration calculation without applying the change. Setting ApplyProration=true applies the upgrade, adjusts the EndDate based on remaining days, and updates the TotalSpent amount.

### Membership Freeze
To freeze a membership, send a POST request to /api/memberships/{id}/freeze with a FreezeMembershipDto specifying the FreezeDays and Reason. The system validates that the membership is active and not already frozen, checks that the requested freeze days do not exceed the remaining allowance, then updates the status to Frozen and extends the EndDate by the freeze duration.

### Membership Cancellation
To cancel a membership, send a POST request to /api/memberships/{id}/cancel with a CancelMembershipDto containing the Reason. The system updates the status to Cancelled, sets AutoRenew to false, and prevents future renewals. The membership remains accessible until the EndDate but cannot be reactivated.

**Section sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs)
- [MembershipDtos.cs](file://backend/CMS.Application/DTOs/MembershipDtos.cs)