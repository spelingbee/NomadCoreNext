'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { localeHref, stripLocale } from '@/lib/locale-path'

/**
 * Ported from layouts/default.vue.
 *
 * This is the only part of the chrome that has to run in the browser: it needs
 * navigator.onLine and the current pathname. Everything it wraps stays a Server
 * Component, because children are passed through as a prop rather than
 * imported.
 */
export default function AppShell({ children }: { children: ReactNode }) {
	const t = useTranslations()
	const locale = useLocale()
	const pathname = usePathname()
	const currentPath = stripLocale(pathname)

	// Direct port of the onMounted / onBeforeUnmount pair in default.vue.
	// The initial value must be `false` rather than `!navigator.onLine`: the
	// server renders this markup too, and reading navigator during render would
	// both crash on the server and cause a hydration mismatch in the browser.
	const [isOffline, setIsOffline] = useState(false)

	useEffect(() => {
		function updateOnline() {
			setIsOffline(!navigator.onLine)
		}

		updateOnline()
		window.addEventListener('online', updateOnline)
		window.addEventListener('offline', updateOnline)

		return () => {
			window.removeEventListener('online', updateOnline)
			window.removeEventListener('offline', updateOnline)
		}
	}, [])

	return (
		<div className="app">
			<header className="topbar">
				<strong className="logo">NomadCore</strong>
				{isOffline ? (
					<span className="sync" title={t('sync.offlineFull')}>
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
							<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
						</svg>
						{t('sync.offline')}
					</span>
				) : (
					<span className="sync quiet">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
							<path d="M20 6 9 17l-5-5" />
						</svg>
						{t('sync.synced')}
					</span>
				)}
			</header>

			<main className="content">{children}</main>

			<nav className="tabbar">
				<Link href={localeHref(locale, '/')} className={`tab${currentPath === '/' ? ' active' : ''}`}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
						<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
						<path d="M9 22V12h6v10" />
					</svg>
					<span>{t('nav.today')}</span>
				</Link>

				<Link href={localeHref(locale, '/calendar')} className={`tab${currentPath === '/calendar' ? ' active' : ''}`}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
						<rect x="3" y="4" width="18" height="18" rx="2" />
						<path d="M16 2v4M8 2v4M3 10h18" />
					</svg>
					<span>{t('nav.calendar')}</span>
				</Link>

				<Link href={localeHref(locale, '/guests')} className={`tab${currentPath === '/guests' ? ' active' : ''}`}>
					<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
						<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
						<circle cx="9" cy="7" r="4" />
						<path d="M22 21v-2a4 4 0 0 0-3-3.87" />
						<path d="M16 3.13a4 4 0 0 1 0 7.75" />
					</svg>
					<span>{t('nav.guests')}</span>
				</Link>

				<Link href={localeHref(locale, '/settings')} className={`tab${currentPath === '/settings' || currentPath === '/rooms' ? ' active' : ''}`}>
					<svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
						<circle cx="5" cy="12" r="2" />
						<circle cx="12" cy="12" r="2" />
						<circle cx="19" cy="12" r="2" />
					</svg>
					<span>{t('nav.more')}</span>
				</Link>
			</nav>
		</div>
	)
}
