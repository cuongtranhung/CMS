import axios from 'axios';

const API_URL = 'http://localhost:5002/api/payments';

// Enums
export enum PaymentMethod {
  Cash = 1,
  BankTransfer = 2,
  MoMo = 3,
  VNPay = 4,
  ZaloPay = 5,
  CreditCard = 6,
}

export enum PaymentStatus {
  Pending = 1,
  Completed = 2,
  Failed = 3,
  Refunded = 4,
  Cancelled = 5,
}

// Interfaces
export interface PaymentDto {
  id: string;
  transactionCode: string;
  bookingId: string;
  userId: string;
  userName: string;
  userPhone: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  paidAt?: string;
  refundedAt?: string;
  refundReason?: string;
  refundAmount?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface CreatePaymentDto {
  bookingId: string;
  userId: string;
  amount: number;
  method: PaymentMethod;
  notes?: string;
}

export interface PaymentQueryDto {
  search?: string;
  method?: PaymentMethod | 'all';
  status?: PaymentStatus | 'all';
  startDate?: string;
  endDate?: string;
  minAmount?: number;
  maxAmount?: number;
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface RefundPaymentDto {
  reason: string;
  refundAmount?: number;
}

export interface PaymentStatistics {
  totalRevenue: number;
  totalRevenueTrend: number;
  pendingAmount: number;
  pendingCount: number;
  successfulCount: number;
  successfulAmount: number;
  failedCount: number;
  failedAmount: number;
}

// Helper functions
export const getPaymentMethodLabel = (method: PaymentMethod): string => {
  const labels: Record<PaymentMethod, string> = {
    [PaymentMethod.Cash]: 'Tiền mặt',
    [PaymentMethod.BankTransfer]: 'Chuyển khoản',
    [PaymentMethod.MoMo]: 'MoMo',
    [PaymentMethod.VNPay]: 'VNPay',
    [PaymentMethod.ZaloPay]: 'ZaloPay',
    [PaymentMethod.CreditCard]: 'Thẻ tín dụng',
  };
  return labels[method] || 'Không xác định';
};

export const getPaymentStatusLabel = (status: PaymentStatus): string => {
  const labels: Record<PaymentStatus, string> = {
    [PaymentStatus.Pending]: 'Chờ xử lý',
    [PaymentStatus.Completed]: 'Thành công',
    [PaymentStatus.Failed]: 'Thất bại',
    [PaymentStatus.Refunded]: 'Đã hoàn tiền',
    [PaymentStatus.Cancelled]: 'Đã hủy',
  };
  return labels[status] || 'Không xác định';
};

export const getPaymentStatusColor = (status: PaymentStatus): 'success' | 'warning' | 'error' | 'default' | 'info' => {
  const colors: Record<PaymentStatus, 'success' | 'warning' | 'error' | 'default' | 'info'> = {
    [PaymentStatus.Pending]: 'warning',
    [PaymentStatus.Completed]: 'success',
    [PaymentStatus.Failed]: 'error',
    [PaymentStatus.Refunded]: 'info',
    [PaymentStatus.Cancelled]: 'default',
  };
  return colors[status] || 'default';
};

export const getPaymentMethodIcon = (method: PaymentMethod): string => {
  const icons: Record<PaymentMethod, string> = {
    [PaymentMethod.Cash]: '💵',
    [PaymentMethod.BankTransfer]: '🏦',
    [PaymentMethod.MoMo]: '📱',
    [PaymentMethod.VNPay]: '💳',
    [PaymentMethod.ZaloPay]: '⚡',
    [PaymentMethod.CreditCard]: '💳',
  };
  return icons[method] || '💰';
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(amount);
};

export const calculateRefundAmount = (payment: PaymentDto, refundPercentage: number = 100): number => {
  if (refundPercentage <= 0 || refundPercentage > 100) {
    throw new Error('Refund percentage must be between 1 and 100');
  }
  return Math.round((payment.amount * refundPercentage) / 100);
};

export const canRefund = (payment: PaymentDto): boolean => {
  // Can only refund completed payments
  if (payment.status !== PaymentStatus.Completed) {
    return false;
  }

  // Check if not already refunded
  if (payment.refundedAt) {
    return false;
  }

  // Can refund within 30 days
  const paidDate = new Date(payment.paidAt || payment.createdAt);
  const now = new Date();
  const daysDiff = Math.floor((now.getTime() - paidDate.getTime()) / (1000 * 60 * 60 * 24));

  return daysDiff <= 30;
};

// Service class
class PaymentService {
  async getAll(query?: PaymentQueryDto): Promise<{ data: PaymentDto[]; total: number; page: number; pageSize: number }> {
    try {
      const response = await axios.get(API_URL, { params: query });
      return response.data;
    } catch (error) {
      console.error('Error fetching payments:', error);
      throw error;
    }
  }

  async getById(id: string): Promise<PaymentDto> {
    try {
      const response = await axios.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching payment by id:', error);
      throw error;
    }
  }

  async getByBooking(bookingId: string): Promise<PaymentDto[]> {
    try {
      const response = await axios.get(`${API_URL}/booking/${bookingId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching payments by booking:', error);
      throw error;
    }
  }

  async getByUser(userId: string): Promise<PaymentDto[]> {
    try {
      const response = await axios.get(`${API_URL}/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching payments by user:', error);
      throw error;
    }
  }

  async getPending(): Promise<PaymentDto[]> {
    try {
      const response = await axios.get(`${API_URL}/pending`);
      return response.data;
    } catch (error) {
      console.error('Error fetching pending payments:', error);
      throw error;
    }
  }

  async getCompleted(startDate?: string, endDate?: string): Promise<PaymentDto[]> {
    try {
      const response = await axios.get(`${API_URL}/completed`, {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching completed payments:', error);
      throw error;
    }
  }

  async getStatistics(startDate?: string, endDate?: string): Promise<PaymentStatistics> {
    try {
      const response = await axios.get(`${API_URL}/statistics`, {
        params: { startDate, endDate },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching payment statistics:', error);
      throw error;
    }
  }

  async create(data: CreatePaymentDto): Promise<PaymentDto> {
    try {
      const response = await axios.post(API_URL, data);
      return response.data;
    } catch (error) {
      console.error('Error creating payment:', error);
      throw error;
    }
  }

  async refund(id: string, data: RefundPaymentDto): Promise<PaymentDto> {
    try {
      const response = await axios.post(`${API_URL}/${id}/refund`, data);
      return response.data;
    } catch (error) {
      console.error('Error refunding payment:', error);
      throw error;
    }
  }

  async cancel(id: string, reason: string): Promise<PaymentDto> {
    try {
      const response = await axios.post(`${API_URL}/${id}/cancel`, { reason });
      return response.data;
    } catch (error) {
      console.error('Error cancelling payment:', error);
      throw error;
    }
  }

  async exportExcel(query?: PaymentQueryDto): Promise<Blob> {
    try {
      const response = await axios.get(`${API_URL}/export`, {
        params: query,
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error('Error exporting payments:', error);
      throw error;
    }
  }
}

export default new PaymentService();
