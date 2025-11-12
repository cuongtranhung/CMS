# Analytics & Reporting

<cite>
**Referenced Files in This Document**   
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs)
- [ScheduledReportsController.cs](file://backend/CMS.API/Controllers/ScheduledReportsController.cs)
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs)
- [analyticsService.ts](file://frontend/src/services/analyticsService.ts)
- [ExecutiveDashboard.tsx](file://frontend/src/pages/Analytics/ExecutiveDashboard.tsx)
- [CohortAnalysis.tsx](file://frontend/src/pages/Analytics/CohortAnalysis.tsx)
- [CustomReportBuilder.tsx](file://frontend/src/pages/Analytics/CustomReportBuilder.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Domain Model](#domain-model)
3. [API Endpoints](#api-endpoints)
4. [Frontend Components](#frontend-components)
5. [Data Aggregation and Integration](#data-aggregation-and-integration)
6. [Predictive Analytics and Cohort Analysis](#predictive-analytics-and-cohort-analysis)
7. [Performance Optimization](#performance-optimization)
8. [Troubleshooting Guide](#troubleshooting-guide)

## Introduction
The Analytics & Reporting module provides comprehensive business intelligence capabilities for the CMS platform. It enables real-time dashboards, scheduled reports, custom analytics, and advanced data visualization tools. The system integrates with all operational modules to collect data and calculate key performance indicators (KPIs) across various business dimensions including revenue, utilization, customer behavior, and financial performance. This documentation details the implementation of the analytics infrastructure, covering domain models, API endpoints, frontend components, data aggregation logic, and optimization techniques.

## Domain Model
The domain model for the Analytics & Reporting module is centered around three core entities: Report, ScheduledReport, and analytics DTOs. These entities are implemented as Data Transfer Objects (DTOs) that encapsulate the data structure for various types of reports and analytics.

The **Report** entity is represented through a collection of specialized DTOs that define the structure of different report types. Key DTOs include:
- **ExecutiveDashboardDto**: Contains KPI cards, trend data, and alerts for executive-level reporting
- **RevenueReportDto**: Structures revenue data by source, payment method, and time slot
- **UtilizationDashboardDto**: Captures court utilization metrics by court type and time slot
- **ProfitLossDto**: Defines the structure for profit and loss statements
- **AgingReportDto**: Models accounts receivable and payable aging data

The **ScheduledReport** entity is implemented through the ScheduledReportDto class, which contains properties for report configuration including name, description, frequency (daily, weekly, monthly), execution time, email recipients, output format (Excel, PDF, CSV), and activation status. The model also includes metadata such as creation date, last run time, and next scheduled run.

Analytics DTOs form a comprehensive hierarchy of data structures for various analytical purposes:
- **Financial analytics DTOs** for profit/loss statements, cash flow analysis, and aging reports
- **Operational analytics DTOs** for booking metrics, cancellation rates, and customer retention
- **Predictive analytics DTOs** for forecasting models and pricing optimization recommendations
- **Visualization DTOs** for charts, heatmaps, and trend data

These DTOs follow a consistent pattern with properties for data values, percentages, trends, and metadata. Many include both English and Vietnamese labels (e.g., Name/NameVi) to support multilingual interfaces.

**Section sources**
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L5-L352)

## API Endpoints
The Analytics & Reporting module exposes a comprehensive set of API endpoints through two primary controllers: AnalyticsController and ScheduledReportsController.

### Analytics Endpoints
The **AnalyticsController** provides endpoints for real-time dashboard data and various analytical reports:

```mermaid
flowchart TD
A[GET /api/analytics/executive] --> B[ExecutiveDashboardDto]
C[GET /api/analytics/revenue] --> D[RevenueReportDto]
E[GET /api/analytics/revenue/charts] --> F[RevenueChartDto]
G[GET /api/analytics/utilization] --> H[UtilizationDashboardDto]
I[GET /api/analytics/utilization/heatmap] --> J[HeatmapDto]
K[GET /api/analytics/profit-loss] --> L[ProfitLossDto]
M[GET /api/analytics/cash-flow] --> N[CashFlowDto]
O[GET /api/analytics/aging] --> P[AgingReportDto]
Q[GET /api/analytics/operational] --> R[OperationalMetricsDto]
S[GET /api/analytics/booking-metrics] --> T[BookingMetricsDto]
U[GET /api/analytics/forecast] --> V[ForecastDto]
W[GET /api/analytics/pricing-optimization] --> X[PricingOptimizationDto]
```

All endpoints accept common query parameters through the AnalyticsQueryDto, which includes optional fromDate, toDate, venueId, and groupBy parameters. The endpoints return ApiResponse-wrapped DTOs with success messages and error handling.

### Scheduled Reports Endpoints
The **ScheduledReportsController** manages the lifecycle of scheduled reports with the following endpoints:

```mermaid
flowchart TD
A[GET /api/reports/scheduled] --> B[List<ScheduledReportDto>]
C[POST /api/reports/scheduled] --> D[ScheduledReportDto]
E[PUT /api/reports/scheduled/{id}] --> F[ScheduledReportDto]
G[DELETE /api/reports/scheduled/{id}] --> H[Boolean]
I[POST /api/reports/scheduled/{id}/run] --> J[ScheduledReportExecutionDto]
K[GET /api/reports/scheduled/{id}/executions] --> L[List<ScheduledReportExecutionDto>]
```

The controller supports CRUD operations for scheduled reports and includes functionality for manual execution and execution history retrieval. The CreateScheduledReportDto and UpdateScheduledReportDto classes validate input parameters including frequency constraints, required fields for weekly/monthly schedules, and allowed output formats.

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L1-L826)
- [ScheduledReportsController.cs](file://backend/CMS.API/Controllers/ScheduledReportsController.cs#L1-L568)

## Frontend Components
The frontend implementation of the Analytics & Reporting module includes several key components that provide user interfaces for data visualization, report creation, and analytics exploration.

### Executive Dashboard
The **ExecutiveDashboard** component provides a comprehensive overview of business performance with KPI cards, trend charts, and alert notifications. It allows users to select different time periods (7 days, 30 days, 90 days, 1 year) to analyze trends. The dashboard displays six key metrics: total revenue, booking count, utilization rate, average booking value, customer retention, and net profit. Trend data is visualized using area charts for revenue, bar charts for bookings, and line charts for customer counts. The component also includes an alert section that highlights important business events such as low utilization rates, declining revenue, or successful retention targets.

### Custom Report Builder
The **CustomReportBuilder** component enables users to create custom analytical reports by selecting data fields and configuring report parameters. Users can choose from available fields such as revenue, bookings, customers, utilization, average value, and profit. The interface includes a configuration panel where users can name the report, add a description, and see a summary of selected fields. The component provides buttons to save the report configuration or execute it immediately.

### Cohort Analysis
The **CohortAnalysis** component implements cohort analysis for customer retention tracking. It displays a matrix showing customer retention rates over time, with cohorts organized by month and retention rates for each subsequent month. The visualization uses color coding to indicate retention performance, with green indicating high retention (>80%), yellow for moderate retention (60-80%), and red for low retention (<40%). This component helps identify patterns in customer behavior and the effectiveness of retention strategies over time.

### Visualization Tools
Additional visualization components include:
- **UtilizationHeatmap**: Shows court utilization patterns across days of the week and hours of the day
- **RevenueCharts**: Displays revenue trends with multiple series (revenue vs. expenses)
- **StaffPerformance**: Visualizes staff performance metrics including bookings handled, revenue generated, and customer satisfaction
- **PredictiveAnalytics**: Presents demand forecasts and pricing recommendations

**Section sources**
- [ExecutiveDashboard.tsx](file://frontend/src/pages/Analytics/ExecutiveDashboard.tsx#L1-L366)
- [CustomReportBuilder.tsx](file://frontend/src/pages/Analytics/CustomReportBuilder.tsx#L1-L48)
- [CohortAnalysis.tsx](file://frontend/src/pages/Analytics/CohortAnalysis.tsx#L1-L79)

## Data Aggregation and Integration
The Analytics & Reporting module integrates with all operational modules to collect data and calculate KPIs. Data aggregation occurs through a combination of direct database queries and service layer calculations.

### Integration with Operational Modules
The analytics system collects data from various operational modules:
- **Booking module**: Provides data on bookings, cancellations, no-shows, and booking values
- **Membership module**: Supplies membership revenue, upgrade/downgrade data, and usage patterns
- **Equipment module**: Contributes rental revenue and equipment utilization data
- **Payment module**: Supplies payment transaction data, outstanding balances, and aging information
- **Staff module**: Provides payroll data, attendance records, and staff performance metrics
- **Tournament module**: Contributes tournament revenue and participation data

### KPI Calculation
Key performance indicators are calculated using data from multiple sources:
- **Revenue**: Aggregated from booking payments, membership fees, equipment rentals, and tournament fees
- **Utilization rate**: Calculated as (booked slots / total available slots) × 100
- **Customer retention rate**: Determined by tracking repeat bookings over time
- **Average booking value**: Total revenue divided by number of bookings
- **Cancellation rate**: (Number of cancelled bookings / Total bookings) × 100
- **No-show rate**: (Number of no-shows / Total confirmed bookings) × 100

The system uses the AnalyticsQueryDto to filter data by date range, venue, and grouping parameters. Aggregation is performed at the service layer, with results formatted into appropriate DTOs for API responses.

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L22-L826)
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L5-L352)

## Predictive Analytics and Cohort Analysis
The Analytics & Reporting module includes advanced analytical capabilities for predictive analytics and cohort analysis.

### Predictive Analytics Implementation
The predictive analytics system uses historical data to forecast future demand and optimize pricing. The **ForecastDto** contains predictions for revenue or bookings with confidence intervals. The system generates forecasts for up to seven days in advance, with predicted values, lower and upper bounds, and confidence percentages. Forecast accuracy is measured using metrics such as MAE (Mean Absolute Error) and RMSE (Root Mean Square Error).

The **PricingOptimizationDto** provides dynamic pricing recommendations based on demand forecasting. Recommendations include current and recommended prices for specific courts and time slots, with expected demand percentages and reasoning for the price change. For example, the system may recommend increasing prices during peak hours with high utilization or decreasing prices during low-demand periods to improve utilization.

### Cohort Analysis Workflows
The cohort analysis workflow tracks customer retention patterns by grouping customers based on their first booking month (cohort). For each cohort, the system calculates retention rates month by month, showing what percentage of customers continue to book in subsequent months. The analysis helps identify trends in customer loyalty and the effectiveness of marketing and retention initiatives.

The cohort data structure includes:
- **cohortMonth**: The month when customers first booked
- **cohortSize**: The number of customers in the cohort
- **retentionByMonth**: An array of retention rates for each subsequent month

This analysis enables businesses to understand customer lifetime value, identify at-risk customer segments, and evaluate the impact of customer acquisition strategies over time.

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L642-L749)
- [AnalyticsDtos.cs](file://backend/CMS.Application/DTOs/AnalyticsDtos.cs#L289-L331)
- [CohortAnalysis.tsx](file://frontend/src/pages/Analytics/CohortAnalysis.tsx#L1-L79)

## Performance Optimization
The Analytics & Reporting module implements several strategies to address performance challenges, particularly when handling large datasets.

### Data Caching
The system employs caching to improve response times for frequently accessed reports and dashboards. While the current implementation shows placeholder responses, a production system would integrate with caching mechanisms such as Redis or in-memory caching to store frequently requested data like executive dashboards, revenue reports, and utilization metrics. Cache invalidation would be triggered by data updates to ensure freshness.

### Query Optimization
The data access layer implements several query optimization techniques:
- **Indexing**: Database indexes on commonly queried fields such as date ranges, venue IDs, and status fields
- **Pagination**: For large result sets, implementing pagination to limit data transfer
- **Selective field retrieval**: Querying only required fields rather than entire entities
- **Pre-aggregated data**: Using materialized views or summary tables for frequently accessed aggregated data

### Asynchronous Processing
For resource-intensive operations such as report generation and data exports, the system would implement asynchronous processing. Long-running tasks would be queued using background job processors like Hangfire or Quartz, allowing the API to respond immediately while processing occurs in the background. Users would be notified when reports are ready or reports could be delivered via email.

### Export Operations
The module supports export operations for reports in multiple formats (Excel, PDF, CSV). The export functionality would stream data to prevent memory issues with large datasets. For scheduled reports, the system generates files in the background and provides download links or delivers them directly to email recipients.

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L26-L826)
- [ScheduledReportsController.cs](file://backend/CMS.API/Controllers/ScheduledReportsController.cs#L226-L229)

## Troubleshooting Guide
This section addresses common issues encountered with the Analytics & Reporting module and provides solutions.

### Report Performance with Large Datasets
**Issue**: Slow response times when generating reports with large datasets.
**Solution**: Implement the performance optimization strategies outlined in the previous section, particularly data caching and query optimization. For immediate relief, limit date ranges and apply filters to reduce dataset size.

### Scheduled Report Failures
**Issue**: Scheduled reports failing to execute or deliver.
**Solution**: Check the execution history endpoint to identify failure reasons. Common issues include database connectivity problems, invalid email recipients, or insufficient permissions. Ensure the background job processor (Hangfire/Quartz) is running and properly configured.

### Data Inconsistencies
**Issue**: Discrepancies between analytics data and source system data.
**Solution**: Verify that data aggregation logic correctly accounts for all transaction types and statuses. Check for timezone issues in date filtering and ensure that data synchronization processes are running correctly.

### Visualization Rendering Issues
**Issue**: Charts or heatmaps not rendering correctly in the frontend.
**Solution**: Verify that the API responses contain valid data structures as expected by the frontend components. Check for missing or null values that might cause rendering failures. Ensure that date formatting is consistent between backend and frontend.

### Authentication and Authorization Problems
**Issue**: Users unable to access analytics endpoints.
**Solution**: Verify that proper authentication tokens are included in requests and that users have the required permissions for the requested data. Check role-based access control configurations to ensure appropriate access levels.

**Section sources**
- [AnalyticsController.cs](file://backend/CMS.API/Controllers/AnalyticsController.cs#L131-L138)
- [ScheduledReportsController.cs](file://backend/CMS.API/Controllers/ScheduledReportsController.cs#L379-L385)