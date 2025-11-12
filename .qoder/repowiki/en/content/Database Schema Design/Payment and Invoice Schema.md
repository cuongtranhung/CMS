# Payment and Invoice Schema

<cite>
**Referenced Files in This Document**   
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [PaymentTransaction.cs](file://backend/CMS.Core/Entities/PaymentTransaction.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)
- [PaymentConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/PaymentConfiguration.cs)
- [InvoiceConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/InvoiceConfiguration.cs)
- [PaymentTransactionConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/PaymentTransactionConfiguration.cs)
- [RefundConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/RefundConfiguration.cs)
- [DebtManagementConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/DebtManagementConfiguration.cs)
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs)
- [DATABASE_SCHEMA.md](file://docs/DATABASE_SCHEMA.md)
- [migrations/004_add_remaining_30_tables.sql](file://migrations/004_add_remaining_30_tables.sql)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Core Financial Entities](#core-financial-entities)
3. [Invoice Lifecycle](#invoice-lifecycle)
4. [Payment Processing](#payment-processing)
5. [Refund Handling](#refund-handling)
6. [Debt Management System](#debt-management-system)
7. [Polymorphic Payment Transactions](#polymorphic-payment-transactions)
8. [Indexing Strategy](#indexing-strategy)
9. [ACID Compliance and Audit Trail](#acid-compliance-and-audit-trail)
10. [Entity Relationship Diagram](#entity-relationship-diagram)

## Introduction
This document provides comprehensive documentation for the financial entities within the Sports Court Management System, focusing on the Payment, Invoice, PaymentTransaction, Refund, and DebtManagement entities. The system supports a complete financial workflow from invoice generation through payment processing to refund handling and debt collection. The design incorporates ACID compliance principles, robust audit trails, and optimized indexing for reporting and reconciliation. The polymorphic nature of PaymentTransaction allows integration with multiple payment gateways while maintaining data integrity across financial operations.

## Core Financial Entities

The financial system is built around five core entities that work together to manage all aspects of billing, payment, and receivables. These entities follow a normalized design with proper relationships and constraints to ensure data integrity.

```mermaid
classDiagram
class Payment {
+Guid? BookingId
+Guid? InvoiceId
+Guid UserId
+decimal Amount
+PaymentMethod Method
+PaymentStatus Status
+string? TransactionId
+string? GatewayResponse
+DateTime? PaidAt
+string? Notes
}
class Invoice {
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
+string? Notes
+DateTime? SentAt
+DateTime? PaidAt
}
class PaymentTransaction {
+Guid TenantId
+Guid UserId
+Guid? BookingId
+string TransactionCode
+decimal Amount
+string PaymentMethod
+string? GatewayTransactionId
+string Status
}
class Refund {
+Guid PaymentId
+decimal OriginalAmount
+decimal RefundAmount
+decimal RefundFee
+string Reason
+string? ApprovedBy
+DateTime? ApprovedAt
+string? ProcessedBy
+DateTime? ProcessedAt
+string? TransactionId
+string? GatewayResponse
+string? Notes
}
class DebtManagement {
+Guid CustomerId
+Guid? InvoiceId
+decimal Amount
+decimal PaidAmount
+DateTime DueDate
+DebtStatus Status
+string? Notes
+DateTime? LastReminderSent
+int ReminderCount
+string? PaymentPlanId
+int? NumberOfInstallments
+decimal? InstallmentAmount
+string? InstallmentFrequency
}
Payment --> Invoice : "references"
Payment --> Refund : "has many"
Invoice --> Payment : "has many"
PaymentTransaction --> Payment : "generates"
DebtManagement --> Invoice : "optional reference"
DebtManagement --> PaymentReminder : "has many"
```

**Diagram sources**
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [PaymentTransaction.cs](file://backend/CMS.Core/Entities/PaymentTransaction.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)

**Section sources**
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L8-L27)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs#L9-L48)
- [PaymentTransaction.cs](file://backend/CMS.Core/Entities/PaymentTransaction.cs#L6-L22)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs#L7-L24)
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs#L9-L29)

## Invoice Lifecycle

The invoice lifecycle begins with creation and progresses through several states until final resolution. Each invoice represents a billing document for customer charges, typically generated from bookings or other services.

```mermaid
stateDiagram-v2
[*] --> Draft
Draft --> Sent : "send()"
Sent --> Paid : "payment received"
Sent --> PartialPaid : "partial payment"
Sent --> Overdue : "due date passed"
PartialPaid --> Paid : "full payment"
PartialPaid --> Overdue : "remaining balance overdue"
Overdue --> Paid : "payment received"
Overdue --> WrittenOff : "uncollectible"
Paid --> [*]
WrittenOff --> [*]
Draft --> Cancelled : "cancel()"
Sent --> Cancelled : "cancel()"
Cancelled --> [*]
```

An invoice starts in a "Draft" status and transitions to "Sent" when issued to the customer. The system automatically updates the status to "Paid" when full payment is received, or to "PartialPaid" when only a portion is paid. If the due date passes without full payment, the status changes to "Overdue," triggering the debt management workflow. Invoices can also be explicitly "Cancelled" if they are no longer valid.

**Section sources**
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs#L20)
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs#L22-L30)
- [DATABASE_SCHEMA.md](file://docs/DATABASE_SCHEMA.md#L562-L564)

## Payment Processing

Payment processing follows a structured workflow from initiation to completion. Payments can be linked to either bookings or invoices, providing flexibility in how financial transactions are recorded.

```mermaid
sequenceDiagram
participant Customer
participant Frontend
participant API
participant PaymentGateway
participant Database
Customer->>Frontend : Initiate payment
Frontend->>API : Create payment request
API->>Database : Validate booking/invoice
Database-->>API : Validation result
API->>PaymentGateway : Process payment
PaymentGateway-->>API : Transaction response
API->>Database : Record payment transaction
Database-->>API : Confirmation
API-->>Frontend : Payment status
Frontend-->>Customer : Payment result
```

The payment process begins when a customer initiates a payment through the frontend interface. The API validates the associated booking or invoice before processing the payment. For online payment methods (MoMo, VNPay, ZaloPay), the system integrates with external payment gateways using redirect-based processing. Offline methods (cash, bank transfer) are recorded with a "Pending" status until manual verification. Upon successful processing, the payment status is updated to "Completed," and related entities are updated accordingly.

**Section sources**
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L15-L16)
- [PaymentEnums.cs](file://backend/CMS.Core/Enums/PaymentEnums.cs#L13-L20)
- [DATABASE_SCHEMA.md](file://docs/DATABASE_SCHEMA.md#L507-L508)

## Refund Handling

The refund process is designed with appropriate controls and audit requirements for financial transactions. Refunds are always linked to an original payment and follow a structured approval workflow.

```mermaid
flowchart TD
A[Refund Request] --> B{Amount Check}
B --> |Full Refund| C[Auto-approve]
B --> |Partial Refund| D{Amount Threshold}
D --> |<1M VND| E[Auto-approve]
D --> |>=1M VND| F[Manager Approval]
F --> G[Process Refund]
C --> G
E --> G
G --> H[Update Payment Status]
H --> I[Create Refund Record]
I --> J[Update Financial Balances]
J --> K[Send Confirmation]
```

Refund requests are evaluated based on the refund amount and type. Small refunds are automatically approved, while larger amounts require managerial approval. The system calculates any applicable refund fees (typically 2%) and updates the original payment status to "Refunded." A detailed refund record is created containing the reason, approval information, and gateway response for audit purposes. The refund amount is credited back to the original payment method when possible.

**Section sources**
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs#L9-L24)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs#L16)
- [migrations/004_add_remaining_30_tables.sql](file://migrations/004_add_remaining_30_tables.sql#L91-L128)

## Debt Management System

The DebtManagement entity serves as the central component for accounts receivable tracking and collections management. It monitors outstanding balances and facilitates dunning workflows to recover overdue payments.

```mermaid
classDiagram
class DebtManagement {
+Guid CustomerId
+Guid? InvoiceId
+decimal Amount
+decimal PaidAmount
+DateTime DueDate
+DebtStatus Status
+string? Notes
+DateTime? LastReminderSent
+int ReminderCount
+string? PaymentPlanId
+int? NumberOfInstallments
+decimal? InstallmentAmount
+string? InstallmentFrequency
}
class PaymentReminder {
+Guid DebtManagementId
+ReminderChannel Channel
+DateTime ScheduledAt
+DateTime? SentAt
+bool IsSent
+string? RecipientEmail
+string? RecipientPhone
+string? Subject
+string? Message
+string? ResponseStatus
+string? ErrorMessage
+int RetryCount
}
DebtManagement --> PaymentReminder : "has many"
DebtManagement --> User : "customer"
DebtManagement --> Invoice : "optional"
```

The DebtManagement entity tracks customer receivables with detailed information including the original amount, paid amount, due date, and current status. It supports payment plans for installment payments, storing the number of installments, frequency, and amount. The system automatically tracks reminder communications through the PaymentReminder entity, recording when reminders were sent, through which channel, and the response status. This enables automated dunning workflows with escalating reminders for overdue accounts.

**Section sources**
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs#L11-L29)
- [PaymentReminder.cs](file://backend/CMS.Core/Entities/PaymentReminder.cs)
- [DebtManagementConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/DebtManagementConfiguration.cs)

## Polymorphic Payment Transactions

The PaymentTransaction entity provides a polymorphic interface for various payment gateway integrations. While the core Payment entity represents the business concept of a payment, PaymentTransaction handles the technical details of the actual transaction with external systems.

```mermaid
classDiagram
class PaymentTransaction {
+Guid TenantId
+Guid UserId
+Guid? BookingId
+string TransactionCode
+decimal Amount
+string PaymentMethod
+string? GatewayTransactionId
+string Status
}
PaymentTransaction --> Payment : "generates"
class MoMoTransaction {
+string MoMoRequestId
+string MoMoTransId
+string MoMoMessage
+string MoMoLocalMessage
+string MoMoPayType
+string MoMoResponseTime
}
class VNPayTransaction {
+string VNPayTmnCode
+string VNPayBankCode
+string VNPayBankTranNo
+string VNPayCardType
+string VNPayPayDate
+string VNPayTransactionNo
}
class ZaloPayTransaction {
+string ZaloPayAppTransId
+string ZaloPayZpTransToken
+string ZaloPayBankCode
+string ZaloPayBankTranNo
+string ZaloPayAmount
}
PaymentTransaction <|-- MoMoTransaction
PaymentTransaction <|-- VNPayTransaction
PaymentTransaction <|-- ZaloPayTransaction
```

The system supports multiple payment gateways including MoMo, VNPay, and ZaloPay, each with their own specific response parameters. The base PaymentTransaction entity stores common information like transaction code, amount, and status, while gateway-specific details are stored in the GatewayResponse JSONB field. This design allows for flexible integration with various payment providers while maintaining a consistent interface for the rest of the system.

**Section sources**
- [PaymentTransaction.cs](file://backend/CMS.Core/Entities/PaymentTransaction.cs)
- [PaymentTransactionConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/PaymentTransactionConfiguration.cs)
- [DATABASE_SCHEMA.md](file://docs/DATABASE_SCHEMA.md#L483-L536)

## Indexing Strategy

The financial entities are optimized with comprehensive indexing to support reporting, reconciliation, and operational queries. The indexing strategy focuses on the most common query patterns for financial operations.

```mermaid
erDiagram
PAYMENT ||--o{ REFUND : "has"
INVOICE ||--o{ PAYMENT : "has"
DEBT_MANAGEMENT ||--o{ PAYMENT_REMINDER : "has"
PAYMENT {
string status PK
datetime created_at PK
guid user_id PK
guid booking_id PK
guid invoice_id PK
}
INVOICE {
string status PK
datetime due_date PK
datetime invoice_date PK
guid customer_id PK
}
DEBT_MANAGEMENT {
string status PK
datetime due_date PK
guid customer_id PK
}
PAYMENT_TRANSACTION {
string status PK
datetime created_at PK
guid user_id PK
guid booking_id PK
}
```

Key indexes include:
- Payment status and creation date for transaction processing workflows
- Invoice status and due date for aging reports and reconciliation
- Customer ID and status for customer-specific financial queries
- Due date and status for overdue account identification
- Composite indexes on (IsDeleted, Status) for soft-delete aware queries

These indexes ensure optimal performance for financial reporting, reconciliation processes, and customer account management.

**Section sources**
- [PaymentConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/PaymentConfiguration.cs#L54-L60)
- [InvoiceConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/InvoiceConfiguration.cs#L56-L61)
- [DebtManagementConfiguration.cs](file://backend/CMS.Infrastructure/Data/Configurations/DebtManagementConfiguration.cs#L56-L61)
- [DATABASE_SCHEMA.md](file://docs/DATABASE_SCHEMA.md#L532-L535)

## ACID Compliance and Audit Trail

The financial system adheres to ACID (Atomicity, Consistency, Isolation, Durability) principles to ensure data integrity during financial transactions. All financial operations are performed within database transactions that either fully succeed or roll back completely.

```mermaid
sequenceDiagram
participant Application
participant Database
participant AuditLog
Application->>Database : BEGIN TRANSACTION
Database-->>Application : Transaction started
Application->>Database : Update Invoice status
Database-->>Application : Status updated
Application->>Database : Create Payment record
Database-->>Application : Payment created
Application->>Database : Update Booking status
Database-->>Application : Booking updated
Application->>AuditLog : Log financial event
AuditLog-->>Application : Log confirmed
Application->>Database : COMMIT
Database-->>Application : Transaction committed
```

Each financial operation maintains a complete audit trail with the following fields:
- CreatedAt and UpdatedAt timestamps for all records
- CreatedBy and UpdatedBy user references
- Soft-delete capability with DeletedAt timestamp
- Comprehensive logging of status changes
- Immutable records for completed transactions

The system uses database-level constraints, foreign key relationships, and transaction isolation to prevent data inconsistencies. Financial reports and reconciliation processes can rely on the integrity of the data due to these safeguards.

**Section sources**
- [BaseEntity.cs](file://backend/CMS.Core/Entities/BaseEntity.cs)
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [DATABASE_SCHEMA.md](file://docs/DATABASE_SCHEMA.md#L64-L68)

## Entity Relationship Diagram

The following diagram illustrates the complete relationships between the financial entities and their connections to core system entities.

```mermaid
erDiagram
USER ||--o{ INVOICE : "creates"
USER ||--o{ PAYMENT : "makes"
USER ||--o{ DEBT_MANAGEMENT : "owes"
USER ||--o{ PAYMENT_TRANSACTION : "initiates"
INVOICE ||--o{ PAYMENT : "has"
INVOICE ||--o{ INVOICE_ITEM : "contains"
INVOICE ||--|| DEBT_MANAGEMENT : "optional"
PAYMENT ||--o{ REFUND : "generates"
PAYMENT ||--|| BOOKING : "optional"
DEBT_MANAGEMENT ||--o{ PAYMENT_REMINDER : "triggers"
PAYMENT_TRANSACTION ||--|| PAYMENT : "represents"
PAYMENT_TRANSACTION ||--|| BOOKING : "for"
BOOKING ||--o{ PAYMENT : "requires"
USER {
guid id PK
string email
string full_name
string status
}
INVOICE {
guid id PK
string invoice_number UK
guid customer_id FK
datetime invoice_date
datetime due_date
decimal total_amount
decimal paid_amount
string status
}
INVOICE_ITEM {
guid id PK
guid invoice_id FK
text description
int quantity
decimal unit_price
decimal amount
}
PAYMENT {
guid id PK
guid? booking_id FK
guid? invoice_id FK
guid user_id FK
decimal amount
string method
string status
datetime? paid_at
}
PAYMENT_TRANSACTION {
guid id PK
string transaction_code UK
guid user_id FK
guid? booking_id FK
decimal amount
string payment_method
string status
}
REFUND {
guid id PK
guid payment_id FK
decimal refund_amount
string reason
datetime processed_at
string status
}
DEBT_MANAGEMENT {
guid id PK
guid customer_id FK
guid? invoice_id FK
decimal amount
decimal paid_amount
datetime due_date
string status
int reminder_count
}
PAYMENT_REMINDER {
guid id PK
guid debt_management_id FK
string channel
datetime scheduled_at
datetime? sent_at
string status
}
BOOKING {
guid id PK
guid court_id FK
guid user_id FK
date booking_date
time start_time
time end_time
decimal final_price
string status
}
```

**Diagram sources**
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [PaymentTransaction.cs](file://backend/CMS.Core/Entities/PaymentTransaction.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)
- [PaymentReminder.cs](file://backend/CMS.Core/Entities/PaymentReminder.cs)
- [Booking.cs](file://backend/CMS.Core/Entities/Booking.cs)
- [User.cs](file://backend/CMS.Core/Entities/User.cs)

**Section sources**
- [Payment.cs](file://backend/CMS.Core/Entities/Payment.cs)
- [Invoice.cs](file://backend/CMS.Core/Entities/Invoice.cs)
- [PaymentTransaction.cs](file://backend/CMS.Core/Entities/PaymentTransaction.cs)
- [Refund.cs](file://backend/CMS.Core/Entities/Refund.cs)
- [DebtManagement.cs](file://backend/CMS.Core/Entities/DebtManagement.cs)