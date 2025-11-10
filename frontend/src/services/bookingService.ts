import api from './api'
import { BookingStatus } from '@/types'

// Enums
export enum BookingType {
  Single = 1,
  Recurring = 2,
  Group = 3
}

// DTOs
export interface BookingDto {
  id: string
  courtId: string
  userId: string
  startTime: string
  endTime: string
  status: BookingStatus
  type: BookingType
  totalAmount: number
  paidAmount: number
  remainingAmount: number
  numberOfPlayers: number
  notes?: string
  cancellationReason?: string
  courtName?: string
  userName?: string
  venueName?: string
  createdAt: string
}

export interface CreateBookingDto {
  courtId: string
  userId: string
  startTime: string
  endTime: string
  type?: BookingType
  numberOfPlayers: number
  notes?: string
  isRecurring?: boolean
  recurrencePattern?: string
}

export interface UpdateBookingDto {
  startTime: string
  endTime: string
  numberOfPlayers: number
  notes?: string
}

export interface BookingQueryDto {
  courtId?: string
  userId?: string
  startDate?: string
  endDate?: string
  status?: BookingStatus
  pageNumber?: number
  pageSize?: number
}

// Booking Service
export const bookingService = {
  // Get all bookings with optional filters
  async getAll(query?: BookingQueryDto) {
    const params = new URLSearchParams()

    if (query?.courtId) params.append('courtId', query.courtId)
    if (query?.userId) params.append('userId', query.userId)
    if (query?.startDate) params.append('startDate', query.startDate)
    if (query?.endDate) params.append('endDate', query.endDate)
    if (query?.status) params.append('status', query.status.toString())
    if (query?.pageNumber) params.append('pageNumber', query.pageNumber.toString())
    if (query?.pageSize) params.append('pageSize', query.pageSize.toString())

    const queryString = params.toString()
    const url = queryString ? `/bookings?${queryString}` : '/bookings'

    const response = await api.get<{ success: boolean; data: BookingDto[] }>(url)
    return response.data.data || []
  },

  // Get booking by ID
  async getById(id: string) {
    const response = await api.get<{ success: boolean; data: BookingDto }>(`/bookings/${id}`)
    return response.data.data
  },

  // Get upcoming bookings for a user
  async getUpcoming(userId: string) {
    const response = await api.get<{ success: boolean; data: BookingDto[] }>(`/bookings/upcoming/${userId}`)
    return response.data.data || []
  },

  // Create new booking
  async create(data: CreateBookingDto) {
    const response = await api.post<{ success: boolean; data: BookingDto }>('/bookings', data)
    return response.data.data
  },

  // Update booking
  async update(id: string, data: UpdateBookingDto) {
    const response = await api.put<{ success: boolean; data: BookingDto }>(`/bookings/${id}`, data)
    return response.data.data
  },

  // Confirm booking
  async confirm(id: string) {
    const response = await api.post<{ success: boolean; data: BookingDto }>(`/bookings/${id}/confirm`)
    return response.data.data
  },

  // Cancel booking with reason
  async cancel(id: string, reason: string) {
    const response = await api.post<{ success: boolean; data: BookingDto }>(
      `/bookings/${id}/cancel`,
      { reason }
    )
    return response.data.data
  },

  // Complete booking
  async complete(id: string) {
    const response = await api.post<{ success: boolean; data: BookingDto }>(`/bookings/${id}/complete`)
    return response.data.data
  },

  // Helper methods
  async getByCourtAndDate(courtId: string, startDate: string, endDate: string) {
    return this.getAll({ courtId, startDate, endDate })
  },

  async getByUserAndStatus(userId: string, status: BookingStatus) {
    return this.getAll({ userId, status })
  },

  async getPendingBookings() {
    return this.getAll({ status: BookingStatus.Pending })
  },

  async getConfirmedBookings() {
    return this.getAll({ status: BookingStatus.Confirmed })
  },

  // Calculate duration
  calculateDuration(startTime: string, endTime: string): number {
    const start = new Date(startTime)
    const end = new Date(endTime)
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60)
  },

  // Check if can cancel
  canCancel(booking: BookingDto, hoursBeforeStart: number = 2): boolean {
    if (booking.status === BookingStatus.Cancelled || booking.status === BookingStatus.Completed) {
      return false
    }

    const startTime = new Date(booking.startTime)
    const now = new Date()
    const hoursUntilStart = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60)

    return hoursUntilStart >= hoursBeforeStart
  },

  // Check if upcoming
  isUpcoming(booking: BookingDto): boolean {
    const startTime = new Date(booking.startTime)
    const now = new Date()
    return startTime > now && booking.status === BookingStatus.Confirmed
  },

  // Check if active
  isActive(booking: BookingDto): boolean {
    const startTime = new Date(booking.startTime)
    const endTime = new Date(booking.endTime)
    const now = new Date()
    return now >= startTime && now <= endTime && booking.status === BookingStatus.Confirmed
  },
}

export default bookingService
