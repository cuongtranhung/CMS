import api from './api'
import { UserRole } from '@/types'

export interface CustomerDto {
  id: string
  fullName: string
  email: string
  phone: string
  role: UserRole
  avatarUrl?: string
  isActive: boolean
  isMember: boolean
  membershipTier?: string
  createdAt: string
}

export interface CreateCustomerDto {
  fullName: string
  phone: string
  email?: string
  isMember?: boolean
}

export interface SearchCustomerDto {
  searchTerm: string
}

export const customerService = {
  // Search customers by phone or email
  async search(searchTerm: string) {
    const response = await api.get<{ success: boolean; data: CustomerDto[] }>(
      `/users/search?term=${encodeURIComponent(searchTerm)}`
    )
    return response.data.data || []
  },

  // Get customer by ID
  async getById(id: string) {
    const response = await api.get<{ success: boolean; data: CustomerDto }>(`/users/${id}`)
    return response.data.data
  },

  // Create quick customer
  async createQuick(data: CreateCustomerDto) {
    const customerData = {
      ...data,
      role: UserRole.Customer,
      password: 'TempPassword123!', // Temporary password
      isActive: true,
    }
    const response = await api.post<{ success: boolean; data: CustomerDto }>('/users', customerData)
    return response.data.data
  },

  // Get all customers
  async getAll() {
    const response = await api.get<{ success: boolean; data: CustomerDto[] }>('/users?role=1')
    return response.data.data || []
  },
}

export default customerService
