import { NextResponse } from 'next/server'
import { addDays, todayIso } from '@/lib/dates'
import { getSandboxState } from '@/lib/sandbox'
import { AvailabilityRow, AvailabilityCell } from '@/lib/types'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  // Defaults follow the property's calendar day, not the server's UTC clock,
  // so an unparameterised request returns the same window the calendar shows.
  const defaultFrom = todayIso()
  const fromIso = searchParams.get('from') || defaultFrom
  const toIso = searchParams.get('to') || addDays(defaultFrom, 14)

  const state = await getSandboxState()

  const fromDate = new Date(`${fromIso}T00:00:00Z`)
  const toDate = new Date(`${toIso}T00:00:00Z`)
  const diffDays = Math.max(1, Math.round((toDate.getTime() - fromDate.getTime()) / 86_400_000))

  const dateList: string[] = []
  for (let i = 0; i < diffDays; i++) {
    const d = new Date(fromDate.getTime() + i * 86_400_000)
    dateList.push(d.toISOString().slice(0, 10))
  }

  const roomRows: AvailabilityRow[] = state.rooms.map((room) => {
    const roomType = state.roomTypes.find((rt) => rt.id === room.roomTypeId)
    const cells: AvailabilityCell[] = dateList.map((dateStr) => {
      const activeBooking = state.bookings.find(
        (b) =>
          b.room.id === room.id &&
          b.status !== 'CANCELLED' &&
          b.checkIn <= dateStr &&
          b.checkOut > dateStr,
      )

      if (activeBooking) {
        return {
          date: dateStr,
          bookingId: activeBooking.id,
          status: activeBooking.status,
          guestName: activeBooking.guest.name,
        }
      }
      return { date: dateStr }
    })

    return {
      roomId: room.id,
      label: room.label,
      roomTypeName: roomType ? roomType.name : '',
      cells,
    }
  })

  return NextResponse.json({ rooms: roomRows })
}
