import { NextResponse } from 'next/server'
import { mockBookings } from '@/lib/fixtures'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const body = await request.json()
  const { status } = body

  const booking = mockBookings.find((b) => b.id === id)
  if (!booking) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
  }

  booking.status = status
  return NextResponse.json(booking)
}
