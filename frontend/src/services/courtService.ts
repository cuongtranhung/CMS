import api from './api'
import { Court, CourtStatus, CourtType } from '@/types'

export interface CourtDto {
  id: string
  tenantId: string
  venueId: string
  venueName: string
  name: string
  displayOrder: number
  sportType: string
  courtSurface: string | null
  status: string
  basePricePeak: number | null
  basePriceOffPeak: number | null
  isPubliclyBookable: boolean
  publicDisplayName: string | null
  publicDescription: string | null
  courtNumber: string | null
  hasLighting: boolean | null
  isIndoor: boolean | null
  maxPlayers: number | null
  features: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateCourtDto {
  venueId: string
  name: string
  courtNumber: string
  type: CourtType
  surface: number
  hasLighting: boolean
  isIndoor: boolean
  maxPlayers: number
  features?: string
}

export interface UpdateCourtDto {
  name: string
  courtNumber: string
  type: CourtType
  surface: number
  status: CourtStatus
  hasLighting: boolean
  isIndoor: boolean
  maxPlayers: number
  features?: string
}

export const courtService = {
  // Get all courts
  async getAll() {
    const response = await api.get<{ success: boolean; data: CourtDto[] }>('/courts')
    return response.data.data
  },

  // Get courts by venue
  async getByVenue(venueId: string) {
    const response = await api.get<{ success: boolean; data: CourtDto[] }>(`/courts/by-venue/${venueId}`)
    return response.data.data
  },

  // Get court by ID
  async getById(id: string) {
    const response = await api.get<{ success: boolean; data: CourtDto }>(`/courts/${id}`)
    return response.data.data
  },

  // Get courts by status
  async getByStatus(status: CourtStatus) {
    const response = await api.get<{ success: boolean; data: CourtDto[] }>(`/courts/by-status/${status}`)
    return response.data.data
  },

  // Check available courts
  async checkAvailability(venueId: string, startTime: string, endTime: string) {
    const response = await api.post<{ success: boolean; data: CourtDto[] }>('/courts/available', {
      venueId,
      startTime,
      endTime,
    })
    return response.data.data
  },

  // Create court
  async create(data: CreateCourtDto) {
    const response = await api.post<{ success: boolean; data: CourtDto }>('/courts', data)
    return response.data.data
  },

  // Update court
  async update(id: string, data: UpdateCourtDto) {
    const response = await api.put<{ success: boolean; data: CourtDto }>(`/courts/${id}`, data)
    return response.data.data
  },

  // Update court status
  async updateStatus(id: string, status: CourtStatus) {
    const response = await api.patch<{ success: boolean; data: CourtDto }>(`/courts/${id}/status`, status)
    return response.data.data
  },

  // Delete court
  async delete(id: string) {
    const response = await api.delete<{ success: boolean; data: boolean }>(`/courts/${id}`)
    return response.data.data
  },
}
