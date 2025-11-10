import api from './api'
import { Venue } from '@/types'

export interface VenueDto {
  id: string
  name: string
  address: string
  city: string
  district: string
  phone: string
  email: string
  latitude: number
  longitude: number
  description?: string
  logoUrl?: string
  openingTime: string
  closingTime: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export const venueService = {
  // Get all venues
  async getAll() {
    const response = await api.get<{ success: boolean; data: VenueDto[] }>('/venues')
    return response.data.data
  },

  // Get venues by city
  async getByCity(city: string) {
    const response = await api.get<{ success: boolean; data: VenueDto[] }>(`/venues/by-city/${city}`)
    return response.data.data
  },

  // Get active venues
  async getActive() {
    const response = await api.get<{ success: boolean; data: VenueDto[] }>('/venues/active')
    return response.data.data
  },

  // Get venue by ID
  async getById(id: string) {
    const response = await api.get<{ success: boolean; data: VenueDto }>(`/venues/${id}`)
    return response.data.data
  },
}
