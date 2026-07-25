import { NextResponse } from 'next/server'
import { mockBilling } from '@/lib/fixtures'

export async function GET() {
  return NextResponse.json(mockBilling)
}
