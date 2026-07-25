import { NextResponse } from 'next/server'
import { mockRooms, mockRoomTypes, mockBookings } from '@/lib/fixtures'
import { AvailabilityRow, AvailabilityCell } from '@/lib/types'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const fromIso = searchParams.get('from') || new Date().toISOString().slice(0, 10)
  const toIso = searchParams.get('to') || new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10)

  const fromDate = new Date(`${fromIso}T00:00:00Z`)
  const toDate = new Date(`${toIso}T00:00:00Z`)
  const diffDays = Math.max(1, Math.round((toDate.getTime() - fromDate.getTime()) / 86_400_000))

  const dateList: string[] = []
  for (let i = 0; i < diffDays; i++) {
    const d = new Date(fromDate.getTime() + i * 86_400_000)
    dateList.push(d.toISOString().slice(0, 10))
  }

  const roomRows: AvailabilityRow[] = mockRooms.map((room) => {
    const roomType = mockRoomTypes.find((rt) => rt.id === room.roomTypeId)
    const cells: AvailabilityCell[] = dateList.map((dateStr) => {
      const activeBooking = mockBookings.find(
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
