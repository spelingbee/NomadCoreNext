import { cookies } from 'next/headers'
import {
	getSeedBookings,
	getSeedGuests,
	getSeedRooms,
	getSeedRoomTypes,
	getSeedProperty,
	getSeedBilling,
} from './fixtures'
import { Booking, Room, RoomType, Guest, Property, Billing } from './types'

/**
 * Per-visitor demo state.
 *
 * The original NomadCore front end talks to a NestJS + Postgres API. This port
 * has no backend, so mutations are persisted into a cookie instead of module
 * scope: module-level `let` would be lost on every serverless cold start, which
 * would break the demo's main flow (create a booking, then see it in the grid).
 *
 * A cookie keeps each visitor in an isolated sandbox and survives across
 * requests without any infrastructure. Its cost is the ~4 KB browser limit,
 * which is why `saveSandboxState` trims the booking history.
 */

const COOKIE_NAME = 'nomadcore_sandbox'

/**
 * Conservative cap. Browsers allow ~4 KB per cookie, but the value is
 * percent-encoded and JSON is dense with structural characters ({, }, ", :)
 * that each cost three bytes once encoded, so the raw budget is far below 4 KB.
 */
const MAX_SERIALISED_CHARS = 1800

/** Never trim below this: an empty grid looks broken rather than demo-like. */
const MIN_BOOKINGS_KEPT = 2

export interface SandboxState {
	bookings: Booking[]
	rooms: Room[]
	roomTypes: RoomType[]
	guests: Guest[]
	property: Property
	billing: Billing
}

export function getSeedState(): SandboxState {
	return {
		bookings: getSeedBookings(),
		rooms: getSeedRooms(),
		roomTypes: getSeedRoomTypes(),
		guests: getSeedGuests(),
		property: getSeedProperty(),
		billing: getSeedBilling(),
	}
}

export async function getSandboxState(): Promise<SandboxState> {
	const seed = getSeedState()

	try {
		const cookieStore = await cookies()
		const raw = cookieStore.get(COOKIE_NAME)?.value
		if (!raw) return seed

		const parsed = JSON.parse(raw) as Partial<SandboxState>
		return {
			bookings: parsed.bookings ?? seed.bookings,
			rooms: parsed.rooms ?? seed.rooms,
			roomTypes: parsed.roomTypes ?? seed.roomTypes,
			guests: parsed.guests ?? seed.guests,
			property: parsed.property ?? seed.property,
			billing: parsed.billing ?? seed.billing,
		}
	} catch {
		// Two cases land here and both should fall back to a clean seed:
		//  - malformed cookie payload,
		//  - no request scope at all, which is how route handlers are called
		//    directly from Vitest.
		return seed
	}
}

export async function saveSandboxState(state: SandboxState): Promise<void> {
	try {
		const cookieStore = await cookies()

		// Trim oldest-first until the payload fits. A single fixed cap is not
		// enough: the seed alone is seven bookings, so one slice can still leave
		// the value over budget. Newest bookings are kept because those are the
		// ones the visitor just created.
		let bookings = state.bookings
		let payload = JSON.stringify(state)

		while (payload.length > MAX_SERIALISED_CHARS && bookings.length > MIN_BOOKINGS_KEPT) {
			bookings = bookings.slice(1)
			payload = JSON.stringify({ ...state, bookings })
		}

		cookieStore.set(COOKIE_NAME, payload, {
			path: '/',
			maxAge: 60 * 60 * 24 * 30,
			sameSite: 'lax',
		})
	} catch {
		// No request scope (unit tests): the mutation simply is not persisted.
	}
}
