import { Booking, RoomType, Room, Guest, Property, Billing } from './types'

const todayIso = new Date().toISOString().slice(0, 10)
const tomorrowIso = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)
const dayAfterIso = new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10)

export let mockProperty: Property = {
  name: 'Nomad Haven Guest House',
  region: 'Issyk-Kul, Cholpon-Ata',
  slug: 'nomad-haven',
}

export let mockBilling: Billing = {
  plan: 'PRO',
  isPro: true,
  validUntil: '2027-12-31',
}

export let mockRoomTypes: RoomType[] = [
  { id: 'rt-1', name: 'Стандарт 2-местный', capacity: 2, basePrice: '2500' },
  { id: 'rt-2', name: 'Люкс семейный', capacity: 4, basePrice: '4500' },
]

export let mockRooms: Room[] = [
  { id: 'room-101', label: '№101', roomTypeId: 'rt-1' },
  { id: 'room-102', label: '№102', roomTypeId: 'rt-1' },
  { id: 'room-201', label: '№201', roomTypeId: 'rt-2' },
]

export let mockGuests: Guest[] = [
  { id: 'g-1', name: 'Айбек Исаев', phone: '+996700112233' },
  { id: 'g-2', name: 'Елена Смирнова', phone: '+79161234567' },
]

export let mockBookings: Booking[] = [
  {
    id: 'b-101',
    status: 'HOLD',
    source: 'TELEGRAM_BOT',
    checkIn: todayIso,
    checkOut: tomorrowIso,
    priceTotal: '2500',
    guest: { name: 'Айбек Исаев', phone: '+996700112233' },
    room: { id: 'room-101', label: '№101', roomType: { name: 'Стандарт 2-местный' } },
  },
  {
    id: 'b-102',
    status: 'CONFIRMED',
    source: 'DIRECT',
    checkIn: todayIso,
    checkOut: dayAfterIso,
    priceTotal: '5000',
    guest: { name: 'Елена Смирнова', phone: '+79161234567' },
    room: { id: 'room-102', label: '№102', roomType: { name: 'Стандарт 2-местный' } },
  },
]
