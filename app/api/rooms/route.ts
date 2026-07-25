import { NextResponse } from 'next/server'
import { mockRooms } from '@/lib/fixtures'
import { Room } from '@/lib/types'

export async function GET() {
  return NextResponse.json(mockRooms)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { label, roomTypeId } = body

  if (!label || !roomTypeId) {
    return NextResponse.json({ error: 'MISSING_FIELDS' }, { status: 400 })
  }

  const newRoom: Room = {
    id: `room-${Date.now()}`,
    label,
    roomTypeId,
  }

  mockRooms.push(newRoom)
  return NextResponse.json(newRoom, { status: 201 })
}
