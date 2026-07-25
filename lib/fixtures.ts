import { isoDaysFromToday } from './dates'
import { Booking, RoomType, Room, Guest, Property, Billing } from './types'

/**
 * Demo seed data.
 *
 * Kept in English so the sandbox reads consistently in every locale: the UI
 * chrome is translated, but this content is data, not copy, and a Russian room
 * type under an English header just looks like a half-finished translation.
 * Prices stay in KGS because that is the market the product was built for.
 */

export function getTodayIso(): string {
  return isoDaysFromToday(0)
}

export function getTomorrowIso(): string {
  return isoDaysFromToday(1)
}

export function getDayAfterIso(): string {
  return isoDaysFromToday(2)
}

export function getSeedProperty(): Property {
  return {
    name: 'Nomad Haven Guest House',
    region: 'Issyk-Kul, Cholpon-Ata',
    slug: 'nomad-haven',
  }
}

export function getSeedBilling(): Billing {
  return {
    plan: 'PRO',
    isPro: true,
    validUntil: '2027-12-31',
  }
}

export function getSeedRoomTypes(): RoomType[] {
  return [
    { id: 'rt-1', name: 'Standard Double', capacity: 2, basePrice: '2500' },
    { id: 'rt-2', name: 'Family Suite', capacity: 4, basePrice: '4500' },
  ]
}

export function getSeedRooms(): Room[] {
  return [
    { id: 'room-101', label: '№101', roomTypeId: 'rt-1' },
    { id: 'room-102', label: '№102', roomTypeId: 'rt-1' },
    { id: 'room-201', label: '№201', roomTypeId: 'rt-2' },
  ]
}

export function getSeedGuests(): Guest[] {
  return [
    { id: 'g-1', name: 'Aibek Isaev', phone: '+996700112233' },
    { id: 'g-2', name: 'Elena Smirnova', phone: '+996555487120' },
    { id: 'g-3', name: 'Marco Rossi', phone: '+393401122334' },
    { id: 'g-4', name: 'Anna Weber', phone: '+491701234567' },
  ]
}

/**
 * Seven bookings across the two-week availability window.
 *
 * Enough to make the grid look like a working property instead of an empty
 * template, while every room's date ranges stay strictly disjoint — the seed
 * must never contain the overbooking the API is supposed to reject.
 *
 * Today deliberately has one arrival and no departures, so the dashboard keeps
 * a single pending bot request as its focal point.
 */
export function getSeedBookings(): Booking[] {
  const standard = { name: 'Standard Double' }
  const suite = { name: 'Family Suite' }

  return [
    {
      id: 'b-101',
      status: 'HOLD',
      source: 'TELEGRAM_BOT',
      checkIn: isoDaysFromToday(0),
      checkOut: isoDaysFromToday(1),
      priceTotal: '2500',
      guest: { name: 'Aibek Isaev', phone: '+996700112233' },
      room: { id: 'room-101', label: '№101', roomType: standard },
    },
    {
      id: 'b-102',
      status: 'CONFIRMED',
      source: 'DIRECT',
      checkIn: isoDaysFromToday(0),
      checkOut: isoDaysFromToday(2),
      priceTotal: '5000',
      guest: { name: 'Elena Smirnova', phone: '+996555487120' },
      room: { id: 'room-102', label: '№102', roomType: standard },
    },
    {
      id: 'b-103',
      status: 'CONFIRMED',
      source: 'TELEGRAM_BOT',
      checkIn: isoDaysFromToday(1),
      checkOut: isoDaysFromToday(4),
      priceTotal: '13500',
      guest: { name: 'Marco Rossi', phone: '+393401122334' },
      room: { id: 'room-201', label: '№201', roomType: suite },
    },
    {
      id: 'b-104',
      status: 'CONFIRMED',
      source: 'DIRECT',
      checkIn: isoDaysFromToday(2),
      checkOut: isoDaysFromToday(5),
      priceTotal: '7500',
      guest: { name: 'Anna Weber', phone: '+491701234567' },
      room: { id: 'room-101', label: '№101', roomType: standard },
    },
    {
      id: 'b-105',
      status: 'HOLD',
      source: 'TELEGRAM_BOT',
      checkIn: isoDaysFromToday(3),
      checkOut: isoDaysFromToday(6),
      priceTotal: '7500',
      guest: { name: 'Aibek Isaev', phone: '+996700112233' },
      room: { id: 'room-102', label: '№102', roomType: standard },
    },
    {
      id: 'b-106',
      status: 'CONFIRMED',
      source: 'DIRECT',
      checkIn: isoDaysFromToday(5),
      checkOut: isoDaysFromToday(8),
      priceTotal: '13500',
      guest: { name: 'Elena Smirnova', phone: '+996555487120' },
      room: { id: 'room-201', label: '№201', roomType: suite },
    },
    {
      id: 'b-107',
      status: 'CONFIRMED',
      source: 'TELEGRAM_BOT',
      checkIn: isoDaysFromToday(6),
      checkOut: isoDaysFromToday(9),
      priceTotal: '7500',
      guest: { name: 'Marco Rossi', phone: '+393401122334' },
      room: { id: 'room-101', label: '№101', roomType: standard },
    },
  ]
}
