# Payments API

<cite>
**Referenced Files in This Document**   
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [DebtController.cs](file://backend/CMS.API/Controllers/DebtController.cs)
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs)
- [PaymentDtos.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs)
- [InvoiceDtos.cs](file://backend/CMS.Application/DTOs/InvoiceDtos.cs)
- [DebtDtos.cs](file://backend/CMS.Application/DTOs/DebtDtos.cs)
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx)
- [RefundProcessing.tsx](file://frontend/src/pages/Payments/RefundProcessing.tsx)
- [DebtManagement.tsx](file://frontend/src/pages/Payments/DebtManagement.tsx)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Payment Processing](#payment-processing)
3. [Invoice Management](#invoice-management)
4. [Debt Collection](#debt-collection)
5. [Multi-Gateway Support](#multi-gateway-support)
6. [Webhook Endpoints](#webhook-endpoints)
7. [Request/Response Schemas](#requestresponse-schemas)
8. [Frontend Integration](#frontend-integration)
9. [Security Requirements](#security-requirements)

## Introduction
The Payments API provides comprehensive functionality for handling payment processing, invoice management, and debt collection within the CMS system. The API supports multiple payment gateways including MoMo, VNPay, and ZaloPay, and integrates with frontend components for seamless user experience. This documentation covers all endpoints and workflows related to financial transactions, including payment creation, refund processing, invoice generation, and debt management strategies.

## Payment Processing

The payment processing system handles creation of payments, retrieval of payment history, and management of pending payments. The API supports both online and offline payment methods.

```mermaid
sequenceDiagram
participant Frontend
participant PaymentsController
participant PaymentGateway
participant Database
Frontend->>PaymentsController : POST /api/payments
PaymentsController->>PaymentsController : Validate payment data
alt Online Payment Method
PaymentsController->>PaymentGateway : Redirect to gateway
PaymentGateway-->>Frontend : Payment processing page
PaymentGateway->>PaymentsController : Webhook confirmation
else Offline Payment Method
PaymentsController->>Database : Save payment record
end
PaymentsController-->>Frontend : Payment confirmation
```

**Diagram sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx)

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs#L231-L257)
- [PaymentDtos.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs)

## Invoice Management

The invoice management system provides endpoints for creating, updating, and managing invoices. Invoices can be generated from bookings and support various statuses including draft, sent, paid, and overdue.

```mermaid
flowchart TD
A[Create Invoice] --> B[Validate Bookings]
B --> C[Calculate Totals]
C --> D[Generate Invoice Number]
D --> E[Save to Database]
E --> F{Send via Email?}
F --> |Yes| G[Generate PDF]
G --> H[Send Email with Attachment]
H --> I[Update Status to Sent]
F --> |No| J[Keep as Draft]
I --> K[Monitor Payment Status]
J --> K
K --> L{Payment Received?}
L --> |Yes| M[Update Status to Paid]
L --> |No| N[Monitor Due Date]
N --> O{Overdue?}
O --> |Yes| P[Mark as Overdue]
```

**Diagram sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs)
- [InvoiceDtos.cs](file://backend/CMS.Application/DTOs/InvoiceDtos.cs)

**Section sources**
- [InvoicesController.cs](file://backend/CMS.API/Controllers/InvoicesController.cs#L142-L188)
- [InvoiceDtos.cs](file://backend/CMS.Application/DTOs/InvoiceDtos.cs#L32-L82)

## Debt Collection

The debt collection system manages accounts receivable, overdue payments, and payment reminders. It provides tools for analyzing aging reports and implementing collection strategies.

```mermaid
classDiagram
class DebtDto {
+Guid Id
+Guid CustomerId
+string CustomerName
+decimal Amount
+decimal BalanceAmount
+DateTime DueDate
+int DaysOverdue
+bool IsOverdue
+DebtStatus Status
+int ReminderCount
+DateTime? LastReminderSent
}
class AgingReportDto {
+decimal TotalOutstanding
+AgingBucketDto[] ARBuckets
+AgingDetailDto[] Details
+decimal TotalDebt
+AgingBucketDto Current
+AgingBucketDto Bucket30
+AgingBucketDto Bucket60
+AgingBucketDto Bucket90Plus
}
class AgingBucketDto {
+string Range
+string RangeVi
+decimal Amount
+int Count
+decimal Percentage
}
class PaymentPlanResultDto {
+Guid DebtId
+int NumberOfInstallments
+decimal InstallmentAmount
+DateTime[] PaymentDates
+decimal TotalAmount
+string Status
}
DebtDto --> AgingReportDto : "included in"
AgingReportDto --> AgingBucketDto : "contains"
DebtDto --> PaymentPlanResultDto : "can have"
```

**Diagram sources**
- [DebtController.cs](file://backend/CMS.API/Controllers/DebtController.cs)
- [DebtDtos.cs](file://backend/CMS.Application/DTOs/DebtDtos.cs)

**Section sources**
- [DebtController.cs](file://backend/CMS.API/Controllers/DebtController.cs#L46-L82)
- [DebtDtos.cs](file://backend/CMS.Application/DTOs/DebtDtos.cs#L1-L42)

## Multi-Gateway Support

The Payments API supports multiple payment gateways including MoMo, VNPay, and ZaloPay. Each gateway has specific configuration settings and fee structures.

```mermaid
graph TB
subgraph "Payment Gateways"
A[MoMo]
B[VNPay]
C[ZaloPay]
D[Cash]
E[Bank Transfer]
end
subgraph "Gateway Configuration"
A --> F["Fee: 2.2%"]
B --> G["Fee: 2.5%"]
C --> H["Fee: 1.8%"]
D --> I["Fee: 0%"]
E --> J["Fee: 0%"]
end
subgraph "Limits"
A --> K["Min: 5,000 VND"]
B --> L["Min: 10,000 VND"]
C --> M["Min: 1,000 VND"]
A --> N["Max: 100M VND"]
B --> O["Max: 50M VND"]
C --> P["Max: 50M VND"]
end
subgraph "Supported Currencies"
A --> Q["VND"]
B --> Q
C --> Q
D --> Q
E --> Q
end
```

**Diagram sources**
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs)
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx)

**Section sources**
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs#L50-L81)
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx#L66-L110)

## Webhook Endpoints

Webhook endpoints handle asynchronous payment confirmations from external payment gateways. These endpoints validate incoming requests and update payment statuses accordingly.

```mermaid
sequenceDiagram
participant Gateway
participant Webhook
participant PaymentsController
participant Database
Gateway->>Webhook : POST /api/webhook/payment-confirmation
Webhook->>Webhook : Validate signature
Webhook->>Webhook : Verify transaction ID
alt Valid Request
Webhook->>PaymentsController : Process confirmation
PaymentsController->>Database : Update payment status
PaymentsController->>Database : Record transaction details
PaymentsController-->>Gateway : Success response
else Invalid Request
Webhook-->>Gateway : Error response
end
```

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs)

## Request/Response Schemas

### PaymentDto Schema
The PaymentDto represents a payment transaction in the system.

**Properties:**
- `Id`: Unique identifier for the payment (Guid)
- `BookingId`: Associated booking ID (Guid)
- `UserId`: User who processed the payment (Guid)
- `Amount`: Payment amount in VND (decimal)
- `Method`: Payment method enum (PaymentMethod)
- `MethodName`: Display name of payment method (string)
- `Status`: Current status of payment (PaymentStatus)
- `StatusName`: Display name of status (string)
- `TransactionId`: Gateway transaction reference (string, optional)
- `GatewayResponse`: Raw response from payment gateway (string, optional)
- `PaidAt`: Timestamp when payment was confirmed (DateTime, optional)
- `Notes`: Additional notes about the payment (string, optional)
- `CreatedAt`: Creation timestamp (DateTime)
- `UpdatedAt`: Last update timestamp (DateTime, optional)
- `UserName`: Name of user who processed payment (string, optional)
- `BookingCode`: Booking reference code (string, optional)

### InvoiceDto Schema
The InvoiceDto represents an invoice in the system.

**Properties:**
- `Id`: Unique identifier for the invoice (Guid)
- `InvoiceNumber`: Human-readable invoice number (string)
- `CustomerId`: Associated customer ID (Guid)
- `CustomerName`: Customer's full name (string)
- `CustomerEmail`: Customer's email address (string, optional)
- `CustomerPhone`: Customer's phone number (string, optional)
- `InvoiceDate`: Date when invoice was created (DateTime)
- `DueDate`: Payment due date (DateTime)
- `SubTotal`: Subtotal before taxes (decimal)
- `VatRate`: VAT rate applied (decimal, default 0.10)
- `VatAmount`: Calculated VAT amount (decimal)
- `TotalAmount`: Total amount due (decimal)
- `PaidAmount`: Amount already paid (decimal)
- `BalanceAmount`: Remaining balance (decimal)
- `Status`: Current invoice status (InvoiceStatus)
- `StatusName`: Display name of status (string)
- `Notes`: Additional notes (string, optional)
- `SentAt`: Timestamp when invoice was sent (DateTime, optional)
- `PaidAt`: Timestamp when invoice was paid (DateTime, optional)
- `CreatedAt`: Creation timestamp (DateTime)
- `UpdatedAt`: Last update timestamp (DateTime, optional)
- `LineItems`: List of invoice line items (List<InvoiceLineItemDto>)

**Section sources**
- [PaymentDtos.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs#L1-L51)
- [InvoiceDtos.cs](file://backend/CMS.Application/DTOs/InvoiceDtos.cs#L1-L33)

## Frontend Integration

The Payments API integrates with several frontend components that provide user interfaces for payment processing, refund handling, and debt management.

### ProcessPayment Component
The ProcessPayment component allows staff to process payments for bookings. It supports multiple payment methods and provides a receipt interface.

```mermaid
flowchart TD
A[Search Booking] --> B[Select Payment Method]
B --> C{Online Method?}
C --> |Yes| D[Redirect to Gateway]
C --> |No| E[Enter Transaction ID]
E --> F[Add Notes]
F --> G[Process Payment]
G --> H[Show Receipt]
H --> I[Print or Close]
```

### RefundProcessing Component
The RefundProcessing component handles refund requests and processes them through the appropriate channels.

### DebtManagement Component
The DebtManagement component provides tools for managing overdue accounts, sending reminders, and creating payment plans.

```mermaid
classDiagram
class ProcessPayment {
+open : boolean
+onClose() : void
+onSuccess() : void
+handleProcessPayment() : Promise
+handlePrintReceipt() : void
}
class RefundProcessing {
+open : boolean
+onClose() : void
+onSuccess() : void
+handleRefund() : Promise
}
class DebtManagement {
+searchTerm : string
+overdueFilter : string
+minAmount : string
+maxAmount : string
+handleSendReminder(debtor) : void
+handlePaymentPlan(debtor) : void
+handleViewHistory(debtor) : void
}
class DebtDto {
+id : Guid
+customerName : string
+phone : string
+email : string
+totalDebt : number
+overdueAmount : number
+daysOverdue : number
+lastPaymentDate : Date | null
}
ProcessPayment --> PaymentDtos : "uses"
RefundProcessing --> PaymentDtos : "uses"
DebtManagement --> DebtDto : "displays"
DebtManagement --> DebtController : "calls"
```

**Diagram sources**
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx)
- [RefundProcessing.tsx](file://frontend/src/pages/Payments/RefundProcessing.tsx)
- [DebtManagement.tsx](file://frontend/src/pages/Payments/DebtManagement.tsx)

**Section sources**
- [ProcessPayment.tsx](file://frontend/src/pages/Payments/ProcessPayment.tsx#L210-L255)
- [DebtManagement.tsx](file://frontend/src/pages/Payments/DebtManagement.tsx#L108-L152)

## Security Requirements

The Payments API implements strict security measures to ensure PCI compliance and protect sensitive financial data.

### Data Protection
- All payment data is encrypted at rest using AES-256 encryption
- Sensitive fields like payment tokens are never stored in the database
- Payment gateway credentials are stored in secure configuration with restricted access
- All API endpoints require authentication and authorization

### PCI Compliance Measures
- No storage of full credit card numbers or CVV codes
- Use of payment gateway tokens instead of raw card data
- Regular security audits and vulnerability scanning
- Secure transmission of data using TLS 1.3
- Role-based access control for payment operations
- Comprehensive logging and monitoring of all payment activities

### Sensitive Data Handling
- Payment method details are abstracted through the PaymentMethod enum
- Transaction IDs are used as references instead of exposing gateway-specific data
- Error messages do not reveal sensitive information about payment failures
- All file downloads (like invoice PDFs) require authentication and are served over HTTPS

**Section sources**
- [PaymentsController.cs](file://backend/CMS.API/Controllers/PaymentsController.cs)
- [PaymentSettingsController.cs](file://backend/CMS.API/Controllers/PaymentSettingsController.cs)
- [PaymentDtos.cs](file://backend/CMS.Application/DTOs/PaymentDtos.cs)