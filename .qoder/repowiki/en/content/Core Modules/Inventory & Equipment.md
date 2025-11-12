# Inventory & Equipment

<cite>
**Referenced Files in This Document**   
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs)
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs)
- [StockDtos.cs](file://backend/CMS.Application/DTOs/StockDtos.cs)
- [PurchaseOrder.cs](file://backend/CMS.Core/Entities/PurchaseOrder.cs)
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs)
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs)
- [PurchaseOrdersController.cs](file://backend/CMS.API/Controllers/PurchaseOrdersController.cs)
- [BarcodeScanner.tsx](file://frontend/src/components/Inventory/BarcodeScanner.tsx)
- [NewRental.tsx](file://frontend/src/components/Inventory/NewRental.tsx)
- [InventoryAnalytics.tsx](file://frontend/src/components/Inventory/InventoryAnalytics.tsx)
- [inventoryService.ts](file://frontend/src/services/inventoryService.ts)
- [EquipmentMaintenanceController.cs](file://backend/CMS.API/Controllers/EquipmentMaintenanceController.cs)
- [RentalStatus.cs](file://backend/CMS.Core/Enums/RentalStatus.cs)
- [EquipmentCondition.cs](file://backend/CMS.Core/Enums/EquipmentCondition.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Domain Model](#domain-model)
3. [API Endpoints](#api-endpoints)
4. [Frontend Components](#frontend-components)
5. [Integration with Payment, Booking, and CRM](#integration-with-payment-booking-and-crm)
6. [Maintenance Scheduling and Stock Alerts](#maintenance-scheduling-and-stock-alerts)
7. [Concurrency Control and Reservation Locking](#concurrency-control-and-reservation-locking)
8. [Troubleshooting Common Issues](#troubleshooting-common-issues)
9. [Conclusion](#conclusion)

## Introduction
The Inventory & Equipment module manages physical assets across the CMS platform, enabling equipment rental, stock tracking, procurement, and maintenance operations. This document details the implementation of core entities—Equipment, Rental, Stock, and PurchaseOrder—alongside their business rules, API interfaces, frontend components, and integration points with Payment, Booking, and CRM systems. The system supports barcode scanning, rental lifecycle management, inventory analytics, and automated alerts for low stock and maintenance scheduling.

## Domain Model

The domain model centers around four primary entities: Equipment, Rental, Stock, and PurchaseOrder. Each entity encapsulates specific business logic and state transitions governed by strict validation rules.

### Equipment Entity
Represents physical items available for rent or sale. Key attributes include:
- `EquipmentId`: Unique identifier
- `Name`, `Description`, `Category` (e.g., racquet, shoe, apparel)
- `Barcode`: Unique scannable identifier
- `Condition`: Enum tracking current state (New, Good, Worn, Damaged, Retired)
- `DailyRentalRate`: Pricing for rental duration
- `MaxRentalDays`: Business rule limiting rental length
- `IsAvailable`: Boolean indicating rental eligibility

### Rental Entity
Tracks active and historical rentals with the following properties:
- `RentalId`: Unique identifier
- `EquipmentId`: Foreign key to Equipment
- `CustomerId`: Linked to customer record
- `CheckoutDate`, `DueDate`, `ReturnDate`
- `Status`: Enum with values (CheckedOut, Overdue, Returned, Lost)
- `TotalCharge`: Calculated based on days rented and rate
- `LateFeeApplied`: Boolean flag for overdue handling

Business rules enforce:
- Maximum rental duration defined by `MaxRentalDays`
- Automatic status transition to Overdue when `DueDate < Today`
- Prohibition of new rentals if equipment is not in Good or New condition

### Stock Entity
Manages inventory levels across locations:
- `StockId`: Unique identifier
- `EquipmentId`: Reference to item
- `LocationId`: Venue or storage location
- `CurrentQuantity`, `ReorderThreshold`
- `Status`: InStock, LowStock, OutOfStock

Stock levels are adjusted during equipment checkout, return, procurement, or damage reporting.

### PurchaseOrder Entity
Handles procurement workflow:
- `PurchaseOrderId`: Unique identifier
- `Vendor`, `OrderDate`, `ExpectedDeliveryDate`
- `Items`: Collection of PurchaseOrderItem (EquipmentId, Quantity, UnitCost)
- `Status`: Draft, Submitted, Received, Cancelled

Automated reorder triggers occur when stock falls below `ReorderThreshold`.

```mermaid
classDiagram
class Equipment {
+Guid EquipmentId
+string Name
+string Barcode
+EquipmentCategory Category
+EquipmentCondition Condition
+decimal DailyRentalRate
+int MaxRentalDays
+bool IsAvailable
}
class Rental {
+Guid RentalId
+Guid EquipmentId
+Guid CustomerId
+DateTime CheckoutDate
+DateTime DueDate
+DateTime? ReturnDate
+RentalStatus Status
+decimal TotalCharge
+bool LateFeeApplied
}
class Stock {
+Guid StockId
+Guid EquipmentId
+Guid LocationId
+int CurrentQuantity
+int ReorderThreshold
+StockStatus Status
}
class PurchaseOrder {
+Guid PurchaseOrderId
+string Vendor
+DateTime OrderDate
+DateTime ExpectedDeliveryDate
+PurchaseOrderStatus Status
}
class PurchaseOrderItem {
+Guid ItemId
+Guid PurchaseOrderId
+Guid EquipmentId
+int Quantity
+decimal UnitCost
}
Equipment --> Rental : "1 to many"
Equipment --> Stock : "1 to 1 per location"
Equipment --> PurchaseOrderItem : "included in"
PurchaseOrder --> PurchaseOrderItem : "contains"
Rental --> Customer : "linked to"
Stock --> Venue : "located at"
```

**Diagram sources**
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L5-L30)
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs#L5-L40)
- [StockDtos.cs](file://backend/CMS.Application/DTOs/StockDtos.cs#L10-L25)
- [PurchaseOrder.cs](file://backend/CMS.Core/Entities/PurchaseOrder.cs#L5-L35)

**Section sources**
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L1-L50)
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs#L1-L60)
- [PurchaseOrder.cs](file://backend/CMS.Core/Entities/PurchaseOrder.cs#L1-L40)

## API Endpoints

The backend exposes RESTful endpoints for full lifecycle management of inventory and rental operations.

### Equipment Management
- `GET /api/equipment` – List all equipment with availability and condition
- `GET /api/equipment/{id}` – Retrieve detailed equipment information
- `POST /api/equipment` – Create new equipment entry
- `PUT /api/equipment/{id}` – Update equipment details
- `PATCH /api/equipment/{id}/condition` – Update condition status

### Rental Operations
- `POST /api/rentals/checkout` – Initiate equipment rental
  - Validates availability and customer eligibility
  - Calculates due date based on `MaxRentalDays`
  - Reserves equipment via locking mechanism
- `POST /api/rentals/return` – Process equipment return
  - Updates return date and condition
  - Calculates late fees if applicable
  - Releases reservation lock
- `GET /api/rentals/active` – List currently checked-out rentals
- `GET /api/rentals/customer/{customerId}` – View customer rental history

### Stock Management
- `GET /api/stock` – View current inventory levels
- `PUT /api/stock/{id}/adjust` – Manual stock adjustment (e.g., loss, damage)
- `POST /api/stock/count` – Record physical inventory count
- `GET /api/stock/alerts` – Retrieve low-stock and reorder recommendations

### Purchase Order Management
- `POST /api/purchaseorders` – Create new purchase order
- `PUT /api/purchaseorders/{id}/submit` – Submit draft order to vendor
- `PUT /api/purchaseorders/{id}/receive` – Mark order as received, update stock
- `GET /api/purchaseorders/pending` – List outstanding orders

```mermaid
sequenceDiagram
participant Frontend
participant RentalsController
participant EquipmentService
participant StockService
participant PaymentService
Frontend->>RentalsController : POST /api/rentals/checkout
RentalsController->>EquipmentService : ValidateEquipmentAvailable(id)
EquipmentService-->>RentalsController : Success
RentalsController->>StockService : ReserveEquipment(id)
StockService-->>RentalsController : Lock Acquired
RentalsController->>PaymentService : PreauthorizeCharge(customer, amount)
PaymentService-->>RentalsController : Authorization ID
RentalsController->>RentalsController : CalculateDueDate(maxDays)
RentalsController->>RentalsController : CreateRentalRecord()
RentalsController-->>Frontend : Rental Confirmation
```

**Diagram sources**
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs#L25-L80)
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs#L15-L40)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L30-L50)
- [PurchaseOrdersController.cs](file://backend/CMS.API/Controllers/PurchaseOrdersController.cs#L20-L60)

**Section sources**
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs#L1-L100)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L1-L70)

## Frontend Components

The frontend provides intuitive interfaces for inventory operations, leveraging barcode scanning, real-time analytics, and transaction workflows.

### Barcode Scanner Integration
The `BarcodeScanner.tsx` component enables rapid equipment identification using device cameras or external scanners. It integrates with the `inventoryService` to:
- Validate scanned barcodes against active equipment
- Trigger immediate equipment lookup
- Support batch scanning for inventory counts

### Rental Transaction Workflow
The `NewRental.tsx` form guides staff through the checkout process:
1. Scan customer membership card
2. Scan equipment barcode(s)
3. Display rental summary with due date and charges
4. Confirm and process pre-authorization
5. Print rental receipt with QR code

The `ReturnEquipment.tsx` component handles returns:
- Scans equipment to identify rental
- Captures condition assessment
- Applies late fees automatically
- Updates customer balance

### Inventory Analytics Dashboard
The `InventoryAnalytics.tsx` component visualizes key metrics:
- Stock levels by category and location
- Rental utilization rates
- Maintenance backlog
- Procurement pipeline
- Low-stock alerts with reorder recommendations

Charts include trend lines for rental demand forecasting and seasonal patterns.

```mermaid
flowchart TD
A["Start Rental"] --> B["Scan Customer ID"]
B --> C["Scan Equipment Barcode"]
C --> D["Validate Availability & Condition"]
D --> E{"All Items Available?"}
E --> |No| F["Show Unavailable Items"]
E --> |Yes| G["Calculate Due Date & Total"]
G --> H["Process Payment Pre-auth"]
H --> I["Generate Rental Receipt"]
I --> J["Update Stock Reservation"]
J --> K["Complete Transaction"]
L["Process Return"] --> M["Scan Equipment Barcode"]
M --> N["Find Active Rental"]
N --> O["Assess Condition"]
O --> P["Calculate Late Fees"]
P --> Q["Update Customer Balance"]
Q --> R["Release Stock Lock"]
R --> S["Complete Return"]
```

**Diagram sources**
- [BarcodeScanner.tsx](file://frontend/src/components/Inventory/BarcodeScanner.tsx#L10-L60)
- [NewRental.tsx](file://frontend/src/components/Inventory/NewRental.tsx#L15-L80)
- [ReturnEquipment.tsx](file://frontend/src/components/Inventory/ReturnEquipment.tsx#L20-L70)
- [InventoryAnalytics.tsx](file://frontend/src/components/Inventory/InventoryAnalytics.tsx#L25-L90)

**Section sources**
- [BarcodeScanner.tsx](file://frontend/src/components/Inventory/BarcodeScanner.tsx#L1-L100)
- [NewRental.tsx](file://frontend/src/components/Inventory/NewRental.tsx#L1-L120)

## Integration with Payment, Booking, and CRM

The Inventory & Equipment module integrates tightly with other core systems to ensure data consistency and streamline operations.

### Payment Integration
- On checkout: Pre-authorization via `PaymentService` using customer's stored payment method
- On return: Final charge calculation and capture, including late fees
- Balance updates reflected in customer account for unified billing
- Refunds processed through centralized `RefundProcessing` interface

### Booking System Integration
- Equipment rentals can be bundled with court bookings
- Booking confirmation includes optional equipment add-ons
- Rental due dates aligned with booking duration for tournament packages
- Shared calendar view shows both court and equipment reservations

### CRM Integration
- Customer equipment history tracked in `CustomerProfile`
- Rental frequency and preferences used for loyalty scoring
- Damage incidents recorded in customer behavior log
- Automated follow-ups for overdue equipment via `CommunicationCenter`
- RFM analysis incorporates rental spend for segmentation

```mermaid
graph TB
subgraph "Inventory & Equipment"
A[Equipment]
B[Rental]
C[Stock]
end
subgraph "External Modules"
D[Payment]
E[Booking]
F[CRM]
end
A --> D: Pre-auth on checkout
B --> D: Final charge on return
B --> E: Linked to booking ID
C --> E: Availability check
B --> F: Rental history
A --> F: Usage patterns
B --> F: Late return alerts
C --> F: Low-stock notifications
```

**Diagram sources**
- [inventoryService.ts](file://frontend/src/services/inventoryService.ts#L15-L50)
- [paymentService.ts](file://frontend/src/services/paymentService.ts#L20-L60)
- [crmService.ts](file://frontend/src/services/crmService.ts#L10-L40)

**Section sources**
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs#L45-L90)
- [CustomerDtos.cs](file://backend/CMS.Application/DTOs/CustomerDtos.cs#L5-L20)

## Maintenance Scheduling and Stock Alerts

The system proactively manages equipment lifecycle through automated workflows.

### Equipment Maintenance Scheduling
- `EquipmentMaintenanceController` manages service intervals
- Scheduled maintenance based on usage cycles or time-based triggers
- Equipment automatically marked as Unavailable during service
- Technicians update condition post-maintenance
- Maintenance history stored for audit and warranty claims

Workflow:
1. System detects equipment due for service
2. Creates maintenance task in `MaintenanceSchedule.tsx`
3. Notifies manager via dashboard alert
4. Technician completes work and updates status
5. Equipment returned to available pool

### Stock Alert Workflow
- Real-time monitoring of `CurrentQuantity` vs `ReorderThreshold`
- When threshold breached:
  - Alert generated in `StockAlerts.tsx`
  - Recommended reorder quantity calculated
  - Purchase order draft auto-created
  - Manager notified via email and dashboard
- Alerts categorized by urgency: Warning (below threshold), Critical (zero stock)

```mermaid
stateDiagram-v2
[*] --> Monitoring
Monitoring --> MaintenanceDue : "Usage threshold reached"
Monitoring --> StockLow : "Quantity ≤ ReorderThreshold"
MaintenanceDue --> ServiceScheduled : "Task created"
ServiceScheduled --> InService : "Technician assigned"
InService --> Available : "Service completed"
StockLow --> ReorderPending : "PO draft created"
ReorderPending --> StockReceived : "PO received"
StockReceived --> Monitoring : "Inventory updated"
```

**Diagram sources**
- [EquipmentMaintenanceController.cs](file://backend/CMS.API/Controllers/EquipmentMaintenanceController.cs#L10-L40)
- [StockAlerts.tsx](file://frontend/src/components/Inventory/StockAlerts.tsx#L15-L50)
- [MaintenanceSchedule.tsx](file://frontend/src/components/Inventory/MaintenanceSchedule.tsx#L20-L60)

**Section sources**
- [EquipmentMaintenanceController.cs](file://backend/CMS.API/Controllers/EquipmentMaintenanceController.cs#L1-L70)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L80-L100)

## Concurrency Control and Reservation Locking

To prevent double-booking of equipment, the system implements a reservation locking mechanism.

### Problem: Concurrent Rental Conflicts
Multiple staff members attempting to rent the same equipment simultaneously could result in over-allocation.

### Solution: Optimistic Locking with Redis
- When checkout initiated, `StockService` attempts to acquire distributed lock via Redis
- Lock key: `equipment:{id}:lock`
- TTL: 5 minutes (prevents orphaned locks)
- If lock acquired:
  - Equipment marked as reserved
  - Rental transaction proceeds
- If lock unavailable:
  - Immediate feedback to user: "Equipment being processed"
  - Option to wait or select alternative

### Database Constraints
- Unique constraint on `Rental` table for `EquipmentId` where `Status = CheckedOut`
- Prevents duplicate active rentals at data layer
- Combined with application-level locking for defense in depth

```mermaid
sequenceDiagram
participant StaffA
participant StaffB
participant StockService
participant Redis
StaffA->>StockService : Request Checkout (Eq : 123)
StockService->>Redis : SET equipment : 123 : lock EX 300 NX
Redis-->>StockService : OK (Lock Acquired)
StockService->>StaffA : Proceed with Checkout
StaffB->>StockService : Request Checkout (Eq : 123)
StockService->>Redis : SET equipment : 123 : lock EX 300 NX
Redis-->>StockService : Null (Lock Exists)
StockService->>StaffB : "Equipment in use - try again later"
```

**Diagram sources**
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L100-L150)
- [StockService.cs](file://backend/CMS.Application/Services/StockService.cs#L20-L80)

**Section sources**
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L90-L160)

## Troubleshooting Common Issues

### Issue: Equipment Shows as Available but Cannot Be Rented
**Cause**: Orphaned reservation lock from failed transaction  
**Solution**: Use admin tool to clear Redis lock or wait for TTL expiration

### Issue: Stock Count Discrepancy
**Cause**: Manual adjustments not recorded or scanning errors  
**Solution**: Run physical inventory count using `InventoryCount.tsx` and reconcile

### Issue: Late Fees Not Applied on Return
**Cause**: System clock mismatch or timezone configuration  
**Solution**: Verify server timezone and sync with payment gateway

### Issue: Purchase Order Received but Stock Not Updated
**Cause**: Failed background job or validation error  
**Solution**: Check application logs and retry receive operation

### Issue: Barcode Scanner Not Recognizing Codes
**Cause**: Poor lighting, damaged barcode, or camera focus  
**Solution**: Clean lens, improve lighting, or re-print barcode label

## Conclusion

The Inventory & Equipment module provides a comprehensive solution for managing physical assets with robust domain modeling, secure API endpoints, intuitive frontend interfaces, and deep integration with payment, booking, and CRM systems. Key strengths include automated stock alerts, maintenance scheduling, and concurrency control through distributed locking. The system ensures accurate inventory tracking, prevents overbooking, and enhances customer experience through seamless rental transactions and personalized service based on equipment usage history.