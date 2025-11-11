import api from './api';

// Types
export interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: 'Admin' | 'Manager' | 'Receptionist' | 'Coach' | 'Maintenance';
  avatar?: string;
  status: 'active' | 'inactive' | 'on_leave';
  hireDate: string;
  contractType: 'full_time' | 'part_time' | 'contract';
  salary: number;
  commissionRate: number;
  venueId?: string;
  skills: string[];
  certifications: string[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  address: string;
  dateOfBirth: string;
  idNumber: string;
  bankAccount?: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface StaffFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  hireDate: string;
  contractType: string;
  salary: number;
  commissionRate: number;
  venueId?: string;
  skills: string[];
  certifications: string[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  address: string;
  dateOfBirth: string;
  idNumber: string;
  bankAccount?: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  };
}

export interface Shift {
  id: string;
  staffId: string;
  venueId: string;
  startTime: string;
  endTime: string;
  type: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShiftTemplate {
  id: string;
  name: string;
  type: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  startTime: string;
  endTime: string;
  daysOfWeek: number[]; // 0-6 (Sunday-Saturday)
  venueId: string;
  requiredStaff: number;
  createdAt: string;
}

export interface Attendance {
  id: string;
  staffId: string;
  shiftId: string;
  checkInTime?: string;
  checkOutTime?: string;
  checkInLocation?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  checkOutLocation?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  status: 'present' | 'absent' | 'late' | 'early_departure';
  notes?: string;
  createdAt: string;
}

export interface TimeOffRequest {
  id: string;
  staffId: string;
  type: 'vacation' | 'sick' | 'personal' | 'unpaid';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: string;
  notes?: string;
  createdAt: string;
}

export interface PerformanceMetric {
  id: string;
  staffId: string;
  period: string; // YYYY-MM
  totalShifts: number;
  completedShifts: number;
  lateCount: number;
  absentCount: number;
  bookingsHandled: number;
  revenue: number;
  commission: number;
  customerRating: number;
  totalReviews: number;
  kpiScore: number;
  achievements: string[];
  createdAt: string;
}

export interface Payroll {
  id: string;
  staffId: string;
  period: string; // YYYY-MM
  baseSalary: number;
  commission: number;
  bonus: number;
  overtime: number;
  deductions: {
    tax: number;
    insurance: number;
    advances: number;
    other: number;
  };
  netSalary: number;
  status: 'draft' | 'approved' | 'paid';
  paidAt?: string;
  notes?: string;
  createdAt: string;
}

// Staff CRUD
export const staffService = {
  // Get all staff
  getAll: async (params?: {
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    venueId?: string;
    search?: string;
  }): Promise<{ data: Staff[]; total: number; page: number; limit: number }> => {
    const response = await api.get('/staff', { params });
    return response.data;
  },

  // Get staff by ID
  getById: async (id: string): Promise<Staff> => {
    const response = await api.get(`/staff/${id}`);
    return response.data;
  },

  // Create staff
  create: async (data: StaffFormData): Promise<Staff> => {
    const response = await api.post('/staff', data);
    return response.data;
  },

  // Update staff
  update: async (id: string, data: Partial<StaffFormData>): Promise<Staff> => {
    const response = await api.put(`/staff/${id}`, data);
    return response.data;
  },

  // Delete staff
  delete: async (id: string): Promise<void> => {
    await api.delete(`/staff/${id}`);
  },

  // Get staff statistics
  getStatistics: async (venueId?: string): Promise<{
    total: number;
    active: number;
    byRole: Record<string, number>;
    byContractType: Record<string, number>;
  }> => {
    const response = await api.get('/staff/statistics', {
      params: { venueId },
    });
    return response.data;
  },
};

// Shift Management
export const shiftService = {
  // Get shifts
  getShifts: async (params?: {
    startDate?: string;
    endDate?: string;
    staffId?: string;
    venueId?: string;
    status?: string;
  }): Promise<Shift[]> => {
    const response = await api.get('/shifts', { params });
    return response.data;
  },

  // Get shift by ID
  getShiftById: async (id: string): Promise<Shift> => {
    const response = await api.get(`/shifts/${id}`);
    return response.data;
  },

  // Create shift
  createShift: async (data: {
    staffId: string;
    venueId: string;
    startTime: string;
    endTime: string;
    type: string;
    notes?: string;
  }): Promise<Shift> => {
    const response = await api.post('/shifts', data);
    return response.data;
  },

  // Update shift
  updateShift: async (id: string, data: Partial<Shift>): Promise<Shift> => {
    const response = await api.put(`/shifts/${id}`, data);
    return response.data;
  },

  // Delete shift
  deleteShift: async (id: string): Promise<void> => {
    await api.delete(`/shifts/${id}`);
  },

  // Bulk create shifts
  bulkCreate: async (shifts: Array<{
    staffId: string;
    venueId: string;
    startTime: string;
    endTime: string;
    type: string;
  }>): Promise<Shift[]> => {
    const response = await api.post('/shifts/bulk', { shifts });
    return response.data;
  },

  // Get shift templates
  getTemplates: async (venueId?: string): Promise<ShiftTemplate[]> => {
    const response = await api.get('/shifts/templates', {
      params: { venueId },
    });
    return response.data;
  },

  // Create shift template
  createTemplate: async (data: Omit<ShiftTemplate, 'id' | 'createdAt'>): Promise<ShiftTemplate> => {
    const response = await api.post('/shifts/templates', data);
    return response.data;
  },

  // Apply template
  applyTemplate: async (
    templateId: string,
    startDate: string,
    endDate: string,
    staffIds: string[]
  ): Promise<Shift[]> => {
    const response = await api.post(`/shifts/templates/${templateId}/apply`, {
      startDate,
      endDate,
      staffIds,
    });
    return response.data;
  },
};

// Attendance Management
export const attendanceService = {
  // Get attendance records
  getAttendance: async (params?: {
    startDate?: string;
    endDate?: string;
    staffId?: string;
    shiftId?: string;
    status?: string;
  }): Promise<Attendance[]> => {
    const response = await api.get('/attendance', { params });
    return response.data;
  },

  // Check in
  checkIn: async (data: {
    staffId: string;
    shiftId: string;
    location?: {
      latitude: number;
      longitude: number;
      address: string;
    };
  }): Promise<Attendance> => {
    const response = await api.post('/attendance/check-in', data);
    return response.data;
  },

  // Check out
  checkOut: async (
    attendanceId: string,
    location?: {
      latitude: number;
      longitude: number;
      address: string;
    }
  ): Promise<Attendance> => {
    const response = await api.post(`/attendance/${attendanceId}/check-out`, {
      location,
    });
    return response.data;
  },

  // Get attendance summary
  getSummary: async (staffId: string, month: string): Promise<{
    totalShifts: number;
    present: number;
    absent: number;
    late: number;
    earlyDeparture: number;
    attendanceRate: number;
  }> => {
    const response = await api.get(`/attendance/summary/${staffId}`, {
      params: { month },
    });
    return response.data;
  },
};

// Time Off Management
export const timeOffService = {
  // Get time off requests
  getRequests: async (params?: {
    staffId?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<TimeOffRequest[]> => {
    const response = await api.get('/time-off', { params });
    return response.data;
  },

  // Create time off request
  createRequest: async (data: {
    staffId: string;
    type: string;
    startDate: string;
    endDate: string;
    reason: string;
  }): Promise<TimeOffRequest> => {
    const response = await api.post('/time-off', data);
    return response.data;
  },

  // Approve/Reject request
  updateStatus: async (
    id: string,
    status: 'approved' | 'rejected',
    notes?: string
  ): Promise<TimeOffRequest> => {
    const response = await api.put(`/time-off/${id}/status`, {
      status,
      notes,
    });
    return response.data;
  },

  // Get time off balance
  getBalance: async (staffId: string): Promise<{
    vacation: { total: number; used: number; remaining: number };
    sick: { total: number; used: number; remaining: number };
    personal: { total: number; used: number; remaining: number };
  }> => {
    const response = await api.get(`/time-off/balance/${staffId}`);
    return response.data;
  },
};

// Performance Management
export const performanceService = {
  // Get performance metrics
  getMetrics: async (params?: {
    staffId?: string;
    period?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<PerformanceMetric[]> => {
    const response = await api.get('/performance', { params });
    return response.data;
  },

  // Get staff KPI
  getKPI: async (staffId: string, period: string): Promise<PerformanceMetric> => {
    const response = await api.get(`/performance/${staffId}/${period}`);
    return response.data;
  },

  // Update KPI
  updateKPI: async (
    staffId: string,
    period: string,
    data: Partial<PerformanceMetric>
  ): Promise<PerformanceMetric> => {
    const response = await api.put(`/performance/${staffId}/${period}`, data);
    return response.data;
  },

  // Get leaderboard
  getLeaderboard: async (
    period: string,
    metric: 'revenue' | 'bookings' | 'rating' | 'kpiScore'
  ): Promise<Array<{ staff: Staff; value: number; rank: number }>> => {
    const response = await api.get('/performance/leaderboard', {
      params: { period, metric },
    });
    return response.data;
  },

  // Get performance trends
  getTrends: async (
    staffId: string,
    startPeriod: string,
    endPeriod: string
  ): Promise<{
    periods: string[];
    revenue: number[];
    bookings: number[];
    rating: number[];
    kpiScore: number[];
  }> => {
    const response = await api.get(`/performance/trends/${staffId}`, {
      params: { startPeriod, endPeriod },
    });
    return response.data;
  },
};

// Payroll Management
export const payrollService = {
  // Get payroll records
  getPayrolls: async (params?: {
    staffId?: string;
    period?: string;
    status?: string;
  }): Promise<Payroll[]> => {
    const response = await api.get('/payroll', { params });
    return response.data;
  },

  // Generate payroll
  generatePayroll: async (period: string, staffIds?: string[]): Promise<Payroll[]> => {
    const response = await api.post('/payroll/generate', {
      period,
      staffIds,
    });
    return response.data;
  },

  // Update payroll
  updatePayroll: async (id: string, data: Partial<Payroll>): Promise<Payroll> => {
    const response = await api.put(`/payroll/${id}`, data);
    return response.data;
  },

  // Approve payroll
  approvePayroll: async (id: string): Promise<Payroll> => {
    const response = await api.post(`/payroll/${id}/approve`);
    return response.data;
  },

  // Mark as paid
  markAsPaid: async (id: string): Promise<Payroll> => {
    const response = await api.post(`/payroll/${id}/paid`);
    return response.data;
  },

  // Get payroll summary
  getSummary: async (period: string): Promise<{
    totalStaff: number;
    totalBaseSalary: number;
    totalCommission: number;
    totalBonus: number;
    totalDeductions: number;
    totalNetSalary: number;
    byStatus: Record<string, number>;
  }> => {
    const response = await api.get('/payroll/summary', {
      params: { period },
    });
    return response.data;
  },

  // Calculate commission
  calculateCommission: async (
    staffId: string,
    period: string
  ): Promise<{
    totalRevenue: number;
    commissionRate: number;
    commission: number;
    breakdown: Array<{
      bookingId: string;
      amount: number;
      commission: number;
    }>;
  }> => {
    const response = await api.get(`/payroll/commission/${staffId}/${period}`);
    return response.data;
  },
};

export default {
  staff: staffService,
  shift: shiftService,
  attendance: attendanceService,
  timeOff: timeOffService,
  performance: performanceService,
  payroll: payrollService,
};
