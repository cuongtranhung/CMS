import api from './api';

export interface KPIMetrics {
  totalRevenue: number;
  revenueGrowth: number;
  bookingCount: number;
  bookingGrowth: number;
  utilizationRate: number;
  utilizationChange: number;
  avgBookingValue: number;
  avgValueChange: number;
  customerRetention: number;
  retentionChange: number;
  netProfit: number;
  profitMargin: number;
}

export interface RevenueBreakdown {
  bySource: Array<{ name: string; value: number; percentage: number }>;
  byPaymentMethod: Array<{ name: string; value: number; percentage: number }>;
  byTimeSlot: Array<{ hour: number; revenue: number }>;
  byDayOfWeek: Array<{ day: string; revenue: number }>;
  byCourtType: Array<{ type: string; revenue: number }>;
}

export interface RevenueTrend {
  date: string;
  revenue: number;
  bookings: number;
  customers: number;
}

export interface CourtUtilization {
  courtId: string;
  courtName: string;
  utilizationRate: number;
  totalHours: number;
  bookedHours: number;
  revenue: number;
  peakHours: string[];
}

export interface UtilizationHeatmap {
  courtId: string;
  courtName: string;
  dayOfWeek: number;
  hour: number;
  utilizationRate: number;
  bookingCount: number;
}

export interface CohortData {
  cohortMonth: string;
  cohortSize: number;
  retentionByMonth: number[];
}

export interface ProfitLossStatement {
  period: string;
  revenue: {
    courtBookings: number;
    memberships: number;
    equipmentRental: number;
    other: number;
    total: number;
  };
  cogs: {
    staffSalaries: number;
    utilities: number;
    maintenance: number;
    other: number;
    total: number;
  };
  grossProfit: number;
  operatingExpenses: {
    marketing: number;
    administrative: number;
    depreciation: number;
    other: number;
    total: number;
  };
  ebitda: number;
  interestTax: number;
  netProfit: number;
  profitMargin: number;
}

export interface CashFlowStatement {
  period: string;
  operating: {
    netIncome: number;
    depreciation: number;
    accountsReceivable: number;
    accountsPayable: number;
    total: number;
  };
  investing: {
    equipmentPurchases: number;
    facilityImprovements: number;
    total: number;
  };
  financing: {
    loanProceeds: number;
    loanRepayments: number;
    dividends: number;
    total: number;
  };
  netCashFlow: number;
  openingBalance: number;
  closingBalance: number;
}

export interface AgingReport {
  customerId: string;
  customerName: string;
  totalAmount: number;
  current: number;
  days30: number;
  days60: number;
  days90: number;
  days90Plus: number;
}

export interface BookingMetrics {
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  noShowBookings: number;
  conversionRate: number;
  cancellationRate: number;
  noShowRate: number;
  avgBookingValue: number;
  avgLeadTime: number;
}

export interface StaffPerformance {
  staffId: string;
  staffName: string;
  bookingsHandled: number;
  revenueGenerated: number;
  customerSatisfaction: number;
  attendanceRate: number;
  performanceScore: number;
}

export interface PredictiveAnalysis {
  demandForecast: Array<{ date: string; predictedBookings: number; confidence: number }>;
  pricingRecommendations: Array<{
    courtId: string;
    timeSlot: string;
    currentPrice: number;
    recommendedPrice: number;
    expectedImpact: number;
  }>;
  revenueProjection: Array<{ month: string; projected: number; actual?: number }>;
}

export interface CustomReport {
  id: string;
  name: string;
  description: string;
  fields: string[];
  filters: Record<string, any>;
  groupBy: string[];
  sortBy: string;
  createdBy: string;
  createdAt: string;
}

export interface ScheduledReport {
  id: string;
  reportId: string;
  reportName: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  recipients: string[];
  format: 'excel' | 'pdf' | 'csv';
  nextRun: string;
  lastRun?: string;
  active: boolean;
}

class AnalyticsService {
  // KPIs & Executive Dashboard
  async getKPIMetrics(venueId: string, dateRange: { start: string; end: string }): Promise<KPIMetrics> {
    const response = await api.get(`/analytics/kpi`, {
      params: { venueId, ...dateRange },
    });
    return response.data;
  }

  async getRevenueTrends(
    venueId: string,
    dateRange: { start: string; end: string },
    granularity: 'day' | 'week' | 'month'
  ): Promise<RevenueTrend[]> {
    const response = await api.get(`/analytics/revenue/trends`, {
      params: { venueId, ...dateRange, granularity },
    });
    return response.data;
  }

  // Revenue Reports
  async getRevenueBreakdown(venueId: string, dateRange: { start: string; end: string }): Promise<RevenueBreakdown> {
    const response = await api.get(`/analytics/revenue/breakdown`, {
      params: { venueId, ...dateRange },
    });
    return response.data;
  }

  // Court Utilization
  async getCourtUtilization(venueId: string, dateRange: { start: string; end: string }): Promise<CourtUtilization[]> {
    const response = await api.get(`/analytics/courts/utilization`, {
      params: { venueId, ...dateRange },
    });
    return response.data;
  }

  async getUtilizationHeatmap(
    venueId: string,
    dateRange: { start: string; end: string }
  ): Promise<UtilizationHeatmap[]> {
    const response = await api.get(`/analytics/courts/heatmap`, {
      params: { venueId, ...dateRange },
    });
    return response.data;
  }

  // Customer Analytics
  async getCohortAnalysis(venueId: string, startMonth: string, months: number): Promise<CohortData[]> {
    const response = await api.get(`/analytics/customers/cohort`, {
      params: { venueId, startMonth, months },
    });
    return response.data;
  }

  // Financial Reports
  async getProfitLoss(venueId: string, period: string): Promise<ProfitLossStatement> {
    const response = await api.get(`/analytics/financial/profit-loss`, {
      params: { venueId, period },
    });
    return response.data;
  }

  async getCashFlow(venueId: string, period: string): Promise<CashFlowStatement> {
    const response = await api.get(`/analytics/financial/cash-flow`, {
      params: { venueId, period },
    });
    return response.data;
  }

  async getAgingReports(venueId: string, type: 'ar' | 'ap'): Promise<AgingReport[]> {
    const response = await api.get(`/analytics/financial/aging`, {
      params: { venueId, type },
    });
    return response.data;
  }

  // Operational Reports
  async getBookingMetrics(venueId: string, dateRange: { start: string; end: string }): Promise<BookingMetrics> {
    const response = await api.get(`/analytics/operations/booking-metrics`, {
      params: { venueId, ...dateRange },
    });
    return response.data;
  }

  // Staff Reports
  async getStaffPerformance(venueId: string, dateRange: { start: string; end: string }): Promise<StaffPerformance[]> {
    const response = await api.get(`/analytics/staff/performance`, {
      params: { venueId, ...dateRange },
    });
    return response.data;
  }

  // Predictive Analytics
  async getPredictiveAnalysis(venueId: string, horizon: number): Promise<PredictiveAnalysis> {
    const response = await api.get(`/analytics/predictive`, {
      params: { venueId, horizon },
    });
    return response.data;
  }

  // Custom Reports
  async getCustomReports(venueId: string): Promise<CustomReport[]> {
    const response = await api.get(`/analytics/custom-reports`, {
      params: { venueId },
    });
    return response.data;
  }

  async createCustomReport(report: Omit<CustomReport, 'id' | 'createdAt'>): Promise<CustomReport> {
    const response = await api.post(`/analytics/custom-reports`, report);
    return response.data;
  }

  async executeCustomReport(reportId: string, filters?: Record<string, any>): Promise<any[]> {
    const response = await api.post(`/analytics/custom-reports/${reportId}/execute`, { filters });
    return response.data;
  }

  // Scheduled Reports
  async getScheduledReports(venueId: string): Promise<ScheduledReport[]> {
    const response = await api.get(`/analytics/scheduled-reports`, {
      params: { venueId },
    });
    return response.data;
  }

  async createScheduledReport(report: Omit<ScheduledReport, 'id'>): Promise<ScheduledReport> {
    const response = await api.post(`/analytics/scheduled-reports`, report);
    return response.data;
  }

  async updateScheduledReport(id: string, updates: Partial<ScheduledReport>): Promise<ScheduledReport> {
    const response = await api.put(`/analytics/scheduled-reports/${id}`, updates);
    return response.data;
  }

  async deleteScheduledReport(id: string): Promise<void> {
    await api.delete(`/analytics/scheduled-reports/${id}`);
  }

  // Export
  async exportReport(
    reportType: string,
    format: 'excel' | 'pdf' | 'csv',
    params: Record<string, any>
  ): Promise<Blob> {
    const response = await api.post(
      `/analytics/export`,
      { reportType, ...params },
      {
        params: { format },
        responseType: 'blob',
      }
    );
    return response.data;
  }
}

export default new AnalyticsService();
