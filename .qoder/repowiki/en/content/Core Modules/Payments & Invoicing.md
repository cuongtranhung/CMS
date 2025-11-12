# Payments & Invoicing

<cite>
**Referenced Files in This Document**   
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs)
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [PaymentDtos.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs)
- [InvoiceDtos.cs](file://backend/CMS.Application/DTOs/InvoiceDtos.cs)
- [DebtDtos.cs](file://backend/CMS.Application/DTOs/DebtDtos.cs)
- [paymentService.ts](file://frontend/src/services/paymentService.ts)
- [PaymentDashboard.tsx](file://frontend/src/pages/Payments/PaymentDashboard.tsx)
- [TransactionList.tsx](file://frontend/src/pages/Payments/TransactionList.tsx)
- [InvoiceList.tsx](file://frontend/src/pages/Payments/InvoiceList.tsx)
- [RefundProcessing.tsx](file://frontend/src/pages/Payments/RefundProcessing.tsx)
- [DebtManagement.tsx](file://frontend/src/pages/Payments/DebtManagement.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Domain Model](#domain-model)
3. [Payment Processing](#payment-processing)
4. [Invoice Management](#invoice-management)
5. [Refund Handling](#refund-handling)
6. [Debt Management](#debt-management)
7. [API Endpoints](#api-endpoints)
8. [Frontend Components](#frontend-components)
9. [Integration with Other Modules](#integration-with-other-modules)
10. [Multi-Gateway Payment Processing](#multi-gateway-payment-processing)
11. [Invoice Templating](#invoice-templating)
12. [Common Issues and Solutions](#common-issues-and-solutions)

## Introduction
The Payments & Invoicing module provides a comprehensive system for managing financial transactions within the CMS platform. This module handles payment processing, invoice generation, refund handling, and debt management, serving as the financial backbone of the system. It integrates with various business modules including Membership, Booking, and Inventory to enable automated billing and revenue recognition. The system supports multiple payment gateways and provides robust reconciliation processes to ensure financial accuracy.

## Domain Model
The domain model for the Payments & Invoicing module consists of four core entities: Payment, Invoice, Refund, and DebtManagement. These entities are interconnected to form a complete financial transaction system.

```mermaid
classDiagram
class Payment {
+Guid Id
+Guid? BookingId
+Guid? InvoiceId
+Guid UserId
+decimal Amount
+PaymentMethod Method
+PaymentStatus Status
+string? TransactionId
+DateTime? PaidAt
+string? Notes
+DateTime CreatedAt
}
class Invoice {
+Guid Id
+string InvoiceNumber
+Guid CustomerId
+DateTime InvoiceDate
+DateTime DueDate
+decimal SubTotal
+decimal VatRate
+decimal VatAmount
+decimal TotalAmount
+decimal PaidAmount
+InvoiceStatus Status
+DateTime? SentAt
+DateTime? PaidAt
}
class Refund {
+Guid Id
+Guid PaymentId
+decimal OriginalAmount
+decimal RefundAmount
+decimal RefundFee
+string Reason
+DateTime? ApprovedAt
+DateTime? ProcessedAt
+string? TransactionId
}
class DebtManagement {
+Guid Id
+Guid CustomerId
+Guid? InvoiceId
+decimal Amount
+decimal PaidAmount
+DateTime DueDate
+DebtStatus Status
+DateTime? LastReminderSent
+int ReminderCount
+string? PaymentPlanId
+int? NumberOfInstallments
+decimal? InstallmentAmount
}
Payment --> Invoice : "1-to-1 optional"
Payment --> Refund : "1-to-many"
Invoice --> Payment : "1-to-many"
DebtManagement --> Invoice : "1-to-1 optional"
DebtManagement --> PaymentReminder : "1-to-many"
```

**Diagram sources**
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)

**Section sources**
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)

### Entity States
Each entity in the domain model has specific states that represent its lifecycle:

#### Payment States
The Payment entity transitions through several states during its lifecycle:

```mermaid
stateDiagram-v2
[*] --> Pending
Pending --> Completed : "Payment successful"
Pending --> Failed : "Payment failed"
Pending --> Cancelled : "Payment cancelled"
Completed --> Refunded : "Refund processed"
Completed --> [*]
Failed --> [*]
Cancelled --> [*]
Refunded --> [*]
```

**Diagram sources**
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs)

#### Invoice States
The Invoice entity follows a workflow from creation to final settlement:

```mermaid
stateDiagram-v2
[*] --> Draft
Draft --> Sent : "Send invoice"
Sent --> Paid : "Full payment received"
Sent --> PartialPaid : "Partial payment received"
Sent --> Overdue : "Payment overdue"
PartialPaid --> Paid : "Balance paid"
PartialPaid --> Overdue : "Remaining amount overdue"
Overdue --> Paid : "Payment received"
Paid --> [*]
Cancelled --> [*]
```

**Diagram sources**
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs)

#### Debt Management States
The DebtManagement entity tracks customer receivables through various stages:

```mermaid
stateDiagram-v2
[*] --> Pending
Pending --> PartialPaid : "Partial payment"
Pending --> Paid : "Full payment"
Pending --> Overdue : "Due date passed"
PartialPaid --> Paid : "Balance paid"
PartialPaid --> Overdue : "Remaining amount overdue"
Overdue --> Paid : "Payment received"
Overdue --> WrittenOff : "Debt written off"
Paid --> [*]
WrittenOff --> [*]
```

**Diagram sources**
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs)

## Payment Processing
The payment processing system handles financial transactions through a structured workflow that ensures data integrity and proper state management.

### Processing Workflow
The payment processing follows a sequence of steps from initiation to completion:

```mermaid
sequenceDiagram
participant Client as "Frontend"
participant API as "PaymentsController"
participant Service as "Payment Service"
participant Gateway as "Payment Gateway"
participant DB as "Database"
Client->>API : CreatePaymentDto (POST /api/payments)
API->>Service : Validate payment data
Service->>Gateway : Process payment
Gateway-->>Service : Payment result
Service->>DB : Save payment record
DB-->>Service : Confirmation
Service-->>API : PaymentDto with status
API-->>Client : ApiResponse with payment details
alt Payment successful
Service->>Service : Update related entities
Service->>DB : Update invoice status if applicable
end
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [PaymentDtos.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs)

### Reconciliation Process
The system implements a reconciliation process to ensure financial accuracy and handle discrepancies:

```mermaid
flowchart TD
A[Start Payment Reconciliation] --> B{Payment exists in system?}
B --> |No| C[Create new payment record]
B --> |Yes| D{Status matches gateway?}
D --> |No| E[Update status and notify]
D --> |Yes| F[Verify amounts match]
F --> |No| G[Flag for manual review]
F --> |Yes| H{Payment linked to invoice?}
H --> |Yes| I[Update invoice balance]
H --> |No| J[Mark as miscellaneous payment]
I --> K[Check if invoice now paid]
K --> |Yes| L[Update invoice status to Paid]
K --> |No| M[Update partial payment status]
L --> N[Send payment confirmation]
M --> N
J --> N
N --> O[End Reconciliation]
G --> O
C --> O
E --> O
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [PaymentDtos.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs)

## Invoice Management
The invoice management system handles the creation, tracking, and settlement of customer invoices.

### Invoice Lifecycle
The invoice lifecycle follows a structured process from creation to final settlement:

```mermaid
sequenceDiagram
participant Client as "Frontend"
participant API as "InvoicesController"
participant Service as "Invoice Service"
participant DB as "Database"
participant Email as "Email Service"
Client->>API : CreateInvoiceDto (POST /api/invoices)
API->>Service : Validate invoice data
Service->>DB : Create invoice record
DB-->>Service : Invoice with ID
Service-->>API : InvoiceDto
API-->>Client : ApiResponse with invoice details
Client->>API : SendInvoiceDto (POST /api/invoices/{id}/send)
API->>Service : Generate invoice PDF
Service->>Email : Send email with attachment
Email-->>Service : Send confirmation
Service->>DB : Update SentAt timestamp
DB-->>Service : Confirmation
Service-->>API : Send result
API-->>Client : ApiResponse with send details
Client->>API : MarkInvoicePaidDto (POST /api/invoices/{id}/mark-paid)
API->>Service : Validate payment
Service->>DB : Update invoice status to Paid
DB-->>Service : Updated invoice
Service-->>API : Updated InvoiceDto
API-->>Client : ApiResponse with updated invoice
```

**Diagram sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [InvoiceDtos.cs](file://backend/CMS.Application/DTOs/InvoiceDtos.cs)

### Invoice Generation Process
The invoice generation process automates billing based on business activities:

```mermaid
flowchart TD
A[Trigger Invoice Generation] --> B{Source of invoice?}
B --> |Booking| C[Retrieve booking details]
B --> |Membership| D[Retrieve membership plan]
B --> |Retail Sale| E[Retrieve sale items]
C --> F[Calculate charges]
D --> F
E --> F
F --> G[Apply taxes and discounts]
G --> H[Generate invoice number]
H --> I[Create invoice record]
I --> J[Add line items]
J --> K[Save to database]
K --> L[Return invoice details]
L --> M[End process]
```

**Diagram sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)

**Section sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [InvoiceDtos.cs](file://backend/CMS.Application/DTOs/InvoiceDtos.cs)

## Refund Handling
The refund handling system manages the process of returning funds to customers while maintaining financial integrity.

### Refund Workflow
The refund process follows a structured approval and processing workflow:

```mermaid
sequenceDiagram
participant Client as "Frontend"
participant API as "PaymentsController"
participant Service as "Refund Service"
participant Gateway as "Payment Gateway"
participant DB as "Database"
Client->>API : RefundDto (POST /api/payments/{id}/refund)
API->>Service : Validate refund eligibility
Service->>Service : Calculate refund amount and fee
Service->>Gateway : Process refund
Gateway-->>Service : Refund result
Service->>DB : Create refund record
DB-->>Service : Confirmation
Service->>DB : Update payment status to Refunded
DB-->>Service : Confirmation
Service-->>API : RefundResultDto
API-->>Client : ApiResponse with refund details
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)

### Refund Validation Process
The system implements strict validation to prevent unauthorized or erroneous refunds:

```mermaid
flowchart TD
A[Start Refund Request] --> B{Payment exists?}
B --> |No| C[Reject: Payment not found]
B --> |Yes| D{Payment status is Completed?}
D --> |No| E[Reject: Payment not completed]
D --> |Yes| F{Refund amount <= payment amount?}
F --> |No| G[Reject: Amount exceeds payment]
F --> |Yes| H{Total refunds < payment amount?}
H --> |No| I[Reject: Already fully refunded]
H --> |Yes| J[Calculate refund fee]
J --> K[Create refund record]
K --> L[Process gateway refund]
L --> M{Gateway successful?}
M --> |No| N[Log error, keep refund record]
M --> |Yes| O[Update payment status]
N --> P[Notify administrator]
O --> P
P --> Q[End process]
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)
- [PaymentDtos.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs)

## Debt Management
The debt management system tracks customer receivables and facilitates collections.

### Debt Collection Workflow
The debt collection process follows a structured approach to manage overdue accounts:

```mermaid
sequenceDiagram
participant System as "Scheduled Job"
participant Service as "Debt Service"
participant DB as "Database"
participant Communication as "Communication Service"
System->>Service : Check overdue invoices
Service->>DB : Query invoices with DueDate < today and PaidAmount < TotalAmount
DB-->>Service : List of overdue invoices
Service->>Service : Group by customer
Service->>DB : Retrieve existing debt records
loop For each customer with overdue invoices
Service->>Service : Calculate total debt amount
Service->>Service : Determine days overdue
alt Debt record exists
Service->>DB : Update existing debt record
else No debt record
Service->>DB : Create new debt record
end
Service->>Communication : Send payment reminder
Communication-->>Service : Send confirmation
Service->>DB : Update last reminder timestamp
end
Service-->>System : Processing complete
```

**Diagram sources**
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)
- [DebtDtos.cs](file://backend/CMS.Application/DTOs/DebtDtos.cs)

### Payment Plan Management
The system supports installment plans for large debts:

```mermaid
flowchart TD
A[Customer requests payment plan] --> B{Debt amount eligible?}
B --> |No| C[Reject: Amount too small]
B --> |Yes| D[Propose installment options]
D --> E{Customer accepts?}
E --> |No| F[End process]
E --> |Yes| G[Create payment plan record]
G --> H[Generate installment schedule]
H --> I[Update debt record with plan ID]
I --> J[Set up automated reminders]
J --> K[Monitor payments]
K --> L{All installments paid?}
L --> |No| M[Continue monitoring]
L --> |Yes| N[Update debt status to Paid]
M --> K
N --> O[End process]
```

**Diagram sources**
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)
- [DebtDtos.cs](file://backend/CMS.Application/DTOs/DebtDtos.cs)

**Section sources**
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)
- [DebtDtos.cs](file://backend/CMS.Application/DTOs/DebtDtos.cs)

## API Endpoints
The Payments & Invoicing module exposes a comprehensive set of API endpoints for managing financial transactions.

### Payment Endpoints
The payment API provides endpoints for creating, retrieving, and managing payments:

```mermaid
erDiagram
PAYMENT_API ||--o{ PAYMENT : "has"
PAYMENT_API ||--o{ REFUND : "processes"
PAYMENT_API {
string BasePath "api/payments"
string Method "HTTP Method"
string Endpoint "Endpoint"
string Description "Description"
}
PAYMENT {
string Method "POST"
string Endpoint "/api/payments"
string Description "Create a new payment"
}
PAYMENT {
string Method "GET"
string Endpoint "/api/payments"
string Description "Get list of payments with filters"
}
PAYMENT {
string Method "GET"
string Endpoint "/api/payments/{id}"
string Description "Get payment by ID"
}
PAYMENT {
string Method "GET"
string Endpoint "/api/payments/by-booking/{bookingId}"
string Description "Get payments by booking ID"
}
PAYMENT {
string Method "GET"
string Endpoint "/api/payments/by-user/{userId}"
string Description "Get payments by user ID"
}
PAYMENT {
string Method "GET"
string Endpoint "/api/payments/pending"
string Description "Get pending payments"
}
PAYMENT {
string Method "GET"
string Endpoint "/api/payments/statistics"
string Description "Get payment statistics"
}
PAYMENT {
string Method "POST"
string Endpoint "/api/payments/{id}/refund"
string Description "Process refund for payment"
}
PAYMENT {
string Method "POST"
string Endpoint "/api/payments/{id}/cancel"
string Description "Cancel a payment"
}
PAYMENT {
string Method "POST"
string Endpoint "/api/payments/bulk"
string Description "Process bulk payments"
}
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)

### Invoice Endpoints
The invoice API provides endpoints for managing customer invoices:

```mermaid
erDiagram
INVOICE_API ||--o{ INVOICE : "manages"
INVOICE_API ||--o{ INVOICE_ITEM : "contains"
INVOICE_API {
string BasePath "api/invoices"
string Method "HTTP Method"
string Endpoint "Endpoint"
string Description "Description"
}
INVOICE {
string Method "GET"
string Endpoint "/api/invoices"
string Description "Get list of invoices with filters"
}
INVOICE {
string Method "GET"
string Endpoint "/api/invoices/{id}"
string Description "Get invoice by ID with line items"
}
INVOICE {
string Method "GET"
string Endpoint "/api/invoices/by-customer/{customerId}"
string Description "Get invoices by customer ID"
}
INVOICE {
string Method "POST"
string Endpoint "/api/invoices"
string Description "Create a new invoice"
}
INVOICE {
string Method "PUT"
string Endpoint "/api/invoices/{id}"
string Description "Update an existing invoice"
}
INVOICE {
string Method "POST"
string Endpoint "/api/invoices/{id}/send"
string Description "Send invoice via email"
}
INVOICE {
string Method "POST"
string Endpoint "/api/invoices/{id}/mark-paid"
string Description "Mark invoice as paid"
}
INVOICE {
string Method "GET"
string Endpoint "/api/invoices/{id}/pdf"
string Description "Download invoice as PDF"
}
```

**Diagram sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)

## Frontend Components
The frontend provides a comprehensive set of components for managing payments and invoices.

### Payment Dashboard
The payment dashboard provides an overview of financial performance:

```mermaid
flowchart TD
A[Payment Dashboard] --> B[Revenue Statistics]
A --> C[Transaction Volume]
A --> D[Payment Method Distribution]
A --> E[Pending Payments]
A --> F[Recent Transactions]
A --> G[Action Buttons]
B --> H[Total Revenue]
B --> I[Revenue Growth]
C --> J[Transaction Count]
C --> K[Success Rate]
D --> L[MoMo]
D --> M[Bank Transfer]
D --> N[Cash]
D --> O[VNPay]
D --> P[ZaloPay]
E --> Q[Amount Overdue]
E --> R[Number of Invoices]
F --> S[Latest 10 Transactions]
G --> T[Process Payment]
G --> U[Export Data]
G --> V[Refresh]
```

**Diagram sources**
- [PaymentDashboard.tsx](file://frontend/src/pages/Payments/PaymentDashboard.tsx)

### Transaction List
The transaction list component enables management of payment records:

```mermaid
flowchart TD
A[Transaction List] --> B[Filter Panel]
A --> C[Statistics Cards]
A --> D[Transaction Table]
A --> E[Bulk Actions]
A --> F[Action Menu]
B --> G[Search]
B --> H[Payment Method]
B --> I[Status]
B --> J[Date Range]
B --> K[Amount Range]
C --> L[Total Revenue]
C --> M[Pending Amount]
C --> N[Successful Transactions]
C --> O[Failed Transactions]
D --> P[Transaction ID]
D --> Q[Customer]
D --> R[Amount]
D --> S[Method]
D --> T[Status]
D --> U[Date]
D --> V[Actions]
E --> W[Export Selected]
E --> X[Print Selected]
E --> Y[Clear Selection]
F --> Z[View Details]
F --> AA[Print]
F --> AB[Refund]
```

**Diagram sources**
- [TransactionList.tsx](file://frontend/src/pages/Payments/TransactionList.tsx)

### Invoice Management
The invoice management components provide comprehensive invoice handling:

```mermaid
flowchart TD
A[Invoice Management] --> B[Invoice List]
A --> C[Invoice Detail]
A --> D[Process Payment]
A --> E[Refund Processing]
A --> F[Debt Management]
B --> G[Filter Options]
B --> H[Invoice Status]
B --> I[Amount Due]
B --> J[Actions]
C --> K[Line Items]
C --> L[Payment History]
C --> M[Customer Details]
D --> N[Payment Methods]
D --> O[Amount Entry]
D --> P[Transaction ID]
E --> Q[Refund Reason]
E --> R[Amount Validation]
E --> S[Approval Process]
F --> T[Overdue Invoices]
F --> U[Payment Reminders]
F --> V[Collection Actions]
```

**Diagram sources**
- [InvoiceList.tsx](file://frontend/src/pages/Payments/InvoiceList.tsx)
- [InvoiceDetail.tsx](file://frontend/src/pages/Payments/InvoiceDetail.tsx)
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx)
- [RefundProcessing.tsx](file://frontend/src/pages/Payments/RefundProcessing.tsx)
- [DebtManagement.tsx](file://frontend/src/pages/Payments/DebtManagement.tsx)

**Section sources**
- [PaymentDashboard.tsx](file://frontend/src/pages/Payments/PaymentDashboard.tsx)
- [TransactionList.tsx](file://frontend/src/pages/Payments/TransactionList.tsx)
- [InvoiceList.tsx](file://frontend/src/pages/Payments/InvoiceList.tsx)

## Integration with Other Modules
The Payments & Invoicing module integrates with various business modules to enable automated financial processes.

### Booking Integration
The system automatically generates invoices for bookings:

```mermaid
sequenceDiagram
participant Booking as "Booking Module"
participant Payment as "Payments Module"
participant Invoice as "Invoices Module"
participant Customer as "Customer"
Booking->>Booking : Create booking
Booking->>Payment : Check payment requirements
alt Payment required immediately
Booking->>Invoice : Create invoice for booking
Invoice-->>Booking : Invoice details
Booking->>Customer : Request payment
Customer->>Payment : Make payment
Payment->>Invoice : Mark invoice as paid
Invoice-->>Booking : Payment confirmation
Booking->>Booking : Confirm booking
else Payment required later
Booking->>Invoice : Create invoice with future due date
Invoice-->>Booking : Invoice details
Booking->>Booking : Confirm booking
Invoice->>Invoice : Send reminder before due date
Invoice->>Customer : Send invoice
Customer->>Payment : Make payment
Payment->>Invoice : Mark invoice as paid
end
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)

### Membership Integration
The system handles recurring payments for membership plans:

```mermaid
sequenceDiagram
participant Membership as "Membership Module"
participant Scheduler as "Scheduled Job"
participant Invoice as "Invoices Module"
participant Payment as "Payments Module"
Scheduler->>Membership : Check renewal dates
Membership->>Membership : Identify memberships due for renewal
Membership->>Invoice : Create renewal invoice
Invoice-->>Membership : Invoice details
Membership->>Membership : Update membership status to "Renewal Pending"
Invoice->>Invoice : Send invoice to member
Invoice->>Payment : Monitor payment status
alt Payment received before grace period
Payment->>Membership : Notify payment received
Membership->>Membership : Extend membership period
Membership->>Membership : Update status to "Active"
else Payment not received
Membership->>Membership : Check grace period
alt Within grace period
Membership->>Invoice : Send reminder
Invoice->>Payment : Continue monitoring
else Grace period expired
Membership->>Membership : Update status to "Expired"
Membership->>Membership : Suspend member privileges
end
end
```

**Diagram sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)

### Inventory Integration
The system handles payments for retail sales and equipment rentals:

```mermaid
flowchart TD
A[Inventory Transaction] --> B{Transaction type?}
B --> |Retail Sale| C[Create sale record]
B --> |Equipment Rental| D[Create rental agreement]
C --> E[Calculate total amount]
D --> E
E --> F[Create invoice]
F --> G[Process payment]
G --> H{Payment method?}
H --> |Online| I[Process through payment gateway]
H --> |Cash| J[Record cash payment]
H --> |Bank Transfer| K[Record transfer details]
I --> L[Wait for confirmation]
J --> M[Update inventory counts]
K --> M
L --> |Confirmed| M
L --> |Failed| N[Notify staff]
M --> O[Update sale/rental status]
O --> P[Generate receipt]
P --> Q[Complete transaction]
```

**Diagram sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)

## Multi-Gateway Payment Processing
The system supports multiple payment gateways to provide flexibility and redundancy.

### Gateway Architecture
The payment processing system is designed to work with multiple gateways:

```mermaid
classDiagram
class PaymentProcessor {
+ProcessPayment(PaymentRequest request)
+RefundPayment(RefundRequest request)
+GetStatus(PaymentStatusRequest request)
}
class PaymentGateway {
+ProcessPayment(PaymentRequest request)
+RefundPayment(RefundRequest request)
+GetStatus(PaymentStatusRequest request)
}
class MoMoGateway {
+ProcessPayment(PaymentRequest request)
+RefundPayment(RefundRequest request)
+GetStatus(PaymentStatusRequest request)
}
class VNPayGateway {
+ProcessPayment(PaymentRequest request)
+RefundPayment(RefundRequest request)
+GetStatus(PaymentStatusRequest request)
}
class ZaloPayGateway {
+ProcessPayment(PaymentRequest request)
+RefundPayment(RefundRequest request)
+GetStatus(PaymentStatusRequest request)
}
class BankTransferProcessor {
+ProcessPayment(PaymentRequest request)
+RefundPayment(RefundRequest request)
+GetStatus(PaymentStatusRequest request)
}
class CashProcessor {
+ProcessPayment(PaymentRequest request)
+RefundPayment(RefundRequest request)
+GetStatus(PaymentStatusRequest request)
}
PaymentProcessor --> PaymentGateway : "uses"
PaymentGateway <|-- MoMoGateway
PaymentGateway <|-- VNPayGateway
PaymentGateway <|-- ZaloPayGateway
PaymentGateway <|-- BankTransferProcessor
PaymentGateway <|-- CashProcessor
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs)

### Gateway Selection Logic
The system implements intelligent gateway selection based on various factors:

```mermaid
flowchart TD
A[Payment Initiated] --> B{Amount threshold?}
B --> |High value| C[Prefer bank transfer or credit card]
B --> |Low value| D[Prefer e-wallets]
C --> E{Customer preference?}
D --> E
E --> |Specified| F[Use preferred gateway]
E --> |Not specified| G[Use default gateway]
F --> H{Gateway available?}
G --> H
H --> |Yes| I[Process payment]
H --> |No| J[Select alternative gateway]
J --> K{Alternative available?}
K --> |Yes| I
K --> |No| L[Notify customer of outage]
I --> M[Monitor transaction]
M --> N{Success?}
N --> |Yes| O[Complete payment]
N --> |No| P[Retry with alternative gateway]
P --> Q{Retry successful?}
Q --> |Yes| O
Q --> |No| R[Fail payment, notify customer]
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [paymentService.ts](file://frontend/src/services/paymentService.ts)

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [paymentService.ts](file://frontend/src/services/paymentService.ts)

## Invoice Templating
The system supports customizable invoice templates for different business needs.

### Template Structure
The invoice template system follows a modular structure:

```mermaid
classDiagram
class InvoiceTemplate {
+string Id
+string Name
+string Description
+TemplateType Type
+string HeaderHtml
+string FooterHtml
+string CssStyles
+bool IsActive
+DateTime CreatedAt
+DateTime UpdatedAt
}
class TemplateSection {
+string Id
+string TemplateId
+SectionType Type
+int Order
+string Content
+bool IsVisible
}
class TemplateVariable {
+string Id
+string Name
+string Description
+DataType Type
+string DefaultValue
}
class GeneratedInvoice {
+string Id
+string TemplateId
+string HtmlContent
+byte[] PdfContent
+DateTime GeneratedAt
+string GeneratedBy
}
InvoiceTemplate --> TemplateSection : "contains"
InvoiceTemplate --> GeneratedInvoice : "generates"
InvoiceTemplate --> TemplateVariable : "uses"
GeneratedInvoice --> Invoice : "represents"
```

**Diagram sources**
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)

### Template Rendering Process
The invoice generation process follows a structured rendering workflow:

```mermaid
flowchart TD
A[Start Invoice Generation] --> B[Retrieve invoice data]
B --> C[Select template based on type]
C --> D[Retrieve template definition]
D --> E[Extract template variables]
E --> F[Map invoice data to variables]
F --> G[Validate required data present]
G --> H{Validation passed?}
H --> |No| I[Log error, use default template]
H --> |Yes| J[Process header section]
J --> K[Process line items section]
K --> L[Process totals section]
L --> M[Process footer section]
M --> N[Apply CSS styling]
N --> O[Generate HTML output]
O --> P[Convert to PDF]
P --> Q[Attach to email if requested]
Q --> R[Save generated invoice]
R --> S[Return to caller]
```

**Diagram sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)

**Section sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)

## Common Issues and Solutions
This section addresses common issues in payment processing and their solutions.

### Payment Reconciliation Discrepancies
Payment reconciliation discrepancies can occur due to various factors. The system implements several mechanisms to address these issues:

```mermaid
flowchart TD
A[Reconciliation Discrepancy Detected] --> B{Type of discrepancy?}
B --> |Missing payment| C[Check gateway logs]
B --> |Amount mismatch| D[Verify calculation logic]
B --> |Status mismatch| E[Check transaction timestamps]
C --> F{Payment in gateway but not in system?}
F --> |Yes| G[Create missing payment record]
F --> |No| H[Check for duplicate transactions]
D --> I{Calculation error?}
I --> |Yes| J[Fix calculation logic]
I --> |No| K[Check for partial payments]
E --> L{System status outdated?}
L --> |Yes| M[Update status from gateway]
L --> |No| N[Investigate manual changes]
G --> O[Notify finance team]
J --> O
M --> O
K --> P[Update payment records]
P --> O
H --> Q[Check idempotency keys]
Q --> R{Duplicate detected?}
R --> |Yes| S[Reject duplicate, keep original]
R --> |No| T[Investigate further]
S --> O
T --> O
O --> U[Document resolution]
U --> V[End process]
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)

### Idempotency Key Implementation
The system uses idempotency keys to prevent duplicate payments:

```mermaid
sequenceDiagram
participant Client as "Frontend"
participant API as "Payments API"
participant Idempotency as "Idempotency Service"
participant DB as "Database"
Client->>API : POST /api/payments with idempotency-key
API->>Idempotency : Check if key exists
alt Key exists
Idempotency-->>API : Return cached response
API-->>Client : Previous response
else Key doesn't exist
Idempotency->>DB : Store key with pending status
DB-->>Idempotency : Confirmation
API->>API : Process payment
API->>DB : Save payment record
DB-->>API : Confirmation
Idempotency->>DB : Update key with success status and response
DB-->>Idempotency : Confirmation
API-->>Client : Success response
end
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)

### Transaction Logging
Comprehensive transaction logging ensures auditability and troubleshooting:

```mermaid
flowchart TD
A[Transaction Initiated] --> B[Log request details]
B --> C[Process transaction]
C --> D{Success?}
D --> |Yes| E[Log success with response]
D --> |No| F[Log error with details]
E --> G[Include in audit trail]
F --> G
G --> H[Store in database]
H --> I[Forward to monitoring system]
I --> J[Generate alerts if critical]
J --> K[End logging process]
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)