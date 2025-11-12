# Inventory and Equipment Schema

<cite>
**Referenced Files in This Document**   
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs)
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs)
- [PurchaseOrder.cs](file://backend/CMS.Core/Entities/PurchaseOrder.cs)
- [Sale.cs](file://backend/CMS.Core/Entities/Sale.cs)
- [EquipmentMaintenance.cs](file://backend/CMS.Core/Entities/EquipmentMaintenance.cs)
- [EquipmentDtos.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs)
- [EquipmentCategory.cs](file://backend/CMS.Core/Enums/EquipmentCategory.cs)
- [EquipmentCondition.cs](file://backend/CMS.Core/Enums/EquipmentCondition.cs)
- [RentalStatus.cs](file://backend/CMS.Core/Enums/RentalStatus.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Equipment Entity Model](#equipment-entity-model)
3. [Rental Lifecycle Management](#rental-lifecycle-management)
4. [Procurement and Sales Operations](#procurement-and-sales-operations)
5. [Equipment Maintenance System](#equipment-maintenance-system)
6. [Inventory Indexing and Availability](#inventory-indexing-and-availability)
7. [Inventory Analytics and Alerts](#inventory-analytics-and-alerts)

## Introduction
This document provides comprehensive documentation for the inventory and equipment management system within the CMS platform. It details the core entities related to equipment tracking, rental operations, procurement, retail sales, and maintenance workflows. The schema supports full lifecycle management of physical assets across multiple venues, with robust tracking capabilities for condition, availability, and financial performance.

## Equipment Entity Model

The Equipment entity represents physical inventory items such as rackets, balls, shoes, apparel, and accessories available for rental or sale. Each equipment item is uniquely tracked with detailed attributes for identification, categorization, pricing, and stock management.

```mermaid
classDiagram
class Equipment {
+Guid Id
+string Name
+string? Description
+EquipmentCategory Category
+string? Brand
+string? Model
+string? Size
+decimal PurchasePrice
+decimal RentalPricePerHour
+decimal SalePrice
+EquipmentCondition Condition
+bool IsAvailableForRental
+bool IsAvailableForSale
+string? QRCode
+string? Barcode
+string? PhotoUrl
+int StockQuantity
+int MinStockLevel
+int MaxStockLevel
+Guid VenueId
+DateTime CreatedAt
+DateTime UpdatedAt
}
class EquipmentCategory {
+Rackets = 0
+Balls = 1
+Shoes = 2
+Shirts = 3
+Accessories = 4
}
class EquipmentCondition {
+New = 0
+Good = 1
+Fair = 2
+Damaged = 3
+Retired = 4
}
Equipment --> EquipmentCategory : "has category"
Equipment --> EquipmentCondition : "has condition"
Equipment --> Venue : "located at"
Equipment --> Rental : "part of rentals"
Equipment --> EquipmentMaintenance : "has maintenance records"
```

**Diagram sources**
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L8-L34)
- [EquipmentCategory.cs](file://backend/CMS.Core/Enums/EquipmentCategory.cs#L6-L13)
- [EquipmentCondition.cs](file://backend/CMS.Core/Enums/EquipmentCondition.cs#L6-L13)

**Section sources**
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L8-L34)
- [EquipmentDtos.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs#L8-L32)

### Key Attributes
- **SerialNumber**: Represented through QRCode and Barcode fields for unique identification and scanning
- **Condition**: Enum-based tracking using EquipmentCondition (New, Good, Fair, Damaged, Retired)
- **Category**: Categorized via EquipmentCategory (Rackets, Balls, Shoes, Shirts, Accessories)
- **MaintenanceSchedule**: Managed through related EquipmentMaintenance records with NextScheduledDate
- **Pricing**: Separate values for PurchasePrice, RentalPricePerHour, and SalePrice
- **Stock Management**: Includes StockQuantity, MinStockLevel, and MaxStockLevel for inventory control
- **Availability Flags**: IsAvailableForRental and IsAvailableForSale control visibility in respective workflows

## Rental Lifecycle Management

The Rental entity manages the complete lifecycle of equipment checkout, usage, and return. It tracks customer responsibility, time-based usage, condition changes, and potential fees.

```mermaid
sequenceDiagram
participant Customer as "Customer"
participant System as "Inventory System"
participant Equipment as "Equipment Item"
Customer->>System : Initiate Rental Checkout
System->>System : Validate Equipment Availability
System->>System : Record ConditionAtRental
System->>Equipment : Mark as Unavailable
System->>System : Set ExpectedReturnDate
System->>Customer : Complete Rental Agreement
Customer->>System : Return Equipment
System->>System : Inspect ConditionAtReturn
System->>System : Calculate LateFee if applicable
System->>System : Update Rental Status to Returned
System->>Equipment : Restore Availability Status
```

**Diagram sources**
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs#L8-L28)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L20-L21)

**Section sources**
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs#L8-L28)
- [RentalStatus.cs](file://backend/CMS.Core/Enums/RentalStatus.cs#L6-L12)

### Rental Status Workflow
- **Active (0)**: Equipment has been checked out and is currently in use
- **Returned (1)**: Equipment has been successfully returned and inspected
- **Overdue (2)**: Equipment has exceeded its ExpectedReturnDate
- **Lost (3)**: Equipment has not been returned and is considered lost

### Damage Assessment Process
Upon return, the system captures:
- ConditionAtReturn using the EquipmentCondition enum
- Comparison between ConditionAtRental and ConditionAtReturn
- Notes field for detailed damage descriptions
- Potential adjustment of the equipment's master condition status
- DepositAmount handling based on damage assessment

## Procurement and Sales Operations

The inventory system supports both procurement from vendors and direct retail sales to customers through dedicated entities.

### Purchase Orders for Procurement

```mermaid
classDiagram
class PurchaseOrder {
+string PONumber
+string VendorName
+string? VendorContact
+DateTime OrderDate
+DateTime? ExpectedDeliveryDate
+DateTime? ActualDeliveryDate
+decimal SubTotal
+decimal VATAmount
+decimal TotalAmount
+string Status
+bool IsReceived
+string? Notes
+Guid VenueId
}
class PurchaseOrderItem {
+Guid PurchaseOrderId
+Guid EquipmentId
+int Quantity
+decimal UnitPrice
+decimal TotalPrice
}
PurchaseOrder --> PurchaseOrderItem : "contains"
PurchaseOrderItem --> Equipment : "references"
```

**Diagram sources**
- [PurchaseOrder.cs](file://backend/CMS.Core/Entities/PurchaseOrder.cs#L6-L25)
- [PurchaseOrderItem.cs](file://backend/CMS.Core/Entities/PurchaseOrderItem.cs)

**Section sources**
- [PurchaseOrder.cs](file://backend/CMS.Core/Entities/PurchaseOrder.cs#L6-L25)

### Sales for Retail Operations

```mermaid
classDiagram
class Sale {
+string SaleNumber
+Guid CustomerId
+DateTime SaleDate
+decimal TotalAmount
+decimal DiscountAmount
+decimal FinalAmount
+string PaymentMethod
+bool IsRefunded
+DateTime? RefundDate
+decimal? RefundAmount
+string? RefundReason
+string? Notes
+Guid VenueId
}
class SaleItem {
+Guid SaleId
+Guid EquipmentId
+int Quantity
+decimal UnitPrice
+decimal TotalPrice
}
Sale --> SaleItem : "contains"
SaleItem --> Equipment : "references"
Sale --> User : "sold to customer"
```

**Diagram sources**
- [Sale.cs](file://backend/CMS.Core/Entities/Sale.cs#L6-L26)
- [SaleItem.cs](file://backend/CMS.Core/Entities/SaleItem.cs)

**Section sources**
- [Sale.cs](file://backend/CMS.Core/Entities/Sale.cs#L6-L26)

## Equipment Maintenance System

The EquipmentMaintenance entity tracks all service activities performed on equipment items, enabling preventive maintenance scheduling and repair history tracking.

```mermaid
classDiagram
class EquipmentMaintenance {
+Guid EquipmentId
+DateTime MaintenanceDate
+string MaintenanceType
+string Description
+decimal Cost
+string? PerformedBy
+DateTime? NextScheduledDate
+string? Notes
}
Equipment --> EquipmentMaintenance : "has maintenance records"
EquipmentMaintenance --> Equipment : "maintains"
```

**Diagram sources**
- [EquipmentMaintenance.cs](file://backend/CMS.Core/Entities/EquipmentMaintenance.cs#L6-L19)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L33-L34)

**Section sources**
- [EquipmentMaintenance.cs](file://backend/CMS.Core/Entities/EquipmentMaintenance.cs#L6-L19)

### Maintenance Workflow
- **Maintenance Types**: Repair, Clean, Replace, Inspect
- **Scheduling**: NextScheduledDate enables preventive maintenance planning
- **Cost Tracking**: Financial impact of maintenance activities
- **Technician Assignment**: PerformedBy field captures service personnel
- **History Integration**: Linked to EquipmentDetailDto for comprehensive equipment profiles

## Inventory Indexing and Availability

The system implements multiple indexing strategies to optimize query performance for inventory management operations.

### Database Indexing Strategy
- **Equipment Status Index**: Composite index on (Condition, IsAvailableForRental, IsAvailableForSale) for quick availability filtering
- **Category Index**: Index on Category field for fast category-based searches
- **Venue Index**: Index on VenueId for multi-venue inventory segregation
- **Stock Level Index**: Index on StockQuantity with MinStockLevel comparison for alerting

### Availability Management
- Real-time updates to IsAvailableForRental flag during rental checkout/return
- Automatic deactivation of retired or damaged equipment from rental/sale channels
- StockQuantity synchronization across purchase receipts, sales, and rentals
- QRCode/Barcode scanning integration for rapid equipment lookup and status verification

**Section sources**
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L12-L27)
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs#L15-L20)

## Inventory Analytics and Alerts

The system supports advanced inventory analytics and automated alerting mechanisms to optimize stock levels and equipment utilization.

### Inventory Turnover Analysis
The EquipmentDetailDto provides key metrics for analyzing inventory performance:
- TotalRentals: Count of all rental transactions for the equipment
- ActiveRentals: Current number of outstanding rentals
- TotalRentalRevenue: Cumulative revenue generated from rentals
- RecentRentals: Historical rental patterns for demand forecasting

```mermaid
flowchart TD
Start["Inventory Turnover Analysis"] --> CollectData["Collect Rental & Sales Data"]
CollectData --> Calculate["Calculate Turnover Ratio"]
Calculate --> Formula["Turnover = Total Units Sold/Rented ÷ Average Inventory"]
Formula --> Analyze["Analyze by Category, Venue, Time Period"]
Analyze --> Report["Generate Performance Reports"]
Report --> Optimize["Optimize Stock Levels & Pricing"]
Optimize --> End["Improved Inventory Management"]
```

**Diagram sources**
- [EquipmentDtos.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs#L100-L107)
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs)
- [Sale.cs](file://backend/CMS.Core/Entities/Sale.cs)

**Section sources**
- [EquipmentDtos.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs#L100-L107)

### Stock Alerting Mechanisms
Automated alerts are triggered based on configurable thresholds:
- **Low Stock Alert**: When StockQuantity ≤ MinStockLevel
- **Overstock Warning**: When StockQuantity ≥ MaxStockLevel
- **Maintenance Due Alert**: When Today ≥ NextScheduledDate
- **Overdue Rental Alert**: When Today > ExpectedReturnDate and Status = Active
- **Expired Equipment Alert**: When Condition = Retired but still marked as available

Alerts are delivered through the system notification framework and can be configured per venue and equipment category.

**Section sources**
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L26-L27)
- [EquipmentMaintenance.cs](file://backend/CMS.Core/Entities/EquipmentMaintenance.cs#L14-L15)
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs#L13-L14)