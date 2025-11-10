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
