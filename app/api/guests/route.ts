import { NextResponse } from 'next/server'
import { getSandboxState } from '@/lib/sandbox'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = (searchParams.get('q') || '').toLowerCase().trim()

  const state = await getSandboxState()

  let result = state.guests.map((g) => {
    const guestBookings = state.bookings.filter(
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
