# Membership Management

<cite>
**Referenced Files in This Document**   
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs)
- [MembershipPlan.cs](file://backend/CMS.Core/Entities/Membership.cs)
- [MembershipFreezeRequest.cs](file://backend/CMS.Core/Entities/MembershipFreezeRequest.cs)
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs)
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs)
- [MembershipPlansController.cs](file://backend/CMS.API/Controllers/MembershipPlansController.cs)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)
- [UpgradeDowngrade.tsx](file://frontend/src/pages/Memberships/UpgradeDowngrade.tsx)
- [MyMembership.tsx](file://frontend/src/pages/Public/MyMembership.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Domain Model](#domain-model)
3. [Subscription Lifecycle Management](#subscription-lifecycle-management)
4. [Proration Calculations](#proration-calculations)
5. [API Endpoints](#api-endpoints)
6. [Frontend Components](#frontend-components)
7. [Integration with Other Modules](#integration-with-other-modules)
8. [Common Issues and Solutions](#common-issues-and-solutions)

## Introduction
The Membership Management module provides a comprehensive subscription-based access control system for managing user memberships. It supports various membership plan types including hourly, monthly, quarterly, annual, family, and corporate plans with automated recurring billing. The system enables members to browse plans, enroll in subscriptions, and manage their membership lifecycle through upgrade, downgrade, freeze, and cancellation operations. The module integrates with Booking, Payment, and CRM systems to provide seamless access privileges and automated billing. With features like loyalty points, guest passes, and priority booking, the system enhances member engagement and retention.

## Domain Model
The domain model consists of core entities that represent the membership system's data structure and relationships. The primary entities include Membership, MembershipPlan, MembershipFreezeRequest, and MembershipUpgrade, which work together to manage subscription lifecycle and member privileges.

```mermaid
classDiagram
class Membership {
+Guid UserId
+Guid MembershipPlanId
+DateTime StartDate
+DateTime EndDate
+MembershipStatus Status
+bool AutoRenew
+int TotalFreezeDaysUsed
+DateTime? FreezeStartDate
+DateTime? FreezeEndDate
+string? FreezeReason
+int GuestPassesUsed
+int BookingsMade
+decimal TotalSavings
}
class MembershipPlan {
+string Name
+string Description
+MembershipType Type
+MembershipTier Tier
+decimal Price
+int DurationDays
+int DiscountPercentage
+int MaxGuestPasses
+int MaxFreezeDays
+string? Benefits
+bool IsActive
+int DisplayOrder
}
class MembershipFreezeRequest {
+Guid MembershipId
+DateTime RequestedStartDate
+DateTime RequestedEndDate
+int FreezeDays
+string Reason
+FreezeRequestStatus Status
+Guid? ReviewedBy
+DateTime? ReviewedAt
+string? ReviewNotes
+DateTime? ActualStartDate
+DateTime? ActualEndDate
}
class MembershipUpgrade {
+Guid MembershipId
+Guid OldPlanId
+Guid NewPlanId
+UpgradeType Type
+DateTime EffectiveDate
+decimal OldPlanPrice
+decimal NewPlanPrice
+int DaysRemaining
+decimal ProratedAmount
+decimal AmountDue
+decimal CreditAmount
+bool IsPaid
+Guid? PaymentId
+string? Notes
}
class MembershipUsageLog {
+Guid MembershipId
+UsageLogType Type
+DateTime ActivityDate
+string Description
+Guid? RelatedBookingId
+Guid? RelatedUpgradeId
+Guid? RelatedFreezeRequestId
+decimal? DiscountApplied
+decimal? SavingsAmount
+int? PointsEarned
+int? PointsRedeemed
+string? Metadata
}
Membership --> MembershipPlan : "has plan"
Membership --> User : "belongs to"
Membership --> MembershipFreezeRequest : "has"
Membership --> MembershipUpgrade : "has"
Membership --> MembershipUsageLog : "has"
MembershipUpgrade --> MembershipPlan "old plan"
MembershipUpgrade --> MembershipPlan "new plan"
```

**Diagram sources**
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L8-L31)
- [MembershipFreezeRequest.cs](file://backend/CMS.Core/Entities/MembershipFreezeRequest.cs#L9-L27)
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs#L9-L32)

**Section sources**
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L8-L54)
- [MembershipFreezeRequest.cs](file://backend/CMS.Core/Entities/MembershipFreezeRequest.cs#L9-L27)
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs#L9-L32)

## Subscription Lifecycle Management
The membership lifecycle encompasses enrollment, activation, modification, and termination processes. Members can enroll in plans through the public interface, with options for auto-renewal and various payment methods. The system supports multiple operations for managing active subscriptions including freezing, unfreezing, upgrading, downgrading, and cancellation.

### Enrollment and Activation
Membership enrollment is initiated through the `CreateMembership` endpoint, which validates that the user doesn't already have an active membership. Upon successful enrollment, the system creates a membership record with start and end dates based on the selected plan's duration. The activation process includes setting the initial status to "Active" and configuring auto-renewal preferences.

### Modification Operations
The system supports several modification operations that allow members to adjust their subscription plans according to their needs:

- **Freezing**: Members can temporarily pause their membership for a specified period (up to their plan's maximum freeze days). When a membership is frozen, the end date is extended by the freeze duration, preserving the member's benefits without requiring additional payment.
- **Upgrading**: Members can upgrade to a higher-tier plan, with prorated billing calculations applied to the remaining days of their current billing cycle.
- **Downgrading**: Members can downgrade to a lower-tier plan, with credit calculations applied to their account for the difference in plan value.
- **Cancellation**: Members can cancel their subscription, which sets the status to "Cancelled" and disables auto-renewal.

```mermaid
stateDiagram-v2
[*] --> Inactive
Inactive --> Pending : Enroll in plan
Pending --> Active : Payment confirmed
Active --> Frozen : Request freeze
Frozen --> Active : Unfreeze
Active --> Active : Upgrade/Downgrade
Active --> Cancelled : Cancel membership
Active --> Expired : End date reached
Cancelled --> [*]
Expired --> [*]
state Active {
[*] --> AutoRenew : Auto-renew enabled
[*] --> ManualRenew : Auto-renew disabled
}
```

**Diagram sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L148-L196)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L241-L328)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L339-L472)

**Section sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L148-L196)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L241-L328)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L339-L472)

## Proration Calculations
The MembershipProratedService handles complex proration calculations for mid-cycle plan changes, ensuring accurate billing period calculations when members upgrade or downgrade their subscriptions. The service implements precise financial calculations that account for daily rates, unused amounts, and proper credit application.

### Upgrade Proration Logic
When upgrading a membership, the system calculates the prorated amount due by:
1. Determining the daily rate of the current plan
2. Calculating the unused value of the current plan based on remaining days
3. Calculating the prorated cost of the new plan for the remaining days
4. Determining the additional amount due (new plan cost minus unused value)

```mermaid
flowchart TD
Start([Upgrade Request]) --> ValidateInput["Validate Current Membership"]
ValidateInput --> InputValid{"Membership Active?"}
InputValid --> |No| ReturnError["Return Error Response"]
InputValid --> |Yes| CalculateDailyRate["Calculate Daily Rate of Current Plan"]
CalculateDailyRate --> CalculateUnused["Calculate Unused Amount"]
CalculateUnused --> CalculateNewCost["Calculate Prorated Cost of New Plan"]
CalculateNewCost --> CalculateDue["Calculate Amount Due"]
CalculateDue --> ApplyChanges["Apply Plan Change"]
ApplyChanges --> UpdateEndDate["Update Membership End Date"]
UpdateEndDate --> ProcessPayment["Process Additional Payment"]
ProcessPayment --> UpdateRecord["Update Membership Record"]
UpdateRecord --> ReturnSuccess["Return Success Response"]
ReturnError --> End([Operation Complete])
ReturnSuccess --> End
```

**Diagram sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L14-L63)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L339-L397)

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L14-L63)

### Downgrade Proration Logic
When downgrading a membership, the system calculates the credit amount by:
1. Determining the daily rate of the current plan
2. Calculating the unused value of the current plan based on remaining days
3. Calculating the prorated cost of the new plan for the remaining days
4. Determining the credit amount (unused value minus new plan cost)

The credit amount is applied to the member's account and can be used toward future payments or reflected in reduced billing amounts.

## API Endpoints
The Membership Management module exposes a comprehensive set of RESTful API endpoints for managing membership operations. These endpoints follow consistent naming conventions and HTTP method usage patterns, providing a standardized interface for both administrative and member-facing operations.

### Membership Plans Endpoints
| HTTP Method | Endpoint | Description |
|-----------|---------|-------------|
| GET | /api/membership-plans | Retrieve all membership plans with optional filtering |
| GET | /api/membership-plans/{id} | Retrieve details of a specific membership plan |
| GET | /api/membership-plans/active | Retrieve all active membership plans |
| GET | /api/membership-plans/public | Retrieve public-facing membership plans |
| POST | /api/membership-plans | Create a new membership plan |
| PUT | /api/membership-plans/{id} | Update an existing membership plan |
| DELETE | /api/membership-plans/{id} | Delete a membership plan (soft delete) |
| PATCH | /api/membership-plans/{id}/toggle | Toggle active/inactive status of a plan |

### Memberships Endpoints
| HTTP Method | Endpoint | Description |
|-----------|---------|-------------|
| GET | /api/memberships | Retrieve all memberships with filtering options |
| GET | /api/memberships/{id} | Retrieve details of a specific membership |
| GET | /api/memberships/by-user/{userId} | Retrieve membership for a specific user |
| POST | /api/memberships | Create a new membership (enrollment) |
| PUT | /api/memberships/{id} | Update membership details |
| POST | /api/memberships/{id}/freeze | Freeze a membership |
| POST | /api/memberships/{id}/unfreeze | Unfreeze a membership |
| POST | /api/memberships/{id}/upgrade | Upgrade membership to a new plan |
| POST | /api/memberships/{id}/downgrade | Downgrade membership to a new plan |
| POST | /api/memberships/{id}/cancel | Cancel a membership |
| POST | /api/memberships/{id}/renew | Manually renew a membership |

### Analytics Endpoints
| HTTP Method | Endpoint | Description |
|-----------|---------|-------------|
| GET | /api/memberships/analytics | Retrieve membership analytics and statistics |
| GET | /api/memberships/expiring | Retrieve memberships expiring within a specified period |

**Section sources**
- [MembershipPlansController.cs](file://backend/CMS.API/Controllers/MembershipPlansController.cs#L26-L302)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L37-L762)

## Frontend Components
The frontend implementation provides intuitive user interfaces for both administrative staff and members to manage membership operations. The components are organized into public and admin sections, each tailored to the specific needs of their respective user groups.

### Public-Facing Components
The public components enable members to view and manage their membership information through a user-friendly dashboard.

#### My Membership Dashboard
The MyMembership component displays a virtual membership card with tier-based styling, usage statistics, and quick action buttons. Key features include:
- Virtual membership card with QR code for venue access
- Circular usage meter showing days used vs. total days
- Benefits checklist with visual indicators for included/excluded benefits
- Quick stats for loyalty points, guest passes, and bookings
- Action buttons for upgrade, freeze, and cancellation operations

```mermaid
flowchart TD
A[My Membership Dashboard] --> B[Virtual Membership Card]
A --> C[Usage Meter]
A --> D[Benefits Checklist]
A --> E[Quick Stats]
A --> F[Action Buttons]
B --> B1[Member Name & Photo]
B --> B2[Tier & Status]
B --> B3[Membership Number]
B --> B4[QR Code]
C --> C1[Days Used/Total]
C --> C2[Usage Percentage]
D --> D1[Included Benefits]
D --> D2[Excluded Benefits]
E --> E1[Loyalty Points]
E --> E2[Guest Passes]
E --> E3[Bookings This Month]
F --> F1[Upgrade]
F --> F2[Freeze]
F --> F3[Cancel]
```

**Diagram sources**
- [MyMembership.tsx](file://frontend/src/pages/Public/MyMembership.tsx#L185-L748)

**Section sources**
- [MyMembership.tsx](file://frontend/src/pages/Public/MyMembership.tsx#L185-L748)

### Administrative Components
The administrative components provide comprehensive tools for managing membership plans and member accounts.

#### Upgrade/Downgrade Workflow
The UpgradeDowngrade component guides administrators through the plan change process with side-by-side plan comparison and proration calculations. The workflow includes:
- Selection of new plan from available options
- Configuration of effective date (immediate or next billing cycle)
- Preview of proration calculations with detailed breakdown
- Side-by-side comparison of current and new plan benefits
- Confirmation of the plan change operation

```mermaid
sequenceDiagram
participant Admin as "Administrator"
participant Frontend as "Frontend"
participant Backend as "Backend API"
participant Service as "MembershipProratedService"
Admin->>Frontend : Select member for plan change
Frontend->>Backend : GET /api/memberships/{id}
Backend-->>Frontend : Return membership details
Frontend->>Backend : GET /api/membership-plans
Backend-->>Frontend : Return available plans
Admin->>Frontend : Select new plan
Frontend->>Service : Calculate proration
Service-->>Frontend : Return calculation details
Frontend->>Admin : Display calculation preview
Admin->>Frontend : Confirm plan change
Frontend->>Backend : POST /api/memberships/{id}/upgrade
Backend->>Backend : Process plan change
Backend-->>Frontend : Return updated membership
Frontend-->>Admin : Display success message
```

**Diagram sources**
- [UpgradeDowngrade.tsx](file://frontend/src/pages/Memberships/UpgradeDowngrade.tsx#L67-L491)
- [membershipService.ts](file://frontend/src/services/membershipService.ts#L279-L312)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L339-L397)

**Section sources**
- [UpgradeDowngrade.tsx](file://frontend/src/pages/Memberships/UpgradeDowngrade.tsx#L67-L491)

## Integration with Other Modules
The Membership Management module integrates with several other system components to provide a cohesive experience across the platform.

### Booking Integration
The membership system grants access privileges to booking functionality based on the member's plan tier and benefits. When a member creates a booking, the system:
- Validates membership status and active benefits
- Applies any applicable discounts based on the membership plan
- Tracks usage against plan limitations (e.g., peak hours, court types)
- Updates the member's usage statistics and loyalty points

### Payment Integration
The payment integration handles automated billing for recurring memberships and proration calculations. Key integration points include:
- Processing auto-renewal payments at the end of each billing cycle
- Handling additional payments for plan upgrades
- Applying credits for plan downgrades
- Managing payment methods and billing information
- Processing freeze fees when applicable

### CRM Integration
The CRM integration enables targeted marketing and member retention strategies by:
- Tracking member engagement and usage patterns
- Identifying members approaching expiration for renewal campaigns
- Segmenting members by plan type, tier, and usage behavior
- Triggering automated communication for important events (expiration, freeze approval, etc.)
- Providing analytics for membership performance and churn rates

```mermaid
graph TB
A[Membership Management] --> B[Booking System]
A --> C[Payment System]
A --> D[CRM System]
B --> E[Court Availability]
B --> F[Booking Limits]
B --> G[Priority Booking]
C --> H[Auto-Renewal]
C --> I[Proration Billing]
C --> J[Payment Methods]
D --> K[Member Segmentation]
D --> L[Renewal Campaigns]
D --> M[Churn Analysis]
D --> N[Communication]
```

**Diagram sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)

**Section sources**
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L567-L616)
- [membershipService.ts](file://frontend/src/services/membershipService.ts#L334-L354)

## Common Issues and Solutions
The Membership Management system addresses several common challenges in subscription-based access control through carefully designed solutions.

### Mid-Cycle Plan Changes
Handling mid-cycle plan changes requires accurate proration calculations to ensure fair billing. The system addresses this by:
- Calculating daily rates for both current and new plans
- Determining unused value of the current plan based on remaining days
- Applying proper credits or additional charges based on the difference
- Preserving the original end date while adjusting the plan benefits

### Accurate Billing Period Calculations
To ensure accurate billing period calculations, the system implements:
- Precise date arithmetic that accounts for leap years and varying month lengths
- Timezone-aware calculations using UTC timestamps
- Proper handling of daylight saving time transitions
- Validation of billing cycles (monthly, quarterly, annual) against calendar boundaries

### Freeze Period Management
The freeze functionality allows members to temporarily pause their membership while preserving their benefits. The system ensures accurate freeze period management by:
- Validating that freeze requests do not exceed the plan's maximum allowed freeze days
- Extending the membership end date by the freeze duration
- Preventing overlapping freeze periods
- Tracking freeze history for audit and reporting purposes

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L14-L164)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L241-L328)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L339-L472)