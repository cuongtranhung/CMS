# Analytics API

<cite>
**Referenced Files in This Document**   
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs)
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs)
- [ReportsController.cs](file://backend/CMS.API/Controllers/ReportsController.cs)
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs)
- [PagedResult.cs](file://backend/CMS.Application/DTOs/Common/PagedResult.cs)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts)
- [ExecutiveDashboard.tsx](file://frontend/src/pages/Analytics/ExecutiveDashboard.tsx)
- [RevenueCharts.tsx](file://frontend/src/pages/Analytics/RevenueCharts.tsx)
- [CustomReportBuilder.tsx](file://frontend/src/pages/Analytics/CustomReportBuilder.tsx)
- [ScheduledReports.tsx](file://frontend/src/pages/Analytics/ScheduledReports.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Endpoints](#core-endpoints)
3. [Business Intelligence](#business-intelligence)
4. [Customer Analytics](#customer-analytics)
5. [Marketing Performance](#marketing-performance)
6. [Report Generation](#report-generation)
7. [Data Handling Patterns](#data-handling-patterns)
8. [Frontend Integration](#frontend-integration)
9. [Performance Considerations](#performance-considerations)

## Introduction

The Analytics API provides comprehensive business intelligence capabilities for sports venue management. It delivers real-time dashboard data, historical trend analysis, and predictive analytics through a RESTful interface. The API supports business intelligence, customer analytics, marketing performance tracking, and advanced report generation with export and scheduling capabilities.

The system is designed to handle large datasets efficiently using the PagedResult pattern and provides specialized endpoints for cohort analysis, churn prediction, and Customer Lifetime Value (CLV) calculation. The API integrates seamlessly with frontend components including ExecutiveDashboard, RevenueCharts, and CustomReportBuilder.

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L1-L826)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L1-L341)

## Core Endpoints

The Analytics API exposes a comprehensive set of endpoints for retrieving business intelligence data:

```mermaid
flowchart TD
A[Analytics API Endpoints] --> B[Executive Dashboard]
A --> C[Revenue Analytics]
A --> D[Court Utilization]
A --> E[Financial Reports]
A --> F[Operational Metrics]
A --> G[Staff Performance]
A --> H[Predictive Analytics]
A --> I[Custom Reports]
A --> J[Scheduled Reports]
A --> K[Export Interface]
B --> B1[/analytics/executive]
C --> C1[/analytics/revenue]
C --> C2[/analytics/revenue/trends]
D --> D1[/analytics/utilization]
D --> D2[/analytics/utilization/heatmap]
E --> E1[/analytics/profit-loss]
E --> E2[/analytics/cash-flow]
E --> E3[/analytics/aging]
F --> F1[/analytics/operational]
F --> F2[/analytics/booking-metrics]
G --> G1[/analytics/staff/performance]
H --> H1[/analytics/predictive]
I --> I1[/analytics/custom-reports]
J --> J1[/analytics/scheduled-reports]
K --> K1[/analytics/export]
```

**Diagram sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L1-L826)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L1-L341)

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L1-L826)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L1-L341)

## Business Intelligence

The Analytics API provides comprehensive business intelligence capabilities through multiple endpoints that deliver key performance indicators and operational metrics.

### Executive Dashboard

The executive dashboard endpoint provides a high-level overview of business performance with six key KPIs, trend data, and system alerts.

```mermaid
classDiagram
class ExecutiveDashboardDto {
+List<KpiCardDto> Kpis
+List<TrendDataDto> Trends
+List<AlertDto> Alerts
+DateTime GeneratedAt
}
class KpiCardDto {
+string Name
+string NameVi
+decimal Value
+string Unit
+decimal ChangePercent
+string Trend
+string Icon
+string Color
}
class TrendDataDto {
+string Label
+List<DataPointDto> DataPoints
}
class DataPointDto {
+DateTime Date
+decimal Value
}
class AlertDto {
+string Type
+string Title
+string Message
+DateTime CreatedAt
}
ExecutiveDashboardDto --> KpiCardDto : contains
ExecutiveDashboardDto --> TrendDataDto : contains
ExecutiveDashboardDto --> AlertDto : contains
TrendDataDto --> DataPointDto : contains
```

**Diagram sources**
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L5-L44)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L18-L139)

### Revenue Analytics

Revenue analytics endpoints provide detailed breakdowns of revenue by source, payment method, and time slot, along with chart data for visualization.

```mermaid
classDiagram
class RevenueReportDto {
+decimal TotalRevenue
+decimal ChangePercent
+List<RevenueBySourceDto> BySource
+List<RevenueByMethodDto> ByMethod
+List<RevenueByTimeSlotDto> ByTimeSlot
+DateTime FromDate
+DateTime ToDate
}
class RevenueBySourceDto {
+string Source
+string SourceVi
+decimal Amount
+decimal Percentage
}
class RevenueByMethodDto {
+string Method
+string MethodVi
+decimal Amount
+decimal Percentage
}
class RevenueByTimeSlotDto {
+string TimeSlot
+decimal Amount
+int BookingCount
}
class RevenueChartDto {
+string ChartType
+List<ChartSeriesDto> Series
+List<string> Labels
+ChartOptionsDto Options
}
class ChartSeriesDto {
+string Name
+List<decimal> Data
+string Color
}
class ChartOptionsDto {
+string Title
+string XAxisLabel
+string YAxisLabel
+bool ShowLegend
}
RevenueReportDto --> RevenueBySourceDto : contains
RevenueReportDto --> RevenueByMethodDto : contains
RevenueReportDto --> RevenueByTimeSlotDto : contains
RevenueChartDto --> ChartSeriesDto : contains
RevenueChartDto --> ChartOptionsDto : contains
```

**Diagram sources**
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L46-L88)
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L82-L103)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L144-L242)

### Court Utilization

The court utilization endpoints provide data on facility usage patterns, including overall utilization rates and detailed heatmap data.

```mermaid
classDiagram
class UtilizationDashboardDto {
+decimal OverallUtilization
+decimal PeakUtilization
+decimal OffPeakUtilization
+List<CourtUtilizationDto> ByCourtType
+List<TimeSlotUtilizationDto> ByTimeSlot
}
class CourtUtilizationDto {
+string CourtType
+string CourtTypeVi
+decimal Utilization
+int TotalSlots
+int BookedSlots
}
class TimeSlotUtilizationDto {
+string TimeSlot
+decimal Utilization
}
class HeatmapDto {
+List<HeatmapDayDto> Days
+HeatmapLegendDto Legend
}
class HeatmapDayDto {
+string DayName
+string DayNameVi
+List<HeatmapCellDto> Hours
}
class HeatmapCellDto {
+int Hour
+decimal Value
+string Color
+string Label
}
class HeatmapLegendDto {
+List<HeatmapLegendItemDto> Items
}
class HeatmapLegendItemDto {
+string Label
+string Color
+decimal MinValue
+decimal MaxValue
}
UtilizationDashboardDto --> CourtUtilizationDto : contains
UtilizationDashboardDto --> TimeSlotUtilizationDto : contains
HeatmapDto --> HeatmapDayDto : contains
HeatmapDto --> HeatmapLegendDto : contains
HeatmapDayDto --> HeatmapCellDto : contains
HeatmapLegendDto --> HeatmapLegendItemDto : contains
```

**Diagram sources**
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L105-L135)
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L130-L163)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L296-L393)

### Financial Reports

Financial reporting endpoints provide Profit & Loss statements, cash flow statements, and aging reports for accounts receivable and payable.

```mermaid
classDiagram
class ProfitLossDto {
+decimal TotalRevenue
+decimal COGS
+decimal GrossProfit
+decimal GrossMargin
+decimal OperatingExpenses
+decimal EBITDA
+decimal NetProfit
+decimal NetMargin
+List<RevenueLineItemDto> RevenueBreakdown
+List<ExpenseLineItemDto> ExpenseBreakdown
+DateTime FromDate
+DateTime ToDate
}
class RevenueLineItemDto {
+string Category
+string CategoryVi
+decimal Amount
+decimal Percentage
}
class ExpenseLineItemDto {
+string Category
+string CategoryVi
+decimal Amount
+decimal Percentage
}
class CashFlowDto {
+decimal OpeningBalance
+decimal OperatingCashFlow
+decimal InvestingCashFlow
+decimal FinancingCashFlow
+decimal NetCashFlow
+decimal ClosingBalance
+List<CashFlowLineItemDto> OperatingActivities
+List<CashFlowLineItemDto> InvestingActivities
+List<CashFlowLineItemDto> FinancingActivities
+DateTime FromDate
+DateTime ToDate
}
class CashFlowLineItemDto {
+string Description
+string DescriptionVi
+decimal Amount
}
class AgingReportDto {
+decimal TotalOutstanding
+List<AgingBucketDto> ARBuckets
+List<AgingBucketDto> APBuckets
+List<AgingDetailDto> Details
}
class AgingBucketDto {
+string Range
+string RangeVi
+decimal Amount
+int Count
+decimal Percentage
}
class AgingDetailDto {
+string CustomerName
+decimal Amount
+int DaysOverdue
+string Status
}
ProfitLossDto --> RevenueLineItemDto : contains
ProfitLossDto --> ExpenseLineItemDto : contains
CashFlowDto --> CashFlowLineItemDto : contains
AgingReportDto --> AgingBucketDto : contains
AgingReportDto --> AgingDetailDto : contains
```

**Diagram sources**
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L165-L225)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L397-L548)

### Operational Metrics

Operational metrics endpoints provide key performance indicators for business operations, including booking metrics and conversion rates.

```mermaid
classDiagram
class OperationalMetricsDto {
+int TotalBookings
+decimal CancellationRate
+decimal NoShowRate
+decimal AverageBookingValue
+decimal CustomerRetentionRate
+List<OperationalMetricTrendDto> Trends
}
class OperationalMetricTrendDto {
+string MetricName
+string MetricNameVi
+List<DataPointDto> DataPoints
}
class BookingMetricsDto {
+decimal ConversionRate
+decimal AverageBookingValue
+decimal AverageLeadTime
+int RepeatBookingRate
+List<BookingChannelMetricDto> ByChannel
}
class BookingChannelMetricDto {
+string Channel
+string ChannelVi
+int Count
+decimal ConversionRate
}
OperationalMetricsDto --> OperationalMetricTrendDto : contains
OperationalMetricTrendDto --> DataPointDto : contains
BookingMetricsDto --> BookingChannelMetricDto : contains
```

**Diagram sources**
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L254-L287)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L550-L637)

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L18-L826)
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L1-L352)

## Customer Analytics

The customer analytics endpoints provide deep insights into customer behavior, retention, and value.

### Cohort Analysis

The cohort analysis endpoint tracks customer retention over time by grouping customers based on their acquisition month and measuring retention rates across subsequent months.

```mermaid
classDiagram
class CohortData {
+string cohortMonth
+number cohortSize
+number[] retentionByMonth
}
class CRMAnalyticsDto {
+CustomerStatsDto customerStats
+List<CohortData> cohortAnalysis
+List<CustomerEngagementDto> engagementMetrics
+List<CustomerInsightDto> insights
}
CRMAnalyticsDto --> CohortData : contains
```

**Diagram sources**
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L52-L56)
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs#L1-L45)

### Churn Prediction

The churn prediction endpoint uses machine learning models to identify customers at risk of discontinuing their membership or services.

```mermaid
sequenceDiagram
participant Frontend
participant AnalyticsAPI
participant MLModel
Frontend->>AnalyticsAPI : GET /analytics/customers/churn-prediction
AnalyticsAPI->>MLModel : Execute churn prediction model
MLModel-->>AnalyticsAPI : Return churn risk scores
AnalyticsAPI-->>Frontend : 200 OK {churnRisk : 0.85, riskLevel : "high"}
```

**Diagram sources**
- [crmService.ts](file://frontend/src/services/crmService.ts#L300-L317)
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs#L1-L45)

### Customer Lifetime Value (CLV)

The CLV calculation endpoint estimates the total value a customer will bring over their entire relationship with the business.

```mermaid
flowchart TD
A[Customer Data] --> B[Transaction History]
A --> C[Behavior Patterns]
A --> D[Demographics]
B --> E[CLV Calculation]
C --> E
D --> E
E --> F[CLV Score]
E --> G[Confidence Interval]
E --> H[Calculation Date]
```

**Diagram sources**
- [crmService.ts](file://frontend/src/services/crmService.ts#L310-L317)
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs#L1-L45)

**Section sources**
- [CRMAnalyticsController.cs](file://backend/CMS.API/Controllers/CRMAnalyticsController.cs#L1-L45)
- [crmService.ts](file://frontend/src/services/crmService.ts#L276-L317)

## Marketing Performance

The marketing performance endpoints track the effectiveness of marketing campaigns and provide A/B testing capabilities.

### Campaign Analytics

Marketing campaign analytics endpoints provide detailed performance metrics for each campaign, including ROI, conversion rates, and engagement metrics.

```mermaid
classDiagram
class CampaignDto {
+Guid Id
+string Name
+string Description
+CampaignStatus Status
+CampaignChannel Channel
+string TargetAudience
+int TargetSize
+DateTime? StartDate
+DateTime? EndDate
+decimal Budget
+decimal Spent
+decimal Revenue
+decimal Roas
+int Impressions
+int Clicks
+int Conversions
+decimal ConversionRate
+decimal Ctr
+string? VoucherCode
+string? Template
+DateTime CreatedAt
+DateTime? UpdatedAt
+string CreatedBy
}
class CampaignStatisticsDto {
+Guid CampaignId
+string CampaignName
+CampaignStatus Status
}
```

**Diagram sources**
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L1-L36)
- [MarketingAnalyticsController.cs](file://backend/CMS.API/Controllers/MarketingAnalyticsController.cs)

### A/B Testing

A/B testing endpoints provide functionality to create, manage, and analyze A/B tests for marketing content and pricing strategies.

```mermaid
classDiagram
class ABTestResultsDto {
+Guid TestId
+string TestName
+string Status
+int TotalParticipants
+List<ABTestVariantDto> Variants
+ABTestVariantDto? WinnerVariant
+decimal ConfidenceLevel
+string StatisticalSignificance
+string Recommendation
}
class CreateABTestDto {
+string Name
+string Description
+DateTime StartDate
+DateTime EndDate
+List<CreateABTestVariantDto> Variants
}
class CreateABTestVariantDto {
+string Name
+string Content
+int TrafficPercentage
}
```

**Diagram sources**
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L285-L316)
- [ABTestingController.cs](file://backend/CMS.API/Controllers/ABTestingController.cs)

**Section sources**
- [MarketingDtos.cs](file://backend/CMS.Application/DTOs/MarketingDtos.cs#L1-L316)
- [MarketingAnalyticsController.cs](file://backend/CMS.API/Controllers/MarketingAnalyticsController.cs)

## Report Generation

The Analytics API provides robust report generation capabilities with support for custom reports, export interfaces, and scheduled report delivery.

### Custom Report Building

The custom report building endpoints allow users to create, execute, and manage custom reports with flexible field selection and filtering.

```mermaid
sequenceDiagram
participant Frontend
participant AnalyticsAPI
participant Database
Frontend->>AnalyticsAPI : POST /analytics/custom-reports
AnalyticsAPI->>Database : Store report configuration
Database-->>AnalyticsAPI : Return report ID
AnalyticsAPI-->>Frontend : 201 Created {id : "report-123"}
Frontend->>AnalyticsAPI : POST /analytics/custom-reports/report-123/execute
AnalyticsAPI->>Database : Query data with filters
Database-->>AnalyticsAPI : Return result set
AnalyticsAPI-->>Frontend : 200 OK [result data]
```

**Diagram sources**
- [ReportsController.cs](file://backend/CMS.API/Controllers/ReportsController.cs#L94-L132)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L282-L297)
- [CustomReportBuilder.tsx](file://frontend/src/pages/Analytics/CustomReportBuilder.tsx#L1-L47)

### Export Interfaces

The export interface endpoint supports exporting reports in multiple formats including Excel, PDF, and CSV.

```mermaid
sequenceDiagram
participant Frontend
participant AnalyticsAPI
participant ExportService
Frontend->>AnalyticsAPI : POST /analytics/export
AnalyticsAPI->>ExportService : Generate report in requested format
ExportService-->>AnalyticsAPI : Return file blob
AnalyticsAPI-->>Frontend : 200 OK (file download)
```

**Diagram sources**
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L322-L337)
- [ReportsController.cs](file://backend/CMS.API/Controllers/ReportsController.cs)

### Scheduled Report Delivery

The scheduled report endpoints enable automated report generation and delivery at specified intervals.

```mermaid
classDiagram
class ScheduledReport {
+string id
+string reportId
+string reportName
+'daily' | 'weekly' | 'monthly' frequency
+string[] recipients
+'excel' | 'pdf' | 'csv' format
+string nextRun
+string? lastRun
+boolean active
}
class CreateScheduledReportDto {
+string reportId
+'daily' | 'weekly' | 'monthly' frequency
+string[] recipients
+'excel' | 'pdf' | 'csv' format
}
```

**Diagram sources**
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L170-L180)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L300-L320)
- [ScheduledReports.tsx](file://frontend/src/pages/Analytics/ScheduledReports.tsx#L1-L40)

**Section sources**
- [ReportsController.cs](file://backend/CMS.API/Controllers/ReportsController.cs#L94-L132)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L282-L337)
- [CustomReportBuilder.tsx](file://frontend/src/pages/Analytics/CustomReportBuilder.tsx#L1-L47)
- [ScheduledReports.tsx](file://frontend/src/pages/Analytics/ScheduledReports.tsx#L1-L40)

## Data Handling Patterns

The Analytics API implements the PagedResult pattern to efficiently handle large datasets and prevent performance issues.

### PagedResult Pattern

The PagedResult pattern is used across all endpoints that return collections of data to enable efficient pagination and reduce payload size.

```mermaid
classDiagram
class PagedResult~T~ {
+IEnumerable~T~ Items
+int TotalCount
+int PageNumber
+int PageSize
+int TotalPages
+bool HasPrevious
+bool HasNext
}
PagedResult~CustomReportDto~ --> CustomReportDto : contains
PagedResult~ScheduledReportDto~ --> ScheduledReportDto : contains
PagedResult~RevenueTrendDto~ --> RevenueTrendDto : contains
```

**Diagram sources**
- [PagedResult.cs](file://backend/CMS.Application/DTOs/Common/PagedResult.cs#L1-L12)
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs)

### Predictive Analytics

The predictive analytics endpoints use machine learning models to forecast demand, optimize pricing, and project revenue.

```mermaid
classDiagram
class ForecastDto {
+string ForecastType
+List<ForecastDataPointDto> Predictions
+ForecastMetricsDto Metrics
+DateTime GeneratedAt
}
class ForecastDataPointDto {
+DateTime Date
+decimal PredictedValue
+decimal LowerBound
+decimal UpperBound
+decimal Confidence
}
class ForecastMetricsDto {
+decimal Accuracy
+decimal MAE
+decimal RMSE
}
class PricingOptimizationDto {
+List<PricingRecommendationDto> Recommendations
+decimal ExpectedRevenueIncrease
+DateTime GeneratedAt
}
class PricingRecommendationDto {
+Guid CourtId
+string CourtName
+string TimeSlot
+decimal CurrentPrice
+decimal RecommendedPrice
+decimal ExpectedDemand
+string Reason
+string ReasonVi
}
ForecastDto --> ForecastDataPointDto : contains
ForecastDto --> ForecastMetricsDto : contains
PricingOptimizationDto --> PricingRecommendationDto : contains
```

**Diagram sources**
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L289-L331)
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L642-L749)

**Section sources**
- [PagedResult.cs](file://backend/CMS.Application/DTOs/Common/PagedResult.cs#L1-L12)
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L289-L331)

## Frontend Integration

The Analytics API is designed to integrate seamlessly with frontend components for data visualization and user interaction.

### ExecutiveDashboard Integration

The ExecutiveDashboard component consumes multiple analytics endpoints to provide a comprehensive business overview.

```mermaid
sequenceDiagram
participant ExecutiveDashboard
participant AnalyticsService
participant AnalyticsAPI
ExecutiveDashboard->>AnalyticsService : getKPIMetrics()
AnalyticsService->>AnalyticsAPI : GET /analytics/kpi
AnalyticsAPI-->>AnalyticsService : 200 OK {kpi data}
AnalyticsService-->>ExecutiveDashboard : KPIMetrics
ExecutiveDashboard->>AnalyticsService : getRevenueTrends()
AnalyticsService->>AnalyticsAPI : GET /analytics/revenue/trends
AnalyticsAPI-->>AnalyticsService : 200 OK {trend data}
AnalyticsService-->>ExecutiveDashboard : RevenueTrend[]
ExecutiveDashboard->>AnalyticsService : getUtilizationRate()
AnalyticsService->>AnalyticsAPI : GET /analytics/utilization
AnalyticsAPI-->>AnalyticsService : 200 OK {utilization data}
AnalyticsService-->>ExecutiveDashboard : UtilizationDashboardDto
```

**Diagram sources**
- [ExecutiveDashboard.tsx](file://frontend/src/pages/Analytics/ExecutiveDashboard.tsx#L1-L366)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L182-L226)

### RevenueCharts Integration

The RevenueCharts component provides interactive visualizations of revenue data with multiple chart type options.

```mermaid
flowchart TD
A[RevenueCharts Component] --> B[Chart Type Selection]
A --> C[Revenue Trends]
A --> D[Revenue Breakdown]
B --> E[Line Chart]
B --> F[Bar Chart]
B --> G[Area Chart]
C --> H[getRevenueTrends API]
D --> I[getRevenueBreakdown API]
H --> J[Daily Revenue Data]
I --> K[Revenue by Source]
I --> L[Revenue by Payment Method]
J --> M[Time Series Visualization]
K --> N[Pie Chart]
L --> O[Pie Chart]
```

**Diagram sources**
- [RevenueCharts.tsx](file://frontend/src/pages/Analytics/RevenueCharts.tsx#L1-L140)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L191-L207)

### CustomReportBuilder Integration

The CustomReportBuilder component enables users to create custom reports through a drag-and-drop interface.

```mermaid
sequenceDiagram
participant CustomReportBuilder
participant AnalyticsService
participant AnalyticsAPI
CustomReportBuilder->>AnalyticsService : createCustomReport()
AnalyticsService->>AnalyticsAPI : POST /analytics/custom-reports
AnalyticsAPI-->>AnalyticsService : 201 Created {reportId}
AnalyticsService-->>CustomReportBuilder : CustomReport
CustomReportBuilder->>AnalyticsService : executeCustomReport()
AnalyticsService->>AnalyticsAPI : POST /analytics/custom-reports/{id}/execute
AnalyticsAPI-->>AnalyticsService : 200 OK [result data]
AnalyticsService-->>CustomReportBuilder : any[]
```

**Diagram sources**
- [CustomReportBuilder.tsx](file://frontend/src/pages/Analytics/CustomReportBuilder.tsx#L1-L47)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts#L289-L297)

**Section sources**
- [ExecutiveDashboard.tsx](file://frontend/src/pages/Analytics/ExecutiveDashboard.tsx#L1-L366)
- [RevenueCharts.tsx](file://frontend/src/pages/Analytics/RevenueCharts.tsx#L1-L140)
- [CustomReportBuilder.tsx](file://frontend/src/pages/Analytics/CustomReportBuilder.tsx#L1-L47)

## Performance Considerations

The Analytics API is designed to handle complex aggregations and large data volumes efficiently.

### Query Optimization

The API implements several performance optimizations for handling large datasets:

- **Caching**: Frequently accessed reports are cached to reduce database load
- **Indexing**: Database indexes are optimized for common query patterns
- **Asynchronous Processing**: Long-running reports are processed asynchronously
- **Data Partitioning**: Historical data is partitioned by time periods

```mermaid
flowchart TD
A[Client Request] --> B{Report Type}
B --> |Frequent| C[Check Cache]
B --> |Complex| D[Queue for Processing]
B --> |Simple| E[Direct Database Query]
C --> F{Cached?}
F --> |Yes| G[Return Cached Result]
F --> |No| H[Execute Query and Cache]
D --> I[Background Worker]
I --> J[Process Report]
J --> K[Store Result]
K --> L[Notify Client]
E --> M[Optimized Query]
M --> N[Return Result]
```

**Diagram sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L18-L826)
- [AnalyticsService.cs](file://backend/CMS.Application/Services/AnalyticsService.cs)

### Scalability Features

The Analytics API includes several features to ensure scalability with growing data volumes:

- **Paged Results**: All collection endpoints support pagination
- **Filtering**: Clients can filter data server-side to reduce payload size
- **Aggregation**: Data is aggregated at the database level when possible
- **Connection Pooling**: Database connections are pooled to improve efficiency

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L18-L826)
- [PagedResult.cs](file://backend/CMS.Application/DTOs/Common/PagedResult.cs#L1-L12)