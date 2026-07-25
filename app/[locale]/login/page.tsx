'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { localeHref } from '@/lib/locale-path'

/**
 * Ported from pages/login.vue.
 *
 * This page lives outside the (app) route group, which is how it opts out of
 * the top bar and tab bar. In Nuxt that was `definePageMeta({ layout: false })`.
 *
 * The whole screen is a Client Component: one small form, local state only, no
 * server data to read. The access token is never handled here — /api/auth/verify
 * sets an httpOnly cookie, so the browser holds no token in JavaScript.
 */
export default function LoginPage() {
	const t = useTranslations()
	const locale = useLocale()
	const router = useRouter()

	const [step, setStep] = useState<'phone' | 'code'>('phone')
	const [phone, setPhone] = useState('')
	const [code, setCode] = useState('')
	const [devCode, setDevCode] = useState('')
	const [error, setError] = useState('')
	const [busy, setBusy] = useState(false)

	async function requestOtp(event: React.FormEvent) {
		event.preventDefault()
		setError('')
		setBusy(true)
		try {
			const res = await fetch('/api/auth/otp', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ phone }),
			})
			if (!res.ok) throw new Error('otp')
			const data = (await res.json()) as { devCode?: string }
			setDevCode(data.devCode ?? '')
			setStep('code')
		} catch {
			setError(t('login.error'))
		} finally {
			setBusy(false)
		}
	}

	async function verify(event: React.FormEvent) {
		event.preventDefault()
		setError('')
		setBusy(true)
		try {
			const res = await fetch('/api/auth/verify', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ phone, code }),
			})
			if (!res.ok) throw new Error('verify')

			// One navigation call, deliberately.
			//
			// This used to be router.refresh() followed by router.replace(), which
			// silently did nothing: they are two independently scheduled
			// transitions, refresh() re-rendered the *current* route (/login) and
			// the replace() was dropped. No error, no warning — the page just sat
			// there with a valid session cookie.
			//
			// Nuxt had `await navigateTo('/')`, a single atomic call. There is no
			// equivalent here, so the rule is: never pair refresh() with a
			// navigation. replace() alone fetches the destination fresh, since
			// every page in this app reads cookies() and is therefore dynamic.
			// proxy.ts is the backstop: it bounces an authed visitor off /login.
			router.replace(localeHref(locale, '/'))
		} catch {
			setError(t('login.error'))
		} finally {
			setBusy(false)
		}
	}

	return (
		// Class names follow globals.css, which was flattened from the Vue SFC.
		// The first version invented .login-page / .login-box / .login-logo, none of
		// which the stylesheet defines, so the screen rendered unstyled.
		<div className="login">
			<div className="login-brand">
				<span className="logo-mark">N</span>
				<strong>NomadCore</strong>
				<p className="muted">{t('login.subtitle')}</p>
			</div>

			<div>

				{step === 'phone' ? (
					<form className="login-form" onSubmit={requestOtp}>
						<label className="field">
							<span>{t('login.phone')}</span>
							<input
								type="tel"
								inputMode="tel"
								autoComplete="tel"
								placeholder="+996 700 000 000"
								value={phone}
								onChange={(e) => setPhone(e.target.value)}
								required
							/>
						</label>
						<button type="submit" className="primary" disabled={busy}>
							{t('login.sendCode')}
						</button>
					</form>
				) : (
					<form className="login-form" onSubmit={verify}>
						<label className="field">
							<span>{t('login.code')}</span>
							<input
								type="text"
								inputMode="numeric"
								autoComplete="one-time-code"
								maxLength={4}
								value={code}
								onChange={(e) => setCode(e.target.value)}
								required
							/>
						</label>

						{devCode ? (
							<p className="login-hint muted">{t('login.devCodeHint', { code: devCode })}</p>
						) : null}

						<button type="submit" className="primary" disabled={busy}>
							{t('login.verify')}
						</button>
						<button type="button" className="linklike" onClick={() => setStep('phone')} disabled={busy}>
							{t('login.changePhone')}
						</button>
					</form>
				)}

				{error ? <p className="form-error">{error}</p> : null}
			</div>
		</div>
	)
}
