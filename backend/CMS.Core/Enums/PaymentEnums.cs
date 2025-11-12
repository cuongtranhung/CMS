namespace CMS.Core.Enums;

public enum PaymentMethod
{
    Cash = 1,
    BankTransfer = 2,
    MoMo = 3,
    VNPay = 4,
    ZaloPay = 5,
    CreditCard = 6
}

public enum PaymentStatus
{
    Pending = 1,
    Completed = 2,
    Failed = 3,
    Refunded = 4,
    Cancelled = 5
}

public enum InvoiceStatus
{
    Draft = 1,
    Sent = 2,
    Paid = 3,
    PartialPaid = 4,
    Overdue = 5,
    Cancelled = 6
}

public enum DebtStatus
{
    Pending = 1,
    PartialPaid = 2,
    Paid = 3,
    Overdue = 4,
    WrittenOff = 5
}

public enum ReminderChannel
{
    Email = 1,
    SMS = 2,
    Both = 3
}
