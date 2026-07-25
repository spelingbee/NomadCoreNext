import { NextResponse } from 'next/server'
import { getSandboxState, saveSandboxState } from '@/lib/sandbox'

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const body = await request.json()
  const { status } = body

  const state = await getSandboxState()
  const booking = state.bookings.find((b) => b.id === id)

  if (!booking) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 })
  }

  booking.status = status
  await saveSandboxState(state)

  return NextResponse.json(booking)
}
