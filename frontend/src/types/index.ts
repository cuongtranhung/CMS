// Core entity types

export enum CourtType {
  Pickleball = 1,
  Tennis = 2
}

export enum CourtStatus {
  Available = 1,
  Occupied = 2,
  Maintenance = 3,
  Reserved = 4
}

export enum BookingStatus {
  Pending = 1,
  Confirmed = 2,
  Completed = 3,
  Cancelled = 4,
  NoShow = 5
}

export enum UserRole {
  Customer = 1,
  Receptionist = 2,
  Coach = 3,
  Manager = 4,
  Admin = 5
}

export interface BaseEntity {
  id: string
  createdAt: string
  updatedAt: string
  createdBy?: string
  updatedBy?: string
  deletedAt?: string
  isDeleted: boolean
}

export interface Venue extends BaseEntity {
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
}

export interface Court extends BaseEntity {
  venueId: string
  name: string
  courtNumber: string
  type: CourtType
  status: CourtStatus
  hasLighting: boolean
  isIndoor: boolean
  maxPlayers: number
  features?: string
}

export interface User extends BaseEntity {
  fullName: string
  email: string
  phone: string
  role: UserRole
  avatarUrl?: string
  isActive: boolean
}

export interface Booking extends BaseEntity {
  courtId: string
  userId: string
  startTime: string
  endTime: string
  status: BookingStatus
  totalAmount: number
  paidAmount: number
  remainingAmount: number
  numberOfPlayers: number
  court?: Court
  user?: User
}

// Re-export auth types
export type { User as AuthUser, LoginCredentials, LoginResponse, AuthContextType, AuthError } from './auth'
