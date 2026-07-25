import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json()
  if (!body.phone || !body.code) {
    return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 400 })
  }
  return NextResponse.json({ accessToken: 'mock-jwt-token-nomadcore-12345' })
}
