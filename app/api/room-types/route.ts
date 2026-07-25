import { NextResponse } from 'next/server'
import { getSandboxState, saveSandboxState } from '@/lib/sandbox'
import { RoomType } from '@/lib/types'

export async function GET() {
  const state = await getSandboxState()
  return NextResponse.json(state.roomTypes)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { name, capacity, basePrice } = body

  if (!name) {
    return NextResponse.json({ error: 'NAME_REQUIRED' }, { status: 400 })
  }

  const state = await getSandboxState()

  const newType: RoomType = {
    id: `rt-${Date.now()}`,
    name,
    capacity: Number(capacity) || 2,
    basePrice: String(basePrice || '2000'),
  }

  state.roomTypes.push(newType)
  await saveSandboxState(state)

  return NextResponse.json(newType, { status: 201 })
}
