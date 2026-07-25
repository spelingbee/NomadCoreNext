import { NextResponse } from 'next/server'
import { getSandboxState } from '@/lib/sandbox'

export async function GET() {
  const state = await getSandboxState()
  return NextResponse.json(state.billing)
}
