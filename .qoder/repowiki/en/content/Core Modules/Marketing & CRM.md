# Marketing & CRM

<cite>
**Referenced Files in This Document**   
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs)
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs)
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs)
- [CommunicationController.cs](file://backend/CMS.API/Controllers/CommunicationController.cs)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs)
- [CommunicationDtos.cs](file://backend/CMS.Application/DTOs/CommunicationDtos.cs)
- [RFMMatrix.tsx](file://frontend/src/pages/CRM/RFMMatrix.tsx)
- [CLVReport.tsx](file://frontend/src/pages/CRM/CLVReport.tsx)
- [MarketingAutomation.tsx](file://frontend/src/pages/Marketing/MarketingAutomation.tsx)
- [CommunicationCenter.tsx](file://frontend/src/pages/CRM/CommunicationCenter.tsx)
- [crmService.ts](file://frontend/src/services/crmService.ts)
- [marketingService.ts](file://frontend/src/services/marketingService.ts)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Domain Model](#domain-model)
3. [Customer Segmentation](#customer-segmentation)
4. [Marketing Automation](#marketing-automation)
5. [Campaign Management](#campaign-management)
6. [Communication Tracking](#communication-tracking)
7. [Analytics Models](#analytics-models)
8. [API Endpoints](#api-endpoints)
9. [Frontend Components](#frontend-components)
10. [Module Integrations](#module-integrations)
11. [Automated Workflows](#automated-workflows)
12. [Data Privacy and Compliance](#data-privacy-and-compliance)

## Introduction
The Marketing & CRM module provides a comprehensive system for customer relationship management and marketing automation within the CMS platform. This module enables businesses to segment customers, execute targeted campaigns, track communications, and analyze customer value through advanced analytics models. The system integrates with Membership, Booking, and Analytics modules to deliver personalized marketing experiences and support churn prediction initiatives.

## Domain Model
The core domain model consists of four primary entities: Customer, Segment, Campaign, and Communication, supported by analytics models for RFM and CLV analysis.

```mermaid
classDiagram
class Customer {
+Guid Id
+string Name
+string Email
+string Phone
+DateTime DateOfBirth
+DateTime CreatedAt
+DateTime UpdatedAt
+bool EmailOptOut
+bool SmsOptOut
+bool PushOptOut
}
class Segment {
+Guid Id
+string Name
+string Description
+string Type
+int CustomerCount
+DateTime LastCalculated
+DateTime CreatedAt
}
class Campaign {
+Guid Id
+string Name
+string Description
+string Status
+DateTime ScheduledAt
+DateTime SentAt
+string Channel
+string TemplateName
+Dictionary~string, string~ TemplateData
}
class Communication {
+Guid Id
+string Channel
+string Recipient
+Guid UserId
+string Subject
+string Message
+string Status
+DateTime SentAt
+DateTime DeliveredAt
+DateTime OpenedAt
+DateTime ClickedAt
+DateTime CreatedAt
}
class RFMAnalysis {
+DateTime LastCalculated
+int TotalCustomers
+RfmSegmentData[] Segments
}
class CLVAnalysis {
+decimal AverageClv
+decimal MedianClv
+ClvSegment[] ClvSegments
+ClvTrendPoint[] ClvTrend
}
Customer --> Segment : "belongs to"
Customer --> Communication : "receives"
Campaign --> Communication : "generates"
RFMAnalysis --> Segment : "defines"
CLVAnalysis --> Customer : "measures"
```

**Diagram sources**
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs#L232-L547)
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs#L65-L165)
- [CommunicationDtos.cs](file://backend/CMS.Application/DTOs/CommunicationDtos.cs#L43-L115)

**Section sources**
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs#L232-L547)
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs#L65-L165)

## Customer Segmentation
The system implements RFM (Recency, Frequency, Monetary) segmentation to categorize customers into meaningful groups based on their behavior patterns. The segmentation model divides customers into nine distinct segments using a 5-point scoring system across three dimensions.

```mermaid
flowchart TD
Start([Customer Data]) --> Recency{"Recency Score\n(1-5)"}
Start --> Frequency{"Frequency Score\n(1-5)"}
Start --> Monetary{"Monetary Score\n(1-5)"}
Recency --> |R=5| Recent["Recency: High\n(Last 30 days)"]
Recency --> |R=3-4| MediumRecent["Recency: Medium\n(30-90 days)"]
Recency --> |R=1-2| LowRecent["Recency: Low\n(>90 days)"]
Frequency --> |F=5| Frequent["Frequency: High\n(≥10 times)"]
Frequency --> |F=3-4| MediumFreq["Frequency: Medium\n(5-9 times)"]
Frequency --> |F=1-2| LowFreq["Frequency: Low\n(1-4 times)"]
Monetary --> |M=5| HighValue["Monetary: High\n(≥10M VND)"]
Monetary --> |M=3-4| MediumValue["Monetary: Medium\n(3-10M VND)"]
Monetary --> |M=1-2| LowValue["Monetary: Low\n(<3M VND)"]
Recent --> Champions["Champions\nR=5, F=5, M=5"]
Recent --> Loyal["Loyal Customers\nR=5, F=4, M=4"]
Recent --> Potential["Potential Loyalists\nR=5, F=3, M=4"]
Recent --> New["New Customers\nR=5, F=1, M=2"]
MediumRecent --> Attention["Need Attention\nR=3, F=3, M=3"]
MediumRecent --> Promising["Promising\nR=4, F=2, M=3"]
LowRecent --> Risk["At Risk\nR=2, F=3, M=4"]
LowRecent --> Hibernating["Hibernating\nR=1, F=3, M=3"]
LowRecent --> Lost["Lost\nR=1, F=1, M=1"]
Champions --> Action["VIP Benefits, Early Access"]
Loyal --> Action["Upsell, Cross-sell"]
Potential --> Action["Increase Purchase Frequency"]
New --> Action["Onboarding Program"]
Attention --> Action["Re-engagement Campaign"]
Promising --> Action["Upsell Opportunities"]
Risk --> Action["Win-back Campaign"]
Hibernating --> Action["Last Chance Offers"]
Lost --> Action["One-time Win-back Attempt"]
```

**Diagram sources**
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs#L407-L547)
- [RFMMatrix.tsx](file://frontend/src/pages/CRM/RFMMatrix.tsx#L59-L107)

**Section sources**
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs#L232-L547)
- [RFMMatrix.tsx](file://frontend/src/pages/CRM/RFMMatrix.tsx#L592-L661)

## Marketing Automation
The marketing automation system enables the creation and management of workflow-based campaigns that trigger actions based on customer events and conditions. Workflows consist of triggers, conditions, and a sequence of actions that execute with specified delays.

```mermaid
classDiagram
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
class CreateWorkflowDto {
+string Name
+string Description
+TriggerEvent TriggerEvent
+string TriggerConditions
+CreateWorkflowActionDto[] Actions
}
class CreateWorkflowActionDto {
+string ActionType
+int Sequence
+int DelayMinutes
+string Configuration
}
WorkflowDto --> WorkflowActionDto : "contains"
CreateWorkflowDto --> CreateWorkflowActionDto : "contains"
MarketingAutomationController --> WorkflowDto : "manages"
MarketingAutomationController --> CreateWorkflowDto : "creates"
```

**Diagram sources**
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs#L1-L43)
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L176-L205)

**Section sources**
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs#L1-L376)
- [MarketingAutomation.tsx](file://frontend/src/pages/Marketing/MarketingAutomation.tsx#L1-L56)

## Campaign Management
The campaign management system supports the creation, scheduling, and execution of marketing campaigns across multiple channels including email, SMS, and push notifications. Campaigns can be targeted to specific customer segments or individual customers.

```mermaid
sequenceDiagram
participant User as "Marketing User"
participant Frontend as "Frontend UI"
participant API as "Marketing API"
participant Service as "Marketing Service"
participant Channel as "Communication Channel"
User->>Frontend : Create Campaign
Frontend->>API : POST /api/campaigns
API->>Service : Validate and Process
Service->>Service : Apply Targeting Rules
Service->>Service : Render Templates
Service->>Channel : Send Messages
Channel-->>Service : Delivery Status
Service->>API : Update Campaign Status
API-->>Frontend : Return Campaign Details
Frontend-->>User : Display Confirmation
```

**Diagram sources**
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs#L45-L76)
- [CommunicationDtos.cs](file://backend/CMS.Application/DTOs/CommunicationDtos.cs#L43-L76)

**Section sources**
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs#L45-L76)
- [CommunicationDtos.cs](file://backend/CMS.Application/DTOs/CommunicationDtos.cs#L43-L76)

## Communication Tracking
The communication tracking system records all customer interactions across channels, providing detailed delivery, open, and click metrics. This enables comprehensive analysis of campaign effectiveness and customer engagement patterns.

```mermaid
classDiagram
class CommunicationHistoryDto {
+Guid Id
+string Channel
+string Recipient
+Guid? UserId
+string Subject
+string Message
+string Status
+string? ErrorMessage
+DateTime? SentAt
+DateTime? DeliveredAt
+DateTime? OpenedAt
+DateTime? ClickedAt
+DateTime CreatedAt
}
class CommunicationQueryDto {
+string? Channel
+string? Status
+Guid? UserId
+DateTime? DateFrom
+DateTime? DateTo
+int Page
+int PageSize
}
class CommunicationResultDto {
+bool Success
+string Message
+Guid? CommunicationId
+string Status
+DateTime? SentAt
+string? ErrorMessage
}
class BulkCommunicationResultDto {
+int TotalRecipients
+int SuccessCount
+int FailureCount
+CommunicationResultDto[] Results
+DateTime ProcessedAt
}
CommunicationHistoryDto --> CommunicationResultDto : "maps to"
CommunicationQueryDto --> CommunicationHistoryDto : "filters"
BulkCommunicationResultDto --> CommunicationResultDto : "contains"
CommunicationController --> CommunicationHistoryDto : "manages"
CommunicationController --> CommunicationQueryDto : "queries"
```

**Diagram sources**
- [CommunicationController.cs](file://backend/CMS.API/Controllers/CommunicationController.cs#L132-L158)
- [CommunicationDtos.cs](file://backend/CMS.Application/DTOs/CommunicationDtos.cs#L43-L115)

**Section sources**
- [CommunicationController.cs](file://backend/CMS.API/Controllers/CommunicationController.cs#L132-L158)
- [CommunicationCenter.tsx](file://frontend/src/pages/CRM/CommunicationCenter.tsx#L67-L146)

## Analytics Models
The system implements two primary customer analytics models: RFM (Recency, Frequency, Monetary) analysis and CLV (Customer Lifetime Value) analysis. These models provide insights into customer behavior and value, enabling data-driven marketing decisions.

```mermaid
graph TD
subgraph "RFM Analysis"
R[Recency] --> |Last Purchase| RScore["R Score (1-5)"]
F[Frequency] --> |Purchase Count| FScore["F Score (1-5)"]
M[Monetary] --> |Total Spending| MScore["M Score (1-5)"]
RScore --> RFMMatrix["RFM Matrix"]
FScore --> RFMMatrix
MScore --> RFMMatrix
RFMMatrix --> Segments["Customer Segments"]
end
subgraph "CLV Analysis"
Historical[Historical Data] --> CLVCalc["CLV Calculation"]
CLVCalc --> CLVSegments["CLV Segments"]
CLVSegments --> |0-500K| Segment1["21.2% Customers"]
CLVSegments --> |500K-2M| Segment2["40.1% Customers"]
CLVSegments --> |2M-5M| Segment3["25.5% Customers"]
CLVSegments --> |5M+| Segment4["13.2% Customers"]
CLVCalc --> CLVTrend["CLV Trend Analysis"]
end
Segments --> |Integration| Personalization["Personalized Marketing"]
CLVSegments --> |Integration| ChurnPrediction["Churn Prediction"]
```

**Diagram sources**
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs#L65-L165)
- [CLVReport.tsx](file://frontend/src/pages/CRM/CLVReport.tsx#L272-L301)

**Section sources**
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs#L65-L165)
- [CLVReport.tsx](file://frontend/src/pages/CRM/CLVReport.tsx#L272-L539)

## API Endpoints
The Marketing & CRM module exposes a comprehensive set of API endpoints for customer segmentation, campaign execution, and interaction logging. These endpoints follow REST principles and return standardized ApiResponse objects.

```mermaid
graph TB
subgraph "Segments API"
A[/api/segments/rfm-matrix] --> GET
B[/api/segments/calculate] --> POST
C[/api/segments] --> GET
D[/api/segments/{id}] --> GET
end
subgraph "Marketing Automation API"
E[/api/automation/workflows] --> GET
F[/api/automation/workflows] --> POST
G[/api/automation/workflows/{id}/activate] --> POST
H[/api/automation/workflows/{id}/deactivate] --> POST
end
subgraph "Communication API"
I[/api/communication/history] --> GET
J[/api/communication/send] --> POST
K[/api/communication/bulk] --> POST
L[/api/communication/stats] --> GET
end
subgraph "CRM Analytics API"
M[/api/analytics/rfm] --> GET
N[/api/analytics/clv] --> GET
O[/api/analytics/churn] --> GET
P[/api/analytics/engagement] --> GET
end
style A fill:#4CAF50,stroke:#388E3C
style B fill:#4CAF50,stroke:#388E3C
style C fill:#4CAF50,stroke:#388E3C
style D fill:#4CAF50,stroke:#388E3C
style E fill:#2196F3,stroke:#1976D2
style F fill:#2196F3,stroke:#1976D2
style G fill:#2196F3,stroke:#1976D2
style H fill:#2196F3,stroke:#1976D2
style I fill:#FF9800,stroke:#F57C00
style J fill:#FF9800,stroke:#F57C00
style K fill:#FF9800,stroke:#F57C00
style L fill:#FF9800,stroke:#F57C00
style M fill:#9C27B0,stroke:#7B1FA2
style N fill:#9C27B0,stroke:#7B1FA2
style O fill:#9C27B0,stroke:#7B1FA2
style P fill:#9C27B0,stroke:#7B1FA2
```

**Diagram sources**
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs#L232-L273)
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs#L1-L43)
- [CommunicationController.cs](file://backend/CMS.API/Controllers/CommunicationController.cs#L132-L158)
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs#L65-L98)

**Section sources**
- [SegmentsController.cs](file://backend/CMS.API/Controllers/SegmentsController.cs#L232-L273)
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs#L1-L43)

## Frontend Components
The frontend implementation provides a comprehensive set of components for managing customer relationships and marketing activities. These components are organized into logical groupings for customer profiles, segment building, and communication management.

```mermaid
graph TD
subgraph "CRM Components"
A[CustomerProfile] --> B[Customer Details]
A --> C[Interaction History]
A --> D[Membership Info]
A --> E[Booking History]
F[SegmentBuilder] --> G[RFM Matrix]
F --> H[Custom Rules]
F --> I[Segment Preview]
F --> J[Save Segment]
K[CommunicationCenter] --> L[Message Inbox]
K --> M[Compose Message]
K --> N[Template Library]
K --> O[Analytics Dashboard]
end
subgraph "Marketing Components"
P[MarketingDashboard] --> Q[Campaign Performance]
P --> R[Customer Segments]
P --> S[Communication Metrics]
P --> T[Automation Status]
U[MarketingAutomation] --> V[Workflow List]
U --> W[Create Workflow]
U --> X[Edit Workflow]
U --> Y[Workflow Analytics]
Z[CampaignList] --> AA[Active Campaigns]
Z --> AB[Scheduled Campaigns]
Z --> AC[Draft Campaigns]
Z --> AD[Completed Campaigns]
end
style A fill:#FFC107,stroke:#FFA000
style F fill:#FFC107,stroke:#FFA000
style K fill:#FFC107,stroke:#FFA000
style P fill:#03A9F4,stroke:#0288D1
style U fill:#03A9F4,stroke:#0288D1
style Z fill:#03A9F4,stroke:#0288D1
```

**Diagram sources**
- [CustomerProfile.tsx](file://frontend/src/pages/CRM/CustomerProfile.tsx)
- [SegmentBuilder.tsx](file://frontend/src/pages/CRM/SegmentBuilder.tsx)
- [CommunicationCenter.tsx](file://frontend/src/pages/CRM/CommunicationCenter.tsx)
- [MarketingDashboard.tsx](file://frontend/src/pages/Marketing/MarketingDashboard.tsx)
- [MarketingAutomation.tsx](file://frontend/src/pages/Marketing/MarketingAutomation.tsx)
- [CampaignList.tsx](file://frontend/src/pages/Marketing/CampaignList.tsx)

**Section sources**
- [RFMMatrix.tsx](file://frontend/src/pages/CRM/RFMMatrix.tsx#L216-L244)
- [SegmentsDashboard.tsx](file://frontend/src/pages/CRM/SegmentsDashboard.tsx#L103-L150)
- [MarketingAutomation.tsx](file://frontend/src/pages/Marketing/MarketingAutomation.tsx#L1-L17)

## Module Integrations
The Marketing & CRM module integrates with several other modules to enable personalized marketing and churn prediction. These integrations provide access to membership data, booking history, and advanced analytics.

```mermaid
graph LR
MarketingCRM[Marketing & CRM] --> Membership[Membership Module]
MarketingCRM --> Booking[Booking Module]
MarketingCRM --> Analytics[Analytics Module]
MarketingCRM --> Inventory[Inventory Module]
MarketingCRM --> Payments[Payments Module]
Membership --> |Membership Tier| MarketingCRM
Membership --> |Freeze Requests| MarketingCRM
Membership --> |Upgrade History| MarketingCRM
Booking --> |Booking Frequency| MarketingCRM
Booking --> |Court Preferences| MarketingCRM
Booking --> |Peak/Off-Peak Usage| MarketingCRM
Analytics --> |Predictive Models| MarketingCRM
Analytics --> |Churn Risk Score| MarketingCRM
Analytics --> |Customer Clusters| MarketingCRM
Inventory --> |Rental History| MarketingCRM
Inventory --> |Equipment Preferences| MarketingCRM
Payments --> |Payment History| MarketingCRM
Payments --> |Debt Status| MarketingCRM
Payments --> |Refund History| MarketingCRM
style MarketingCRM fill:#4CAF50,stroke:#388E3C
style Membership fill:#2196F3,stroke:#1976D2
style Booking fill:#FF9800,stroke:#F57C00
style Analytics fill:#9C27B0,stroke:#7B1FA2
style Inventory fill:#FF5722,stroke:#D84315
style Payments fill:#795548,stroke:#5D4037
```

**Diagram sources**
- [crmService.ts](file://frontend/src/services/crmService.ts)
- [marketingService.ts](file://frontend/src/services/marketingService.ts)
- [membershipService.ts](file://frontend/src/services/membershipService.ts)
- [bookingService.ts](file://frontend/src/services/bookingService.ts)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts)

**Section sources**
- [crmService.ts](file://frontend/src/services/crmService.ts)
- [marketingService.ts](file://frontend/src/services/marketingService.ts)

## Automated Workflows
The system supports several predefined automated workflows that trigger marketing actions based on customer events. These workflows can be customized or extended to meet specific business needs.

```mermaid
flowchart TD
subgraph "Welcome Series"
A[New User Registration] --> B[Send Welcome Email]
B --> C[Delay 24 Hours]
C --> D[Send Getting Started Email]
D --> E[Delay 48 Hours]
E --> F[Send Voucher Code]
end
subgraph "Abandoned Booking"
G[Booking Abandoned] --> H[Delay 1 Hour]
H --> I[Send Reminder Email]
I --> J[Delay 2 Hours]
J --> K[Send SMS Reminder]
K --> L[Delay 24 Hours]
L --> M[Send Discount Offer]
end
subgraph "Birthday Campaign"
N[Birthday (3 Days Before)] --> O[Send Birthday Email]
O --> P[Add Loyalty Points]
P --> Q[Send Voucher Code]
end
subgraph "Re-engagement"
R[No Activity for 30 Days] --> S[Send Special Offer]
S --> T[Delay 7 Days]
T --> U[Send Feedback Request]
end
style A fill:#4CAF50,stroke:#388E3C
style G fill:#FF9800,stroke:#F57C00
style N fill:#9C27B0,stroke:#7B1FA2
style R fill:#2196F3,stroke:#1976D2
```

**Diagram sources**
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs#L258-L376)
- [MarketingAutomation.tsx](file://frontend/src/pages/Marketing/MarketingAutomation.tsx#L1-L17)

**Section sources**
- [MarketingAutomationController.cs](file://backend/CMS.API/Controllers/MarketingAutomationController.cs#L258-L376)
- [MarketingAutomation.tsx](file://frontend/src/pages/Marketing/MarketingAutomation.tsx#L1-L17)

## Data Privacy and Compliance
The system implements comprehensive data privacy controls to ensure compliance with regulations and respect customer preferences. These controls include opt-out management, consent tracking, and audit logging.

```mermaid
flowchart TD
A[Customer Opt-Out Request] --> B{Channel}
B --> |Email| C[Update EmailOptOut Flag]
B --> |SMS| D[Update SmsOptOut Flag]
B --> |Push| E[Update PushOptOut Flag]
F[Communication Attempt] --> G{Opt-Out Check}
G --> |Opted Out| H[Block Message]
G --> |Not Opted Out| I[Send Message]
J[Consent Management] --> K[Record Consent Type]
J --> L[Record Consent Date]
J --> M[Record Consent Method]
J --> N[Store Consent Evidence]
O[Audit Logging] --> P[Log Opt-Out Changes]
O --> Q[Log Communication Attempts]
O --> R[Log Consent Updates]
O --> S[Log Data Access]
T[Data Export Request] --> U[Anonymize Data]
T --> V[Export Data]
T --> W[Notify Customer]
X[Data Deletion Request] --> Y[Anonymize Data]
X --> Z[Mark for Deletion]
X --> AA[Schedule Purge]
style C fill:#F44336,stroke:#D32F2F
style D fill:#F44336,stroke:#D32F2F
style E fill:#F44336,stroke:#D32F2F
style H fill:#F44336,stroke:#D32F2F
style K fill:#4CAF50,stroke:#388E3C
style L fill:#4CAF50,stroke:#388E3C
style M fill:#4CAF50,stroke:#388E3C
style N fill:#4CAF50,stroke:#388E3C
```

**Diagram sources**
- [Customer.cs](file://backend/CMS.Core/Entities/User.cs)
- [CommunicationController.cs](file://backend/CMS.API/Controllers/CommunicationController.cs#L132-L158)
- [crmService.ts](file://frontend/src/services/crmService.ts)

**Section sources**
- [Customer.cs](file://backend/CMS.Core/Entities/User.cs)
- [CommunicationController.cs](file://backend/CMS.API/Controllers/CommunicationController.cs#L132-L158)