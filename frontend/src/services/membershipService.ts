import api from './api'

// Enums
export enum MembershipStatus {
  Active = 1,
  Expired = 2,
  Suspended = 3,
  Cancelled = 4
}

export enum PlanType {
  HourPack = 1,
  Monthly = 2,
  Quarterly = 3,
  Annual = 4,
  Family = 5,
  Corporate = 6
}

// DTOs
export interface MembershipPlanDto {
  id: string
  name: string
  description: string
  planType: PlanType
  price: number
  duration: number // days
  hours?: number // null for unlimited
  discount: number // percentage
  benefits: string[]
  isActive: boolean
  maxUsers: number
  sports: string[] // pickleball, tennis, etc
  tags: string[]
  freezeAllowed: boolean
  freezeMaxDays: number
  autoRenewDiscount: number
  loyaltyPoints: number
  guestPassesPerMonth: number
  priorityBooking: boolean
  activeMemberCount: number
  monthlyRevenue: number
  rating: number
  reviewCount: number
  createdAt: string
  updatedAt: string
}

export interface MembershipDto {
  id: string
  userId: string
  planId: string
  planName: string
  userName: string
  userPhone: string
  userEmail: string
  startDate: string
  endDate: string
  status: MembershipStatus
  points: number
  totalSpent: number
  autoRenew: boolean
  autoRenewPaymentMethod?: string
  hoursUsed?: number
  hoursTotal?: number
  daysUsed: number
  daysTotal: number
  sessionsCount: number
  freezeDaysRemaining: number
  createdAt: string
  updatedAt: string
}

export interface CreateMembershipDto {
  userId: string
  planId: string
  startDate: string
  autoRenew?: boolean
  paymentMethod?: string
}

export interface UpdateMembershipDto {
  autoRenew?: boolean
  paymentMethod?: string
  notes?: string
}

export interface UsageStatsDto {
  memberId: string
  daysUsed: number
  daysTotal: number
  hoursUsed?: number
  hoursTotal?: number
  sessionsCount: number
  totalValue: number
  savings: number
  savingsPercentage: number
  recentSessions: SessionDto[]
}

export interface SessionDto {
  date: string
  startTime: string
  endTime: string
  courtName: string
  duration: number
  status: string
}

export interface MembershipStatisticsDto {
  totalPlans: number
  activeMembersCount: number
  monthlyRevenue: number
  growthRate: number
  churnRate: number
  expiringCount: number
  renewalRate: number
  averageLTV: number
  averageDuration: number
}

export interface CreatePlanDto {
  name: string
  description: string
  planType: PlanType
  price: number
  duration: number
  hours?: number
  discount: number
  benefits: string[]
  maxUsers: number
  sports: string[]
  tags: string[]
  freezeAllowed: boolean
  freezeMaxDays: number
  autoRenewDiscount: number
  loyaltyPoints: number
  guestPassesPerMonth: number
  priorityBooking: boolean
}

export interface UpdatePlanDto {
  name?: string
  description?: string
  price?: number
  duration?: number
  hours?: number
  discount?: number
  benefits?: string[]
  maxUsers?: number
  sports?: string[]
  tags?: string[]
  freezeAllowed?: boolean
  freezeMaxDays?: number
  autoRenewDiscount?: number
  loyaltyPoints?: number
  guestPassesPerMonth?: number
  priorityBooking?: boolean
  isActive?: boolean
}

export interface MembershipQueryDto {
  planId?: string
  status?: MembershipStatus
  autoRenew?: boolean
  expiringInDays?: number
  search?: string
  pageNumber?: number
  pageSize?: number
}

// Membership Service
export const membershipService = {
  // ============ Plans Management ============

  // Get all plans
  async getPlans(activeOnly: boolean = false) {
    const url = activeOnly ? '/memberships/plans?activeOnly=true' : '/memberships/plans'
    const response = await api.get<{ success: boolean; data: MembershipPlanDto[] }>(url)
    return response.data.data || []
  },

  // Get plan by ID
  async getPlanById(id: string) {
    const response = await api.get<{ success: boolean; data: MembershipPlanDto }>(`/memberships/plans/${id}`)
    return response.data.data
  },

  // Create new plan
  async createPlan(data: CreatePlanDto) {
    const response = await api.post<{ success: boolean; data: MembershipPlanDto }>('/memberships/plans', data)
    return response.data.data
  },

  // Update plan
  async updatePlan(id: string, data: UpdatePlanDto) {
    const response = await api.put<{ success: boolean; data: MembershipPlanDto }>(`/memberships/plans/${id}`, data)
    return response.data.data
  },

  // Delete plan (soft delete)
  async deletePlan(id: string) {
    const response = await api.delete<{ success: boolean }>(`/memberships/plans/${id}`)
    return response.data.success
  },

  // Activate/Deactivate plan
  async togglePlanStatus(id: string, isActive: boolean) {
    const response = await api.patch<{ success: boolean; data: MembershipPlanDto }>(
      `/memberships/plans/${id}/status`,
      { isActive }
    )
    return response.data.data
  },

  // ============ Members Management ============

  // Get all members with filters
  async getMembers(query?: MembershipQueryDto) {
    const params = new URLSearchParams()

    if (query?.planId) params.append('planId', query.planId)
    if (query?.status) params.append('status', query.status.toString())
    if (query?.autoRenew !== undefined) params.append('autoRenew', query.autoRenew.toString())
    if (query?.expiringInDays) params.append('expiringInDays', query.expiringInDays.toString())
    if (query?.search) params.append('search', query.search)
    if (query?.pageNumber) params.append('pageNumber', query.pageNumber.toString())
    if (query?.pageSize) params.append('pageSize', query.pageSize.toString())

    const queryString = params.toString()
    const url = queryString ? `/memberships?${queryString}` : '/memberships'

    const response = await api.get<{ success: boolean; data: MembershipDto[] }>(url)
    return response.data.data || []
  },

  // Get member by ID
  async getMemberById(id: string) {
    const response = await api.get<{ success: boolean; data: MembershipDto }>(`/memberships/${id}`)
    return response.data.data
  },

  // Get member by user ID
  async getMemberByUserId(userId: string) {
    const response = await api.get<{ success: boolean; data: MembershipDto }>(`/memberships/user/${userId}`)
    return response.data.data
  },

  // Create new membership
  async createMember(data: CreateMembershipDto) {
    const response = await api.post<{ success: boolean; data: MembershipDto }>('/memberships', data)
    return response.data.data
  },

  // Update membership
  async updateMember(id: string, data: UpdateMembershipDto) {
    const response = await api.put<{ success: boolean; data: MembershipDto }>(`/memberships/${id}`, data)
    return response.data.data
  },

  // ============ Usage Tracking ============

  // Get usage statistics
  async getUsageStats(memberId: string) {
    const response = await api.get<{ success: boolean; data: UsageStatsDto }>(`/memberships/${memberId}/usage`)
    return response.data.data
  },

  // Track usage (called after booking completion)
  async trackUsage(memberId: string, bookingId: string) {
    const response = await api.post<{ success: boolean }>(
      `/memberships/${memberId}/track-usage`,
      { bookingId }
    )
    return response.data.success
  },

  // ============ Actions ============

  // Freeze membership
  async freeze(memberId: string, days: number, reason?: string) {
    const response = await api.post<{ success: boolean; data: MembershipDto }>(
      `/memberships/${memberId}/freeze`,
      { days, reason }
    )
    return response.data.data
  },

  // Unfreeze membership
  async unfreeze(memberId: string) {
    const response = await api.post<{ success: boolean; data: MembershipDto }>(
      `/memberships/${memberId}/unfreeze`
    )
    return response.data.data
  },

  // Upgrade membership
  async upgrade(memberId: string, newPlanId: string) {
    const response = await api.post<{ success: boolean; data: MembershipDto }>(
      `/memberships/${memberId}/upgrade`,
      { newPlanId }
    )
    return response.data.data
  },

  // Downgrade membership
  async downgrade(memberId: string, newPlanId: string) {
    const response = await api.post<{ success: boolean; data: MembershipDto }>(
      `/memberships/${memberId}/downgrade`,
      { newPlanId }
    )
    return response.data.data
  },

  // Cancel membership
  async cancel(memberId: string, reason: string) {
    const response = await api.post<{ success: boolean; data: MembershipDto }>(
      `/memberships/${memberId}/cancel`,
      { reason }
    )
    return response.data.data
  },

  // Renew membership
  async renew(memberId: string) {
    const response = await api.post<{ success: boolean; data: MembershipDto }>(
      `/memberships/${memberId}/renew`
    )
    return response.data.data
  },

  // ============ Analytics ============

  // Get overall statistics
  async getStatistics() {
    const response = await api.get<{ success: boolean; data: MembershipStatisticsDto }>('/memberships/statistics')
    return response.data.data
  },

  // Get expiring members
  async getExpiringMembers(days: number = 7) {
    const response = await api.get<{ success: boolean; data: MembershipDto[] }>(
      `/memberships/expiring?days=${days}`
    )
    return response.data.data || []
  },

  // Get renewal rate
  async getRenewalRate(months: number = 3) {
    const response = await api.get<{ success: boolean; data: number }>(
      `/memberships/analytics/renewal-rate?months=${months}`
    )
    return response.data.data
  },

  // ============ Helper Methods ============

  // Calculate progress percentage
  calculateProgress(membership: MembershipDto): number {
    if (membership.hoursTotal && membership.hoursTotal > 0) {
      return Math.round(((membership.hoursUsed || 0) / membership.hoursTotal) * 100)
    }
    return Math.round((membership.daysUsed / membership.daysTotal) * 100)
  },

  // Check if membership is expiring soon
  isExpiringSoon(membership: MembershipDto, daysThreshold: number = 7): boolean {
    const endDate = new Date(membership.endDate)
    const now = new Date()
    const daysRemaining = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    return daysRemaining > 0 && daysRemaining <= daysThreshold
  },

  // Get status color
  getStatusColor(status: MembershipStatus): string {
    switch (status) {
      case MembershipStatus.Active:
        return 'success'
      case MembershipStatus.Expired:
        return 'error'
      case MembershipStatus.Suspended:
        return 'warning'
      case MembershipStatus.Cancelled:
        return 'default'
      default:
        return 'default'
    }
  },

  // Get status label
  getStatusLabel(status: MembershipStatus): string {
    switch (status) {
      case MembershipStatus.Active:
        return 'Đang hoạt động'
      case MembershipStatus.Expired:
        return 'Hết hạn'
      case MembershipStatus.Suspended:
        return 'Tạm dừng'
      case MembershipStatus.Cancelled:
        return 'Đã hủy'
      default:
        return 'Không xác định'
    }
  },

  // Get plan type label
  getPlanTypeLabel(type: PlanType): string {
    switch (type) {
      case PlanType.HourPack:
        return 'Gói giờ chơi'
      case PlanType.Monthly:
        return 'Theo tháng'
      case PlanType.Quarterly:
        return 'Theo quý'
      case PlanType.Annual:
        return 'Theo năm'
      case PlanType.Family:
        return 'Gia đình'
      case PlanType.Corporate:
        return 'Doanh nghiệp'
      default:
        return 'Không xác định'
    }
  },

  // Format currency
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount)
  },

  // Calculate days remaining
  getDaysRemaining(endDate: string): number {
    const end = new Date(endDate)
    const now = new Date()
    const diff = end.getTime() - now.getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  },
}

export default membershipService
