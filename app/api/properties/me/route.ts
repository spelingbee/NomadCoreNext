import { NextResponse } from 'next/server'
import { getSandboxState, saveSandboxState } from '@/lib/sandbox'

export async function GET() {
  const state = await getSandboxState()
  return NextResponse.json(state.property)
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { name, region, slug } = body

  const state = await getSandboxState()

  if (slug && slug !== state.property.slug) {
    if (slug === 'taken-slug') {
      return NextResponse.json(
        { code: 'SLUG_TAKEN', message: 'This slug is already taken' },
        { status: 400 },
      )
    }
  }

  if (name !== undefined) state.property.name = name
  if (region !== undefined) state.property.region = region
  if (slug !== undefined) state.property.slug = slug

  await saveSandboxState(state)

  return NextResponse.json(state.property)
}
