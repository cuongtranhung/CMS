# Inventory API

<cite>
**Referenced Files in This Document**   
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs)
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs)
- [PurchaseOrdersController.cs](file://backend/CMS.API/Controllers/PurchaseOrdersController.cs)
- [EquipmentDtos.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs)
- [StockDtos.cs](file://backend/CMS.Application/DTOs/StockDtos.cs)
- [RentalDtos.cs](file://backend/CMS.Application/DTOs/RentalDtos.cs)
- [PurchaseOrderDtos.cs](file://backend/CMS.Application/DTOs/PurchaseOrderDtos.cs)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs)
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs)
- [PurchaseOrder.cs](file://backend/CMS.Core/Entities/PurchaseOrder.cs)
- [PurchaseOrderItem.cs](file://backend/CMS.Core/Entities/PurchaseOrderItem.cs)
- [EquipmentCondition.cs](file://backend/CMS.Core/Enums/EquipmentCondition.cs)
- [RentalStatus.cs](file://backend/CMS.Core/Enums/RentalStatus.cs)
- [StockStatus.cs](file://backend/CMS.Core/Enums/StockStatus.cs)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Equipment Management](#equipment-management)
3. [Stock Tracking](#stock-tracking)
4. [Rental Operations](#rental-operations)
5. [Purchase Orders](#purchase-orders)
6. [Data Models](#data-models)
7. [Integration with Frontend Components](#integration-with-frontend-components)
8. [Performance Considerations](#performance-considerations)

## Introduction
The Inventory API provides comprehensive functionality for managing equipment, stock levels, rental operations, and purchase orders within a sports facility management system. The API supports barcode-based inventory operations and integrates with POS systems for retail transactions. It enables equipment registration, condition tracking, maintenance scheduling, rental lifecycle management, low-stock alerts, vendor management, and inventory reconciliation.

**Section sources**
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs#L1-L435)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L1-L442)
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs#L1-L388)
- [PurchaseOrdersController.cs](file://backend/CMS.API/Controllers/PurchaseOrdersController.cs#L1-L254)

## Equipment Management
The Equipment Management API enables full lifecycle management of sports equipment including rackets, balls, shoes, and apparel. Equipment can be registered in a three-step process (Info, Pricing, QR/Photos) and tracked via barcode or QR code.

### Equipment Endpoints
- `GET /api/Equipment` - Retrieve all equipment with filtering by category, condition, and availability
- `GET /api/Equipment/{id}` - Get detailed equipment information including rental history and maintenance records
- `GET /api/Equipment/by-category/{category}` - Retrieve equipment by category (Rackets, Balls, Shoes, etc.)
- `GET /api/Equipment/available` - Get equipment available for rental
- `POST /api/Equipment` - Create new equipment
- `PUT /api/Equipment/{id}` - Update equipment details
- `DELETE /api/Equipment/{id}` - Delete equipment

```mermaid
sequenceDiagram
participant Frontend as EquipmentCatalog
participant API as EquipmentController
participant DB as Database
Frontend->>API : GET /api/Equipment?category=Rackets
API->>DB : Query Equipment table
DB-->>API : Return filtered equipment
API-->>Frontend : 200 OK with EquipmentDto[]
Frontend->>API : POST /api/Equipment
API->>DB : Insert new Equipment record
DB-->>API : Confirm creation
API-->>Frontend : 201 Created with EquipmentDto
```

**Diagram sources**
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs#L27-L434)
- [Equipment.cs](file://backend/CMS.Core/Entities/Equipment.cs#L1-L35)

**Section sources**
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs#L1-L435)
- [EquipmentDtos.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs#L1-L108)

## Stock Tracking
The Stock Tracking API provides real-time monitoring of inventory levels, automated alerts for low stock, and tools for inventory reconciliation. It supports physical stock counts and variance analysis.

### Stock Endpoints
- `GET /api/Stock` - Retrieve stock list with filtering by category and status
- `GET /api/Stock/{id}` - Get detailed stock information
- `PUT /api/Stock/{id}` - Update stock quantity
- `GET /api/Stock/alerts` - Retrieve stock alerts (low stock, out of stock)
- `POST /api/Stock/adjustment` - Adjust stock quantity with reason
- `GET /api/Stock/valuation` - Get total stock valuation
- `GET /api/Stock/turnover` - Get stock turnover rate
- `POST /api/Stock/count` - Perform physical stock count

```mermaid
flowchart TD
A[Start Stock Update] --> B{Stock Quantity > MinLevel?}
B --> |Yes| C[Status: InStock]
B --> |No| D{Stock Quantity > 0?}
D --> |Yes| E[Status: LowStock]
D --> |No| F[Status: OutOfStock]
C --> G[Update LastRestocked]
E --> G
F --> G
G --> H[Save to Database]
```

**Diagram sources**
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L26-L441)
- [StockDtos.cs](file://backend/CMS.Application/DTOs/StockDtos.cs#L1-L110)

**Section sources**
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L1-L442)
- [StockDtos.cs](file://backend/CMS.Application/DTOs/StockDtos.cs#L1-L110)

## Rental Operations
The Rental Operations API manages the complete rental lifecycle including creation, check-out, check-in, extensions, and late fee calculations. Rentals require a deposit equal to twice the rental price.

### Rental Endpoints
- `GET /api/Rentals` - Retrieve all rentals with filtering
- `GET /api/Rentals/{id}` - Get rental details
- `GET /api/Rentals/active` - Get active rentals (38 items)
- `GET /api/Rentals/overdue` - Get overdue rentals (5 alerts)
- `POST /api/Rentals` - Create new rental with multi-item cart
- `PUT /api/Rentals/{id}/return` - Return equipment with condition check
- `POST /api/Rentals/{id}/extend` - Extend rental period

```mermaid
sequenceDiagram
participant Frontend as NewRental
participant API as RentalsController
participant DB as Database
Frontend->>API : POST /api/Rentals
API->>DB : Create Rental record
API->>DB : Update Equipment status
DB-->>API : Confirm creation
API-->>Frontend : 201 Created with RentalDto
Frontend->>API : PUT /api/Rentals/{id}/return
API->>API : Calculate late fee
API->>DB : Update Rental status to Returned
API->>DB : Update Equipment condition
DB-->>API : Confirm return
API-->>Frontend : 200 OK with updated RentalDto
```

**Diagram sources**
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs#L27-L387)
- [Rental.cs](file://backend/CMS.Core/Entities/Rental.cs#L1-L29)

**Section sources**
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs#L1-L388)
- [RentalDtos.cs](file://backend/CMS.Application/DTOs/RentalDtos.cs#L1-L82)

## Purchase Orders
The Purchase Orders API manages procurement from vendors, including order creation, delivery receipt, quality checks, and inventory reconciliation. VAT is calculated at 10% of subtotal.

### Purchase Order Endpoints
- `GET /api/PurchaseOrders` - Retrieve all purchase orders with filtering
- `POST /api/PurchaseOrders` - Create new purchase order
- `POST /api/PurchaseOrders/{id}/receive` - Receive goods and perform quality check

```mermaid
sequenceDiagram
participant Frontend as PurchaseOrder
participant API as PurchaseOrdersController
participant DB as Database
Frontend->>API : POST /api/PurchaseOrders
API->>API : Calculate VAT (10%)
API->>API : Generate PO number
API->>DB : Create PurchaseOrder record
DB-->>API : Confirm creation
API-->>Frontend : 201 Created with PurchaseOrderDto
Frontend->>API : POST /api/PurchaseOrders/{id}/receive
API->>API : Check quantity variance
API->>DB : Update PurchaseOrder status
API->>DB : Update Stock quantities
DB-->>API : Confirm receipt
API-->>Frontend : 200 OK with updated PurchaseOrderDto
```

**Diagram sources**
- [PurchaseOrdersController.cs](file://backend/CMS.API/Controllers/PurchaseOrdersController.cs#L25-L253)
- [PurchaseOrder.cs](file://backend/CMS.Core/Entities/PurchaseOrder.cs#L1-L26)

**Section sources**
- [PurchaseOrdersController.cs](file://backend/CMS.API/Controllers/PurchaseOrdersController.cs#L1-L254)
- [PurchaseOrderDtos.cs](file://backend/CMS.Application/DTOs/PurchaseOrderDtos.cs#L1-L83)

## Data Models
This section defines the core data transfer objects used throughout the Inventory API.

### EquipmentDto
```mermaid
classDiagram
class EquipmentDto {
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
```

**Diagram sources**
- [EquipmentDtos.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs#L8-L32)

### StockDto
```mermaid
classDiagram
class StockDto {
+Guid EquipmentId
+string EquipmentName
+EquipmentCategory Category
+int CurrentStock
+int MinStockLevel
+int MaxStockLevel
+StockStatus Status
+decimal UnitValue
+decimal TotalValue
+DateTime LastRestocked
}
```

**Diagram sources**
- [StockDtos.cs](file://backend/CMS.Application/DTOs/StockDtos.cs#L8-L20)

### RentalDto
```mermaid
classDiagram
class RentalDto {
+Guid Id
+Guid CustomerId
+string CustomerName
+Guid EquipmentId
+string EquipmentName
+DateTime RentalDate
+DateTime ExpectedReturnDate
+DateTime? ActualReturnDate
+RentalStatus Status
+decimal RentalPrice
+decimal DepositAmount
+decimal? LateFee
+EquipmentCondition ConditionAtRental
+EquipmentCondition? ConditionAtReturn
+string? Notes
+Guid VenueId
+DateTime CreatedAt
}
```

**Diagram sources**
- [RentalDtos.cs](file://backend/CMS.Application/DTOs/RentalDtos.cs#L8-L27)

### Enumeration Definitions
```mermaid
classDiagram
class EquipmentCondition {
<<enumeration>>
New = 0
Good = 1
Fair = 2
Damaged = 3
Retired = 4
}
class RentalStatus {
<<enumeration>>
Active = 0
Returned = 1
Overdue = 2
Lost = 3
}
class StockStatus {
<<enumeration>>
InStock = 0
LowStock = 1
OutOfStock = 2
OnOrder = 3
}
```

**Diagram sources**
- [EquipmentCondition.cs](file://backend/CMS.Core/Enums/EquipmentCondition.cs#L6-L13)
- [RentalStatus.cs](file://backend/CMS.Core/Enums/RentalStatus.cs#L6-L12)
- [StockStatus.cs](file://backend/CMS.Core/Enums/StockStatus.cs#L6-L12)

**Section sources**
- [EquipmentDtos.cs](file://backend/CMS.Application/DTOs/EquipmentDtos.cs#L1-L108)
- [StockDtos.cs](file://backend/CMS.Application/DTOs/StockDtos.cs#L1-L110)
- [RentalDtos.cs](file://backend/CMS.Application/DTOs/RentalDtos.cs#L1-L82)
- [PurchaseOrderDtos.cs](file://backend/CMS.Application/DTOs/PurchaseOrderDtos.cs#L1-L83)

## Integration with Frontend Components
The Inventory API integrates with several frontend components to provide a seamless user experience:

- **EquipmentCatalog**: Uses GET /api/Equipment endpoints to display equipment inventory
- **NewRental**: Uses POST /api/Rentals to create new rentals and GET /api/Equipment/available for equipment selection
- **ReceiveStock**: Uses POST /api/PurchaseOrders/{id}/receive to process incoming shipments and update inventory levels

Barcode scanning is supported through the Barcode property in EquipmentDto, enabling POS integration for retail sales and equipment check-out/check-in operations.

**Section sources**
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs#L27-L434)
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs#L239-L277)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L147-L173)

## Performance Considerations
The Inventory API is designed to handle high-volume retail transactions with the following performance characteristics:

- **Caching Strategy**: Equipment and stock data are cached to reduce database load during peak hours
- **Batch Operations**: Stock count and adjustment operations support batch processing
- **Indexing**: Database indexes on frequently queried fields (Equipment.Category, Rental.Status, Stock.Status)
- **Pagination**: Large result sets are automatically paginated
- **Asynchronous Processing**: Long-running operations (inventory valuation, turnover calculation) use async methods
- **Connection Pooling**: Database connections are pooled to handle concurrent transactions

For optimal performance in high-volume scenarios, clients should:
- Use filtering parameters to minimize payload size
- Implement client-side caching for frequently accessed data
- Batch multiple stock adjustments in a single request
- Use barcode scanning to reduce data entry time

**Section sources**
- [EquipmentController.cs](file://backend/CMS.API/Controllers/EquipmentController.cs#L31-L33)
- [StockController.cs](file://backend/CMS.API/Controllers/StockController.cs#L32-L33)
- [RentalsController.cs](file://backend/CMS.API/Controllers/RentalsController.cs#L31-L32)
- [PurchaseOrdersController.cs](file://backend/CMS.API/Controllers/PurchaseOrdersController.cs#L32-L33)