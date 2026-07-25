import { NextResponse } from 'next/server'
import { mockRoomTypes } from '@/lib/fixtures'
import { RoomType } from '@/lib/types'

export async function GET() {
  return NextResponse.json(mockRoomTypes)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { name, capacity, basePrice } = body

  if (!name) {
    return NextResponse.json({ error: 'NAME_REQUIRED' }, { status: 400 })
  }

  const newType: RoomType = {
    id: `rt-${Date.now()}`,
    name,
    capacity: Number(capacity) || 2,
    basePrice: String(basePrice || '2000'),
  }

  mockRoomTypes.push(newType)
  return NextResponse.json(newType, { status: 201 })
}
