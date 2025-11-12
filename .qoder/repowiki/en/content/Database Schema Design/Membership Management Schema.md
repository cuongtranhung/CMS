# Membership Management Schema

<cite>
**Referenced Files in This Document**   
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs)
- [MembershipPlan.cs](file://backend/CMS.Core/Entities/Membership.cs)
- [MembershipFreezeRequest.cs](file://backend/CMS.Core/Entities/MembershipFreezeRequest.cs)
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs)
- [MembershipConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipConfiguration.cs)
- [MembershipFreezeRequestConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipFreezeRequestConfiguration.cs)
- [MembershipUpgradeConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipUpgradeConfiguration.cs)
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Entities](#core-entities)
3. [Relationships and Dependencies](#relationships-and-dependencies)
4. [Proration Logic](#proration-logic)
5. [Billing Cycles and Renewals](#billing-cycles-and-renewals)
6. [Freeze Request Handling](#freeze-request-handling)
7. [Membership Upgrade and Downgrade](#membership-upgrade-and-downgrade)
8. [Audit Trails and Concurrency](#audit-trails-and-concurrency)
9. [Indexing and Query Patterns](#indexing-and-query-patterns)
10. [Integration with Payment Processing](#integration-with-payment-processing)

## Introduction
The Membership Management Schema provides a comprehensive data model for managing user subscriptions within the CMS platform. This document details the core entities, their relationships, and business logic governing membership lifecycle operations including proration, billing cycles, freeze requests, and upgrades. The system supports flexible membership plans with various pricing models and duration options, while maintaining audit trails and supporting analytical queries for business intelligence.

## Core Entities

The membership domain centers around two primary entities: Membership and MembershipPlan. These represent the subscription relationship between users and service tiers, with supporting entities for lifecycle management.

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
}
class MembershipPlan {
+string Name
+string Description
+MembershipType Type
+MembershipTier Tier
+decimal Price
+int DurationDays
+int MaxGuestPasses
+int MaxFreezeDays
+bool IsActive
}
Membership --> MembershipPlan : "has plan"
MembershipPlan --> Membership : "has many"
```

**Diagram sources**
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L7-L31)
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L36-L53)

**Section sources**
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L7-L55)

## Relationships and Dependencies

The data model establishes clear relationships between memberships, plans, and related operations. Navigation properties enable efficient querying of related data while foreign key constraints maintain referential integrity.

```mermaid
classDiagram
class Membership {
+ICollection<MembershipFreezeRequest> FreezeRequests
+ICollection<MembershipUpgrade> Upgrades
+ICollection<MembershipUsageLog> UsageLogs
}
class MembershipFreezeRequest {
+Guid MembershipId
+DateTime RequestedStartDate
+DateTime RequestedEndDate
+int FreezeDays
+FreezeRequestStatus Status
}
class MembershipUpgrade {
+Guid MembershipId
+Guid OldPlanId
+Guid NewPlanId
+UpgradeType Type
+DateTime EffectiveDate
+decimal AmountDue
+bool IsPaid
}
Membership --> MembershipFreezeRequest : "has many"
Membership --> MembershipUpgrade : "has many"
MembershipFreezeRequest --> Membership : "belongs to"
MembershipUpgrade --> Membership : "belongs to"
```

**Diagram sources**
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L28-L30)
- [MembershipFreezeRequest.cs](file://backend/CMS.Core/Entities/MembershipFreezeRequest.cs#L23-L25)
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs#L26-L30)

**Section sources**
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L7-L31)
- [MembershipFreezeRequest.cs](file://backend/CMS.Core/Entities/MembershipFreezeRequest.cs#L8-L26)
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs#L8-L30)

## Proration Logic

The system implements prorated calculations for membership upgrades and downgrades, ensuring fair billing when changing plans mid-cycle. The MembershipProratedService handles these calculations based on remaining days and daily rates.

```mermaid
flowchart TD
Start([Upgrade/Downgrade Request]) --> Validate{"Valid Operation?"}
Validate --> |No| ReturnError["Return Validation Error"]
Validate --> |Yes| CalculateProration["Calculate Prorated Amount"]
CalculateProration --> GetRemainingDays["Get Days Remaining in Current Cycle"]
GetRemainingDays --> CalculateDailyRate["Calculate Daily Rate for Old Plan"]
CalculateDailyRate --> CalculateUnusedValue["Calculate Unused Value"]
CalculateUnusedValue --> DetermineNewCost["Determine New Plan Pro-rated Cost"]
DetermineNewCost --> CalculateDifference["Calculate Amount Due/Credit"]
CalculateDifference --> FormatResponse["Format Response with Description"]
FormatResponse --> ReturnResult["Return Calculation Result"]
```

**Diagram sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L11-L63)
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L65-L117)

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L1-L166)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L338-L397)

## Billing Cycles and Renewals

Membership billing follows defined cycles based on the plan's duration. The system supports automatic renewals and manual renewal processes, with discount application capabilities for returning members.

```mermaid
sequenceDiagram
participant User as "User"
participant Controller as "MembershipsController"
participant Service as "MembershipProratedService"
User->>Controller : Request Renewal
Controller->>Controller : Validate Membership Status
Controller->>Service : CalculateRenewalAmount(plan, applyDiscount)
Service->>Service : Apply Discount if Eligible
Service-->>Controller : Return Renewal Amount
Controller->>Controller : Extend End Date by DurationDays
Controller->>Controller : Update TotalSpent
Controller-->>User : Confirm Renewal Success
```

**Diagram sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L119-L132)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L514-L558)

**Section sources**
- [MembershipProratedService.cs](file://backend/CMS.Application/Services/MembershipProratedService.cs#L119-L132)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L514-L558)

## Freeze Request Handling

Members can temporarily freeze their memberships for a specified period. The system tracks freeze requests through a formal approval process and extends the membership end date accordingly.

```mermaid
sequenceDiagram
participant User as "User"
participant Controller as "MembershipsController"
participant Membership as "Membership"
User->>Controller : Request Freeze (days, reason)
Controller->>Controller : Validate Active Status
Controller->>Controller : Check Remaining Freeze Days
Controller->>Membership : Update Status to Frozen
Membership->>Membership : Set FreezeStartDate/EndDate
Membership->>Membership : Increment TotalFreezeDaysUsed
Membership->>Membership : Extend EndDate by FreezeDays
Membership-->>Controller : Updated Membership
Controller-->>User : Confirm Freeze Success
```

**Diagram sources**
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L18-L20)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L238-L289)

**Section sources**
- [Membership.cs](file://backend/CMS.Core/Entities/Membership.cs#L18-L20)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L238-L289)

## Membership Upgrade and Downgrade

The system supports seamless transitions between membership plans. Upgrade and downgrade operations create audit records and adjust membership terms while calculating appropriate financial adjustments.

```mermaid
classDiagram
class MembershipUpgrade {
+Guid OldPlanId
+Guid NewPlanId
+UpgradeType Type
+decimal OldPlanPrice
+decimal NewPlanPrice
+int DaysRemaining
+decimal AmountDue
+decimal CreditAmount
+bool IsPaid
+Guid? PaymentId
}
Membership --> MembershipUpgrade : "has upgrades"
MembershipUpgrade --> Payment : "references payment"
```

**Diagram sources**
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs#L11-L21)
- [MembershipUpgradeConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipUpgradeConfiguration.cs#L46-L54)

**Section sources**
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs#L8-L30)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L338-L397)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L408-L466)

## Audit Trails and Concurrency

All entities inherit from BaseEntity, which provides standardized audit fields for tracking creation, modification, and deletion. These shadow properties support concurrency control and historical analysis.

```mermaid
classDiagram
class BaseEntity {
+Guid Id
+DateTime CreatedAt
+DateTime UpdatedAt
+Guid? CreatedBy
+Guid? UpdatedBy
+DateTime? DeletedAt
+bool IsDeleted
}
class Membership {
+Guid UserId
+Guid MembershipPlanId
+DateTime StartDate
+DateTime EndDate
+MembershipStatus Status
}
class MembershipFreezeRequest {
+Guid MembershipId
+DateTime RequestedStartDate
+DateTime RequestedEndDate
+FreezeRequestStatus Status
}
BaseEntity <|-- Membership
BaseEntity <|-- MembershipFreezeRequest
BaseEntity <|-- MembershipUpgrade
```

**Diagram sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L3-L12)
- [MembershipConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipConfiguration.cs#L34-L39)

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs#L3-L12)
- [MembershipConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipConfiguration.cs#L34-L39)

## Indexing and Query Patterns

Strategic indexing optimizes common query patterns for membership analytics, renewal forecasting, and batch processing operations. Composite indexes support multi-condition searches.

```mermaid
erDiagram
MEMBERSHIP ||--o{ MEMBERSHIP_UPGRADE : "has"
MEMBERSHIP ||--o{ MEMBERSHIP_FREEZE_REQUEST : "has"
MEMBERSHIP {
guid Id PK
guid UserId FK
guid MembershipPlanId FK
datetime StartDate
datetime EndDate
string Status
bool AutoRenew
bool IsDeleted
}
MEMBERSHIP_UPGRADE {
guid Id PK
guid MembershipId FK
datetime EffectiveDate
bool IsPaid
bool IsDeleted
}
MEMBERSHIP_FREEZE_REQUEST {
guid Id PK
guid MembershipId FK
datetime RequestedStartDate
string Status
bool IsDeleted
}
```

**Diagram sources**
- [MembershipConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipConfiguration.cs#L67-L75)
- [MembershipUpgradeConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipUpgradeConfiguration.cs#L61-L67)
- [MembershipFreezeRequestConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipFreezeRequestConfiguration.cs#L48-L53)

**Section sources**
- [MembershipConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipConfiguration.cs#L67-L75)
- [MembershipUpgradeConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipUpgradeConfiguration.cs#L61-L67)
- [MembershipFreezeRequestConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipFreezeRequestConfiguration.cs#L48-L53)

## Integration with Payment Processing

Membership operations integrate with the payment system through references to payment transactions. Upgrade/downgrade operations link to specific payments, enabling reconciliation and financial reporting.

```mermaid
sequenceDiagram
participant Membership as "Membership System"
participant Payment as "Payment System"
participant Database as "Database"
Membership->>Payment : Initiate Payment for Upgrade
Payment->>Payment : Process Payment
Payment-->>Membership : Return Payment Confirmation
Membership->>Database : Record Upgrade with PaymentId
Database-->>Membership : Confirm Record Creation
Membership-->>User : Confirm Upgrade Complete
```

**Diagram sources**
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs#L23)
- [MembershipUpgradeConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipUpgradeConfiguration.cs#L56-L59)

**Section sources**
- [MembershipUpgrade.cs](file://backend/CMS.Core/Entities/MembershipUpgrade.cs#L23)
- [MembershipUpgradeConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/MembershipUpgradeConfiguration.cs#L56-L59)
- [MembershipsController.cs](file://backend/CMS.API/Controllers/MembershipsController.cs#L379-L384)