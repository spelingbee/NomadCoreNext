import { NextResponse } from 'next/server'
import { mockGuests, mockBookings } from '@/lib/fixtures'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = (searchParams.get('q') || '').toLowerCase().trim()

  let result = mockGuests.map((g) => {
    const guestBookings = mockBookings.filter(
      (b) => b.guest.name.toLowerCase() === g.name.toLowerCase() || (g.phone && b.guest.phone === g.phone),
    )
    return {
      ...g,
      bookings: guestBookings.map((b) => ({
        id: b.id,
        checkIn: b.checkIn,
        checkOut: b.checkOut,
        status: b.status,
      })),
    }
  })

  if (q) {
    result = result.filter(
      (g) => g.name.toLowerCase().includes(q) || (g.phone && g.phone.includes(q)),
    )
  }

  return NextResponse.json(result)
}
