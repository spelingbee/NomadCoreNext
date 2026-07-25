import AppShell from '@/components/AppShell'

/**
 * Layout for every authenticated screen.
 *
 * Nuxt used layouts/default.vue for these routes and `definePageMeta({ layout:
 * false })` to opt /login out. Next has no opt-out flag, so the opposite shape
 * is used: the shell lives in a route group layout, and /login simply sits
 * outside that group.
 */
export default function AppGroupLayout({ children }: { children: React.ReactNode }) {
	return <AppShell>{children}</AppShell>
}
