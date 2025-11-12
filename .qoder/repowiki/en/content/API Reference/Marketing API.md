# Marketing API

<cite>
**Referenced Files in This Document**   
- [CampaignsController.cs](file://backend/CMS.API/Controllers/CampaignsController.cs)
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs)
- [LoyaltyController.cs](file://backend/CMS.API/Controllers/LoyaltyController.cs)
- [VouchersController.cs](file://backend/CMS.API/Controllers/VouchersController.cs)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs)
- [marketingService.ts](file://frontend/src/services/marketingService.ts)
- [MarketingDashboard.tsx](file://frontend/src/pages/Marketing/MarketingDashboard.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Campaign Management](#campaign-management)
3. [Customer Segmentation](#customer-segmentation)
4. [Loyalty Programs](#loyalty-programs)
5. [Voucher Distribution](#voucher-distribution)
6. [Communication Channel Integration](#communication-channel-integration)
7. [AB Testing and Marketing Automation](#ab-testing-and-marketing-automation)
8. [Frontend Component Integration](#frontend-component-integration)
9. [Rate Limiting and Privacy Considerations](#rate-limiting-and-privacy-considerations)

## Introduction
The Marketing API provides a comprehensive suite of endpoints for managing marketing operations within the CMS platform. It supports campaign lifecycle management, customer segmentation using RFM analysis, loyalty program administration, and voucher distribution. The API enables integration with communication channels such as email, SMS, and push notifications, and supports advanced marketing workflows including A/B testing and automated marketing sequences. This documentation details the available endpoints, their usage, and integration with frontend components.

## Campaign Management

The Campaign Management endpoints allow for full lifecycle control of marketing campaigns, from creation and scheduling to performance tracking. Campaigns can be created with specific budgets, target audiences, channels, and associated vouchers.

```mermaid
sequenceDiagram
participant Client
participant CampaignsController
participant Database
Client->>CampaignsController : POST /api/campaigns
CampaignsController->>Database : Store campaign (status : draft)
Database-->>CampaignsController : Confirmation
CampaignsController-->>Client : 201 Created
Client->>CampaignsController : POST /api/campaigns/{id}/launch
CampaignsController->>Database : Update status to active
Database-->>CampaignsController : Updated record
CampaignsController-->>Client : 200 OK
Client->>CampaignsController : GET /api/campaigns/{id}/statistics
CampaignsController->>Database : Retrieve performance metrics
Database-->>CampaignsController : Statistics data
CampaignsController-->>Client : 200 OK with metrics
```

**Diagram sources**
- [CampaignsController.cs](file://backend/CMS.API/Controllers/CampaignsController.cs#L154-L191)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L69-L81)

**Section sources**
- [CampaignsController.cs](file://backend/CMS.API/Controllers/CampaignsController.cs#L18-L392)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L5-L103)

## Customer Segmentation

Customer segmentation is implemented through both RFM-based analysis and custom rule-based segments. The API provides endpoints to manage segments, calculate membership, and retrieve customer lists within segments. RFM segmentation categorizes customers into nine segments based on Recency, Frequency, and Monetary value.

```mermaid
classDiagram
class SegmentDto {
+Guid Id
+string Name
+string Description
+string Type
+int CustomerCount
+decimal AverageLifetimeValue
+string Color
+bool IsActive
+DateTime CreatedAt
}
class RfmMatrixDto {
+DateTime LastCalculated
+int TotalCustomers
+RfmSegmentData[] Segments
}
class RfmSegmentData {
+string Name
+string Code
+string Description
+int CustomerCount
+decimal Percentage
+decimal AverageClv
+string Color
+string Priority
+string ActionRecommendation
}
class SegmentRuleDto {
+string Field
+string Operator
+string Value
+string DataType
}
class CustomSegmentDto {
+Guid Id
+string Name
+string Description
+SegmentRuleDto[] Rules
+string LogicOperator
+int CustomerCount
+bool IsActive
+DateTime CreatedAt
+DateTime UpdatedAt
}
SegmentDto <|-- RfmSegmentData
SegmentDto <|-- CustomSegmentDto
CustomSegmentDto --> SegmentRuleDto
RfmMatrixDto --> RfmSegmentData
```

**Diagram sources**
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs#L218-L235)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L326-L546)

**Section sources**
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs#L18-L577)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L326-L546)

## Loyalty Programs

The loyalty program API manages point accrual, redemption, and tier progression. Customers earn points based on spending, which can be redeemed for rewards. The system supports tiered membership with escalating benefits, and provides administrative endpoints for adjusting points and configuring tier rules.

```mermaid
flowchart TD
A[Customer Activity] --> B{Earn Points?}
B --> |Yes| C[Calculate Points Based on Spend]
B --> |No| D[No Points Earned]
C --> E[Apply Tier Multiplier]
E --> F[Add to Balance]
F --> G[Check Tier Threshold]
G --> |Threshold Met| H[Upgrade Tier]
G --> |Below Threshold| I[Maintain Current Tier]
H --> J[Apply New Benefits]
I --> K[Continue Accumulating]
L[Redemption Request] --> M{Sufficient Points?}
M --> |Yes| N[Deduct Points]
M --> |No| O[Deny Request]
N --> P[Issue Reward]
```

**Diagram sources**
- [LoyaltyController.cs](file://backend/CMS.API/Controllers/LoyaltyController.cs#L61-L159)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L348-L439)

**Section sources**
- [LoyaltyController.cs](file://backend/CMS.API/Controllers/LoyaltyController.cs#L18-L443)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L348-L439)

## Voucher Distribution

The voucher system supports three types of vouchers: percentage discounts, fixed amount discounts, and free hours. Vouchers can be created with various constraints including usage limits, minimum purchase requirements, and applicability to specific court types or venues. The API includes validation endpoints to check voucher eligibility before application.

```mermaid
classDiagram
class VoucherType {
<<enumeration>>
Percentage
Fixed
FreeHours
}
class VoucherDto {
+Guid Id
+string Code
+string Name
+string Description
+VoucherType Type
+decimal DiscountValue
+decimal? MaxDiscount
+decimal? MinPurchase
+int? MaxUsage
+int UsageCount
+int? MaxUsagePerCustomer
+DateTime StartDate
+DateTime ExpiryDate
+bool IsActive
+string? ApplicableCourtTypes
+string? ApplicableVenues
+DateTime CreatedAt
+DateTime? UpdatedAt
}
class CreateVoucherDto {
+string Code
+string Name
+string Description
+VoucherType Type
+decimal DiscountValue
+decimal? MaxDiscount
+decimal? MinPurchase
+int? MaxUsage
+int? MaxUsagePerCustomer
+DateTime StartDate
+DateTime ExpiryDate
+string? ApplicableCourtTypes
+string? ApplicableVenues
}
class VoucherValidationDto {
+bool IsValid
+string Message
+VoucherDto? Voucher
+decimal DiscountAmount
+decimal FinalAmount
}
VoucherDto <|-- CreateVoucherDto
VoucherDto <|-- UpdateVoucherDto
```

**Diagram sources**
- [VouchersController.cs](file://backend/CMS.API/Controllers/VouchersController.cs#L146-L178)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L109-L155)

**Section sources**
- [VouchersController.cs](file://backend/CMS.API/Controllers/VouchersController.cs#L18-L332)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L109-L165)

## Communication Channel Integration

The Marketing API integrates with multiple communication channels including email, SMS, and push notifications. Each campaign can be configured to use one or more channels, and the system tracks delivery metrics for each channel. The API provides endpoints for sending test messages and checking SMS credit balances.

```mermaid
sequenceDiagram
participant MarketingDashboard
participant marketingService
participant API
participant CommunicationService
MarketingDashboard->>marketingService : getMarketingMetrics()
marketingService->>API : GET /api/marketing/metrics
API->>CommunicationService : Aggregate channel data
CommunicationService-->>API : Channel performance metrics
API-->>marketingService : 200 OK with metrics
marketingService-->>MarketingDashboard : Metrics data
MarketingDashboard->>marketingService : sendTestSMS()
marketingService->>API : POST /api/marketing/sms/test
API->>CommunicationService : Send test SMS
CommunicationService-->>API : Delivery confirmation
API-->>marketingService : 200 OK
marketingService-->>MarketingDashboard : Success
```

**Diagram sources**
- [marketingService.ts](file://frontend/src/services/marketingService.ts#L241-L251)
- [MarketingDashboard.tsx](file://frontend/src/pages/Marketing/MarketingDashboard.tsx#L17-L21)

**Section sources**
- [marketingService.ts](file://frontend/src/services/marketingService.ts#L172-L405)
- [MarketingDashboard.tsx](file://frontend/src/pages/Marketing/MarketingDashboard.tsx#L1-L134)

## AB Testing and Marketing Automation

The API supports A/B testing workflows and automated marketing sequences. A/B tests can be created with multiple variants, and the system tracks performance metrics to determine winners. Marketing automation workflows are triggered by customer events and execute a sequence of actions with configurable delays.

```mermaid
classDiagram
class ABTestDto {
+Guid Id
+string Name
+string Description
+string Status
+DateTime? StartDate
+DateTime? EndDate
+ABTestVariantDto[] Variants
+int TotalParticipants
+Guid? WinnerVariantId
+decimal? ConfidenceLevel
+DateTime CreatedAt
+DateTime? UpdatedAt
}
class ABTestVariantDto {
+Guid Id
+string Name
+string Content
+int TrafficPercentage
+int Participants
+int Conversions
+decimal ConversionRate
+decimal Revenue
}
class WorkflowDto {
+Guid Id
+string Name
+string Description
+bool IsActive
+TriggerEvent TriggerEvent
+string TriggerConditions
+WorkflowActionDto[] Actions
+int ExecutionCount
+int SuccessCount
+int FailureCount
+decimal SuccessRate
+DateTime? LastExecutedAt
+DateTime CreatedAt
+DateTime? UpdatedAt
}
class WorkflowActionDto {
+Guid Id
+string ActionType
+int Sequence
+int DelayMinutes
+string Configuration
}
class TriggerEvent {
<<enumeration>>
NewUser
FirstBooking
Payment
Birthday
MembershipExpiring
Inactive30Days
Inactive60Days
HighValueCustomer
LoyaltyTierUpgrade
BookingCancelled
}
ABTestDto --> ABTestVariantDto
WorkflowDto --> WorkflowActionDto
WorkflowDto --> TriggerEvent
```

**Diagram sources**
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L257-L312)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L180-L205)

**Section sources**
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L257-L312)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L180-L252)

## Frontend Component Integration

The Marketing API is integrated with several frontend components that provide user interfaces for marketing operations. These include SegmentBuilder for creating customer segments, MarketingAutomation for configuring automated workflows, and VoucherManagement for managing voucher campaigns.

```mermaid
graph TB
A[SegmentBuilder] --> B[SegmentsController]
C[MarketingAutomation] --> D[MarketingAutomationController]
E[VoucherManagement] --> F[VouchersController]
G[MarketingDashboard] --> H[CampaignsController]
G --> I[LoyaltyController]
G --> J[MarketingAnalyticsController]
B --> K[Database]
D --> K
F --> K
H --> K
I --> K
J --> K
```

**Diagram sources**
- [MarketingDashboard.tsx](file://frontend/src/pages/Marketing/MarketingDashboard.tsx#L7-L21)
- [marketingService.ts](file://frontend/src/services/marketingService.ts#L172-L394)

**Section sources**
- [MarketingDashboard.tsx](file://frontend/src/pages/Marketing/MarketingDashboard.tsx#L1-L134)
- [marketingService.ts](file://frontend/src/services/marketingService.ts#L1-L405)

## Rate Limiting and Privacy Considerations

The Marketing API implements rate limiting on communication endpoints to prevent abuse and ensure service reliability. SMS and email sending endpoints are subject to rate limits based on venue subscription tiers. Customer data usage follows strict privacy guidelines, with all personal data encrypted at rest and in transit. The system complies with data protection regulations by providing data minimization, consent management, and secure data handling practices.

**Section sources**
- [CampaignsController.cs](file://backend/CMS.API/Controllers/CampaignsController.cs#L268-L287)
- [VouchersController.cs](file://backend/CMS.API/Controllers/VouchersController.cs#L146-L178)