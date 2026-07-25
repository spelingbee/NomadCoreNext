import { NextResponse } from 'next/server'
import { mockBookings, mockRooms, mockRoomTypes, mockGuests } from '@/lib/fixtures'
import { Booking } from '@/lib/types'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const from = searchParams.get('from')
  const to = searchParams.get('to')

  let filtered = [...mockBookings]
  if (from && to) {
    filtered = filtered.filter((b) => b.checkIn <= to && b.checkOut >= from)
  }
  return NextResponse.json(filtered)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { roomId, checkIn, checkOut, guestName, guestPhone } = body

  if (!roomId || !checkIn || !checkOut || !guestName) {
    return NextResponse.json({ error: 'MISSING_FIELDS' }, { status: 400 })
  }

  // Check overbooking conflict
  const conflict = mockBookings.some(
    (b) =>
      b.room.id === roomId &&
      b.status !== 'CANCELLED' &&
      b.checkIn < checkOut &&
      b.checkOut > checkIn,
  )

  if (conflict) {
    return NextResponse.json(
      { code: 'OVERBOOKING', message: 'These dates are already taken' },
      { status: 409 },
    )
  }

  const room = mockRooms.find((r) => r.id === roomId)
  const roomType = mockRoomTypes.find((rt) => rt.id === room?.roomTypeId)

  const newBooking: Booking = {
    id: `b-${Date.now()}`,
    status: 'HOLD',
    source: 'DIRECT',
    checkIn,
    checkOut,
    priceTotal: roomType ? roomType.basePrice : '2500',
    guest: { name: guestName, phone: guestPhone },
    room: {
      id: roomId,
      label: room ? room.label : '№101',
      roomType: roomType ? { name: roomType.name } : undefined,
    },
  }

  mockBookings.push(newBooking)

  // Update or add guest
  let guest = mockGuests.find(
    (g) => g.name.toLowerCase() === guestName.toLowerCase() || (guestPhone && g.phone === guestPhone),
  )
  if (!guest) {
    guest = { id: `g-${Date.now()}`, name: guestName, phone: guestPhone }
    mockGuests.push(guest)
  }

  return NextResponse.json(newBooking, { status: 201 })
}
