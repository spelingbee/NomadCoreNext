import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.json()
  if (!body.phone) {
    return NextResponse.json({ error: 'PHONE_REQUIRED' }, { status: 400 })
  }
  return NextResponse.json({ devCode: '1234' })
}
