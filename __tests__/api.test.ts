import { describe, it, expect } from 'vitest'
import { GET as getBookings, POST as createBooking } from '@/app/api/bookings/route'
import { GET as getAvailability } from '@/app/api/availability/route'
import { GET as getGuests } from '@/app/api/guests/route'

describe('Standalone Route Handlers API Test', () => {
  it('GET /api/bookings should return initial bookings array', async () => {
    const req = new Request('http://localhost:3000/api/bookings')
    const res = await getBookings(req)
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(Array.isArray(json)).toBe(true)
    expect(json.length).toBeGreaterThan(0)
  })

  it('GET /api/availability should calculate grid matrix', async () => {
    const req = new Request('http://localhost:3000/api/availability?from=2026-07-25&to=2026-08-08')
    const res = await getAvailability(req)
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.rooms).toBeDefined()
    expect(json.rooms.length).toBeGreaterThan(0)
    expect(json.rooms[0].cells.length).toBe(14)
  })

  it('POST /api/bookings should reject overbooking conflicts with 409', async () => {
    const req = new Request('http://localhost:3000/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        roomId: 'room-101',
        checkIn: new Date().toISOString().slice(0, 10),
        checkOut: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10),
        guestName: 'Conflict Test',
      }),
    })
    const res = await createBooking(req)
    expect(res.status).toBe(409)
    const json = await res.json()
    expect(json.code).toBe('OVERBOOKING')
  })

  it('GET /api/guests should return guest directory', async () => {
    const req = new Request('http://localhost:3000/api/guests')
    const res = await getGuests(req)
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(Array.isArray(json)).toBe(true)
    expect(json[0]).toHaveProperty('name')
  })
})
