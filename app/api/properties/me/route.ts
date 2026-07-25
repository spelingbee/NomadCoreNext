import { NextResponse } from 'next/server'
import { mockProperty } from '@/lib/fixtures'

export async function GET() {
  return NextResponse.json(mockProperty)
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { name, region, slug } = body

  if (slug && slug !== mockProperty.slug) {
    if (slug === 'taken-slug') {
      return NextResponse.json(
        { code: 'SLUG_TAKEN', message: 'This slug is already taken' },
        { status: 400 },
      )
    }
  }

  if (name !== undefined) mockProperty.name = name
  if (region !== undefined) mockProperty.region = region
  if (slug !== undefined) mockProperty.slug = slug

  return NextResponse.json(mockProperty)
}
