'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { useTranslations } from 'next-intl'

interface Props {
	initialName: string
	initialSlug: string
}

/**
 * Property settings form, ported from pages/settings.vue.
 *
 * The initial values arrive from the server as props. Nuxt used a reactive
 * object hydrated by useApi(); here the Server Component reads the sandbox and
 * passes two strings, and this component owns only the editing state.
 */
export default function PropertyForm({ initialName, initialSlug }: Props) {
	const t = useTranslations()
	const router = useRouter()
	const [isPending, startTransition] = useTransition()

	const [name, setName] = useState(initialName)
	const [slug, setSlug] = useState(initialSlug)
	const [isError, setIsError] = useState(false)
	const [message, setMessage] = useState('')
	const [busy, setBusy] = useState(false)

	async function save(event: React.FormEvent) {
		event.preventDefault()
		setBusy(true)
		setIsError(false)
		setMessage('')

		try {
			const res = await fetch('/api/properties/me', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, slug }),
			})

			if (!res.ok) {
				const body = (await res.json().catch(() => ({}))) as { error?: string }
				setIsError(true)
				setMessage(body.error === 'SLUG_TAKEN' ? t('settings.slugTaken') : t('settings.saveError'))
				return
			}

			setMessage(t('settings.saved'))
			startTransition(() => router.refresh())
		} catch {
			setIsError(true)
			setMessage(t('settings.saveError'))
		} finally {
			setBusy(false)
		}
	}

	return (
		<form className="card settings-form" onSubmit={save}>
			<label className="field">
				<span>{t('settings.propertyName')}</span>
				<input value={name} onChange={(e) => setName(e.target.value)} required />
			</label>

			<label className="field">
				<span>{t('settings.slug')}</span>
				<input value={slug} onChange={(e) => setSlug(e.target.value)} required />
				<small className="muted">{t('settings.slugHint')}</small>
			</label>

			{message ? (
				<p className={isError ? 'settings-error' : 'settings-ok'}>{message}</p>
			) : null}

			<button type="submit" className="primary" disabled={busy || isPending}>
				{t('settings.save')}
			</button>
		</form>
	)
}
