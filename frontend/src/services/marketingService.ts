import api from './api';

export interface Campaign {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'push' | 'mixed';
  status: 'draft' | 'scheduled' | 'running' | 'paused' | 'completed';
  channel: string[];
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  targetAudience: {
    segments: string[];
    count: number;
  };
  content: {
    subject?: string;
    body: string;
    template?: string;
  };
  vouchers?: string[];
  metrics: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    converted: number;
    revenue: number;
    roas: number;
  };
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface MarketingMetrics {
  totalCampaigns: number;
  activeCampaigns: number;
  totalBudget: number;
  totalSpent: number;
  totalRevenue: number;
  overallROAS: number;
  channelPerformance: Array<{
    channel: string;
    campaigns: number;
    sent: number;
    conversions: number;
    revenue: number;
    roas: number;
  }>;
}

export interface Voucher {
  id: string;
  code: string;
  name: string;
  type: 'percentage' | 'fixed' | 'freeHours';
  value: number;
  minPurchase?: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  perUserLimit: number;
  validFrom: string;
  validTo: string;
  applicableTo: {
    courtTypes?: string[];
    timeSlots?: string[];
    daysOfWeek?: number[];
  };
  status: 'active' | 'inactive' | 'expired';
  createdAt: string;
}

export interface ReferralProgram {
  id: string;
  name: string;
  active: boolean;
  referrerReward: {
    type: 'voucher' | 'points' | 'cash';
    value: number;
  };
  refereeReward: {
    type: 'voucher' | 'points' | 'cash';
    value: number;
  };
  conditions: {
    minBookings?: number;
    minSpend?: number;
  };
  metrics: {
    totalReferrers: number;
    totalReferees: number;
    successfulReferrals: number;
    revenue: number;
  };
}

export interface LoyaltyTier {
  id: string;
  name: string;
  level: number;
  requiredPoints: number;
  benefits: {
    discountPercentage: number;
    priorityBooking: boolean;
    freeHoursPerMonth: number;
    pointsMultiplier: number;
  };
  color: string;
}

export interface MarketingAutomation {
  id: string;
  name: string;
  trigger: {
    type: 'event' | 'date' | 'behavior';
    event?: string;
    conditions?: Record<string, any>;
  };
  actions: Array<{
    type: 'email' | 'sms' | 'push';
    delay: number;
    content: {
      subject?: string;
      body: string;
      template?: string;
    };
  }>;
  active: boolean;
  metrics: {
    triggered: number;
    completed: number;
    conversions: number;
  };
}

export interface ABTest {
  id: string;
  name: string;
  type: 'email' | 'sms' | 'landing';
  variants: Array<{
    id: string;
    name: string;
    trafficPercentage: number;
    content: any;
    metrics: {
      sent: number;
      conversions: number;
      conversionRate: number;
      revenue: number;
    };
  }>;
  status: 'draft' | 'running' | 'completed';
  winner?: string;
  startDate: string;
  endDate?: string;
}

export interface CustomerJourney {
  touchpoints: Array<{
    stage: string;
    channel: string;
    conversions: number;
    dropoffRate: number;
  }>;
  avgDuration: number;
  conversionRate: number;
}

class MarketingService {
  // Marketing Dashboard
  async getMarketingMetrics(venueId: string, dateRange: { start: string; end: string }): Promise<MarketingMetrics> {
    const response = await api.get(`/marketing/metrics`, {
      params: { venueId, ...dateRange },
    });
    return response.data;
  }

  // Campaign Management
  async getCampaigns(venueId: string, filters?: Partial<Campaign>): Promise<Campaign[]> {
    const response = await api.get(`/marketing/campaigns`, {
      params: { venueId, ...filters },
    });
    return response.data;
  }

  async getCampaign(id: string): Promise<Campaign> {
    const response = await api.get(`/marketing/campaigns/${id}`);
    return response.data;
  }

  async createCampaign(campaign: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt'>): Promise<Campaign> {
    const response = await api.post(`/marketing/campaigns`, campaign);
    return response.data;
  }

  async updateCampaign(id: string, updates: Partial<Campaign>): Promise<Campaign> {
    const response = await api.put(`/marketing/campaigns/${id}`, updates);
    return response.data;
  }

  async deleteCampaign(id: string): Promise<void> {
    await api.delete(`/marketing/campaigns/${id}`);
  }

  async launchCampaign(id: string): Promise<Campaign> {
    const response = await api.post(`/marketing/campaigns/${id}/launch`);
    return response.data;
  }

  async pauseCampaign(id: string): Promise<Campaign> {
    const response = await api.post(`/marketing/campaigns/${id}/pause`);
    return response.data;
  }

  // Audience Segmentation
  async getAudienceSegments(venueId: string): Promise<any[]> {
    const response = await api.get(`/marketing/audience/segments`, {
      params: { venueId },
    });
    return response.data;
  }

  async estimateAudienceSize(criteria: Record<string, any>): Promise<number> {
    const response = await api.post(`/marketing/audience/estimate`, criteria);
    return response.data.count;
  }

  // Email Builder
  async getEmailTemplates(): Promise<any[]> {
    const response = await api.get(`/marketing/email/templates`);
    return response.data;
  }

  async sendTestEmail(email: string, content: any): Promise<void> {
    await api.post(`/marketing/email/test`, { email, content });
  }

  // SMS Builder
  async sendTestSMS(phone: string, message: string): Promise<void> {
    await api.post(`/marketing/sms/test`, { phone, message });
  }

  async getSMSCredits(venueId: string): Promise<{ remaining: number; total: number }> {
    const response = await api.get(`/marketing/sms/credits`, {
      params: { venueId },
    });
    return response.data;
  }

  // Voucher Management
  async getVouchers(venueId: string, filters?: Partial<Voucher>): Promise<Voucher[]> {
    const response = await api.get(`/marketing/vouchers`, {
      params: { venueId, ...filters },
    });
    return response.data;
  }

  async getVoucher(id: string): Promise<Voucher> {
    const response = await api.get(`/marketing/vouchers/${id}`);
    return response.data;
  }

  async createVoucher(voucher: Omit<Voucher, 'id' | 'usedCount' | 'createdAt'>): Promise<Voucher> {
    const response = await api.post(`/marketing/vouchers`, voucher);
    return response.data;
  }

  async updateVoucher(id: string, updates: Partial<Voucher>): Promise<Voucher> {
    const response = await api.put(`/marketing/vouchers/${id}`, updates);
    return response.data;
  }

  async deleteVoucher(id: string): Promise<void> {
    await api.delete(`/marketing/vouchers/${id}`);
  }

  async validateVoucher(code: string, bookingAmount: number): Promise<{ valid: boolean; discount: number }> {
    const response = await api.post(`/marketing/vouchers/validate`, { code, bookingAmount });
    return response.data;
  }

  // Referral Program
  async getReferralProgram(venueId: string): Promise<ReferralProgram> {
    const response = await api.get(`/marketing/referral`, {
      params: { venueId },
    });
    return response.data;
  }

  async updateReferralProgram(id: string, updates: Partial<ReferralProgram>): Promise<ReferralProgram> {
    const response = await api.put(`/marketing/referral/${id}`, updates);
    return response.data;
  }

  async getReferralLeaderboard(venueId: string, limit: number = 10): Promise<any[]> {
    const response = await api.get(`/marketing/referral/leaderboard`, {
      params: { venueId, limit },
    });
    return response.data;
  }

  // Loyalty Program
  async getLoyaltyTiers(venueId: string): Promise<LoyaltyTier[]> {
    const response = await api.get(`/marketing/loyalty/tiers`, {
      params: { venueId },
    });
    return response.data;
  }

  async updateLoyaltyTier(id: string, updates: Partial<LoyaltyTier>): Promise<LoyaltyTier> {
    const response = await api.put(`/marketing/loyalty/tiers/${id}`, updates);
    return response.data;
  }

  async getLoyaltySettings(venueId: string): Promise<any> {
    const response = await api.get(`/marketing/loyalty/settings`, {
      params: { venueId },
    });
    return response.data;
  }

  async updateLoyaltySettings(venueId: string, settings: any): Promise<any> {
    const response = await api.put(`/marketing/loyalty/settings`, { venueId, ...settings });
    return response.data;
  }

  // Marketing Automation
  async getAutomations(venueId: string): Promise<MarketingAutomation[]> {
    const response = await api.get(`/marketing/automation`, {
      params: { venueId },
    });
    return response.data;
  }

  async createAutomation(automation: Omit<MarketingAutomation, 'id' | 'metrics'>): Promise<MarketingAutomation> {
    const response = await api.post(`/marketing/automation`, automation);
    return response.data;
  }

  async updateAutomation(id: string, updates: Partial<MarketingAutomation>): Promise<MarketingAutomation> {
    const response = await api.put(`/marketing/automation/${id}`, updates);
    return response.data;
  }

  async deleteAutomation(id: string): Promise<void> {
    await api.delete(`/marketing/automation/${id}`);
  }

  // A/B Testing
  async getABTests(venueId: string): Promise<ABTest[]> {
    const response = await api.get(`/marketing/ab-tests`, {
      params: { venueId },
    });
    return response.data;
  }

  async createABTest(test: Omit<ABTest, 'id'>): Promise<ABTest> {
    const response = await api.post(`/marketing/ab-tests`, test);
    return response.data;
  }

  async updateABTest(id: string, updates: Partial<ABTest>): Promise<ABTest> {
    const response = await api.put(`/marketing/ab-tests/${id}`, updates);
    return response.data;
  }

  async launchABTest(id: string): Promise<ABTest> {
    const response = await api.post(`/marketing/ab-tests/${id}/launch`);
    return response.data;
  }

  async declareWinner(testId: string, variantId: string): Promise<ABTest> {
    const response = await api.post(`/marketing/ab-tests/${testId}/winner`, { variantId });
    return response.data;
  }

  // Analytics
  async getMarketingAnalytics(
    venueId: string,
    dateRange: { start: string; end: string }
  ): Promise<{
    roi: number;
    cac: number;
    ltv: number;
    funnel: any[];
    customerJourney: CustomerJourney;
  }> {
    const response = await api.get(`/marketing/analytics`, {
      params: { venueId, ...dateRange },
    });
    return response.data;
  }

  async getCustomerJourney(venueId: string, customerId?: string): Promise<CustomerJourney> {
    const response = await api.get(`/marketing/analytics/customer-journey`, {
      params: { venueId, customerId },
    });
    return response.data;
  }
}

export default new MarketingService();
