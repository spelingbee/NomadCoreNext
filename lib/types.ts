export type BookingStatus = 'HOLD' | 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED'

export interface Booking {
  id: string
  status: BookingStatus
  source: string
  checkIn: string
  checkOut: string
  priceTotal: string
  guest: {
    name: string
    phone?: string
  }
  room: {
    id: string
    label: string
    roomType?: {
      name: string
    }
  }
}

export interface RoomType {
  id: string
  name: string
  capacity: number
  basePrice: string
}

export interface Room {
  id: string
  label: string
  roomTypeId: string
}

export interface Guest {
  id: string
  name: string
  phone?: string
  bookings?: Array<{
    id: string
    checkIn: string
    checkOut: string
    status: BookingStatus
  }>
}

export interface Property {
  name: string
  region?: string
  slug?: string | null
}

export interface Billing {
  plan: 'FREE' | 'PRO'
  isPro: boolean
  validUntil?: string | null
}

export interface AvailabilityCell {
  date: string
  bookingId?: string
  status?: BookingStatus
  guestName?: string
}

export interface AvailabilityRow {
  roomId: string
  label: string
  roomTypeName: string
  cells: AvailabilityCell[]
}
