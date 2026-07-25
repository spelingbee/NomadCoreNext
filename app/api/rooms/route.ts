import { NextResponse } from 'next/server'
import { getSandboxState, saveSandboxState } from '@/lib/sandbox'
import { Room } from '@/lib/types'

export async function GET() {
  const state = await getSandboxState()
  return NextResponse.json(state.rooms)
}

export async function POST(request: Request) {
  const body = await request.json()
  const { label, roomTypeId } = body

  if (!label || !roomTypeId) {
    return NextResponse.json({ error: 'MISSING_FIELDS' }, { status: 400 })
  }

  const state = await getSandboxState()

  const newRoom: Room = {
    id: `room-${Date.now()}`,
    label,
    roomTypeId,
  }

  state.rooms.push(newRoom)
  await saveSandboxState(state)

  return NextResponse.json(newRoom, { status: 201 })
}
