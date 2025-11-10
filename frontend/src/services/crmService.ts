import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';

// Enums
export enum RFMSegment {
  Champions = 'Champions',
  Loyal = 'Loyal',
  Potential = 'Potential',
  New = 'New',
  AtRisk = 'AtRisk',
  Hibernating = 'Hibernating',
  Lost = 'Lost',
  AboutToSleep = 'AboutToSleep',
  NeedAttention = 'NeedAttention'
}

export enum LoyaltyTier {
  Bronze = 'Bronze',
  Silver = 'Silver',
  Gold = 'Gold',
  Platinum = 'Platinum'
}

export enum CustomerStatus {
  Active = 'Active',
  Inactive = 'Inactive',
  Churned = 'Churned'
}

// Interfaces
export interface CustomerDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  rfmSegment: RFMSegment;
  loyaltyTier: LoyaltyTier;
  loyaltyPoints: number;
  totalSpent: number;
  totalVisits: number;
  lastVisit: string;
  clv: number; // Customer Lifetime Value
  status: CustomerStatus;
  tags?: string[];
  preferences?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerSegmentDto {
  id: string;
  name: string;
  description: string;
  rules: Record<string, any>;
  memberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RFMMatrixDto {
  segment: RFMSegment;
  count: number;
  percentage: number;
  avgRecency: number;
  avgFrequency: number;
  avgMonetary: number;
}

export interface LoyaltyPointTransaction {
  id: string;
  customerId: string;
  points: number;
  type: 'earn' | 'redeem' | 'expire' | 'adjust';
  reason: string;
  referenceType?: string;
  referenceId?: string;
  balance: number;
  createdAt: string;
}

export interface CommunicationHistoryDto {
  id: string;
  customerId: string;
  type: 'email' | 'sms' | 'push' | 'in-app';
  subject?: string;
  content: string;
  status: 'sent' | 'delivered' | 'failed' | 'bounced';
  sentAt: string;
  deliveredAt?: string;
}

export interface CustomerStatsDto {
  totalCustomers: number;
  activeCustomers: number;
  activePercentage: number;
  newThisMonth: number;
  churnedThisMonth: number;
  avgLifetimeValue: number;
  avgSpent: number;
  avgVisits: number;
}

export interface ChurnPredictionDto {
  customerId: string;
  churnProbability: number;
  riskLevel: 'low' | 'medium' | 'high';
  factors: Array<{
    factor: string;
    impact: number;
  }>;
  recommendations: string[];
}

export interface SupportTicketDto {
  id: string;
  customerId: string;
  subject: string;
  description: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface BookingHistoryDto {
  id: string;
  courtName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  amount: number;
  status: string;
  createdAt: string;
}

export interface PaymentHistoryDto {
  id: string;
  bookingId: string;
  amount: number;
  method: string;
  status: string;
  transactionId?: string;
  paidAt: string;
}

export interface ActivityDto {
  id: string;
  type: 'booking' | 'payment' | 'loyalty' | 'support' | 'note' | 'communication';
  title: string;
  description: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface CustomerFilters {
  search?: string;
  rfmSegment?: RFMSegment;
  loyaltyTier?: LoyaltyTier;
  lastVisit?: 'last7days' | 'last30days' | 'last90days' | 'inactive';
  totalSpentMin?: number;
  totalSpentMax?: number;
  status?: CustomerStatus;
  tags?: string[];
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

class CRMService {
  private api = axios.create({
    baseURL: `${API_BASE_URL}/crm`,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  constructor() {
    // Add auth token to requests
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Customer Management
  async getAllCustomers(filters?: CustomerFilters): Promise<PaginatedResponse<CustomerDto>> {
    const response = await this.api.get<PaginatedResponse<CustomerDto>>('/customers', {
      params: filters,
    });
    return response.data;
  }

  async getCustomerById(id: string): Promise<CustomerDto> {
    const response = await this.api.get<CustomerDto>(`/customers/${id}`);
    return response.data;
  }

  async createCustomer(customer: Partial<CustomerDto>): Promise<CustomerDto> {
    const response = await this.api.post<CustomerDto>('/customers', customer);
    return response.data;
  }

  async updateCustomer(id: string, customer: Partial<CustomerDto>): Promise<CustomerDto> {
    const response = await this.api.put<CustomerDto>(`/customers/${id}`, customer);
    return response.data;
  }

  async deleteCustomer(id: string): Promise<void> {
    await this.api.delete(`/customers/${id}`);
  }

  // Customer Segments
  async getSegments(): Promise<CustomerSegmentDto[]> {
    const response = await this.api.get<CustomerSegmentDto[]>('/segments');
    return response.data;
  }

  async getSegmentById(id: string): Promise<CustomerSegmentDto> {
    const response = await this.api.get<CustomerSegmentDto>(`/segments/${id}`);
    return response.data;
  }

  async createSegment(segment: Partial<CustomerSegmentDto>): Promise<CustomerSegmentDto> {
    const response = await this.api.post<CustomerSegmentDto>('/segments', segment);
    return response.data;
  }

  async getRFMMatrix(): Promise<RFMMatrixDto[]> {
    const response = await this.api.get<RFMMatrixDto[]>('/segments/rfm-matrix');
    return response.data;
  }

  // Loyalty Management
  async getLoyaltyPoints(customerId: string): Promise<number> {
    const response = await this.api.get<{ points: number }>(`/loyalty/${customerId}/points`);
    return response.data.points;
  }

  async addPoints(customerId: string, points: number, reason: string): Promise<LoyaltyPointTransaction> {
    const response = await this.api.post<LoyaltyPointTransaction>(`/loyalty/${customerId}/add-points`, {
      points,
      reason,
    });
    return response.data;
  }

  async redeemPoints(customerId: string, points: number, reason: string): Promise<LoyaltyPointTransaction> {
    const response = await this.api.post<LoyaltyPointTransaction>(`/loyalty/${customerId}/redeem-points`, {
      points,
      reason,
    });
    return response.data;
  }

  async getLoyaltyTransactions(customerId: string): Promise<LoyaltyPointTransaction[]> {
    const response = await this.api.get<LoyaltyPointTransaction[]>(`/loyalty/${customerId}/transactions`);
    return response.data;
  }

  // Communication
  async sendEmail(customerIds: string[], subject: string, content: string): Promise<void> {
    await this.api.post('/communication/email', {
      customerIds,
      subject,
      content,
    });
  }

  async sendSMS(customerIds: string[], message: string): Promise<void> {
    await this.api.post('/communication/sms', {
      customerIds,
      message,
    });
  }

  async getCommunicationHistory(customerId: string): Promise<CommunicationHistoryDto[]> {
    const response = await this.api.get<CommunicationHistoryDto[]>(`/communication/${customerId}/history`);
    return response.data;
  }

  // Analytics
  async getCustomerStats(): Promise<CustomerStatsDto> {
    const response = await this.api.get<CustomerStatsDto>('/analytics/stats');
    return response.data;
  }

  async getChurnPrediction(customerId: string): Promise<ChurnPredictionDto> {
    const response = await this.api.get<ChurnPredictionDto>(`/analytics/${customerId}/churn-prediction`);
    return response.data;
  }

  async getCLV(customerId: string): Promise<number> {
    const response = await this.api.get<{ clv: number }>(`/analytics/${customerId}/clv`);
    return response.data.clv;
  }

  // Support
  async getTickets(customerId: string): Promise<SupportTicketDto[]> {
    const response = await this.api.get<SupportTicketDto[]>(`/support/${customerId}/tickets`);
    return response.data;
  }

  async createTicket(ticket: Partial<SupportTicketDto>): Promise<SupportTicketDto> {
    const response = await this.api.post<SupportTicketDto>('/support/tickets', ticket);
    return response.data;
  }

  async updateTicket(id: string, ticket: Partial<SupportTicketDto>): Promise<SupportTicketDto> {
    const response = await this.api.put<SupportTicketDto>(`/support/tickets/${id}`, ticket);
    return response.data;
  }

  async closeTicket(id: string): Promise<SupportTicketDto> {
    const response = await this.api.post<SupportTicketDto>(`/support/tickets/${id}/close`);
    return response.data;
  }

  // Booking History
  async getBookingHistory(customerId: string): Promise<BookingHistoryDto[]> {
    const response = await this.api.get<BookingHistoryDto[]>(`/customers/${customerId}/bookings`);
    return response.data;
  }

  // Payment History
  async getPaymentHistory(customerId: string): Promise<PaymentHistoryDto[]> {
    const response = await this.api.get<PaymentHistoryDto[]>(`/customers/${customerId}/payments`);
    return response.data;
  }

  // Activity Timeline
  async getActivityTimeline(customerId: string): Promise<ActivityDto[]> {
    const response = await this.api.get<ActivityDto[]>(`/customers/${customerId}/activities`);
    return response.data;
  }

  // Bulk Operations
  async addToSegment(customerIds: string[], segmentId: string): Promise<void> {
    await this.api.post('/customers/bulk/add-to-segment', {
      customerIds,
      segmentId,
    });
  }

  async exportCustomers(filters?: CustomerFilters): Promise<Blob> {
    const response = await this.api.get('/customers/export', {
      params: filters,
      responseType: 'blob',
    });
    return response.data;
  }
}

export const crmService = new CRMService();
export default crmService;
