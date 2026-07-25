import Link from 'next/link'
import { getLocale, getTranslations } from 'next-intl/server'
import LocaleSwitcher from '@/components/LocaleSwitcher'
import LogoutButton from '@/components/LogoutButton'
import PropertyForm from '@/components/PropertyForm'
import { getSandboxState } from '@/lib/sandbox'
import { localeHref } from '@/lib/locale-path'

/**
 * Settings, ported from pages/settings.vue.
 *
 * A server shell that reads the sandbox once and composes three small client
 * islands: the property form, the locale switcher and the logout button.
 */
export default async function SettingsPage() {
	const t = await getTranslations()
	const locale = await getLocale()
	const state = await getSandboxState()

	return (
		<div className="settings-page">
			<header className="settings-head">
				<h1>{t('settings.title')}</h1>
			</header>

			<section>
				<h2>{t('settings.property')}</h2>
				<PropertyForm
					initialName={state.property.name}
					initialSlug={state.property.slug ?? ''}
				/>
			</section>

			<section>
				<h2>{t('settings.subscription')}</h2>
				<div className="card settings-billing">
					<p className="settings-plan">
						{state.billing.isPro ? t('settings.planPro') : t('settings.planFree')}
					</p>
					{state.billing.validUntil ? (
						<p className="muted">{state.billing.validUntil}</p>
					) : null}
				</div>
			</section>

			<section>
				<h2>{t('settings.language')}</h2>
				<div className="card">
					<LocaleSwitcher label={t('settings.language')} />
				</div>
			</section>

			<section>
				<h2>{t('rooms.title')}</h2>
				{/* .link-row is the rule the flattened stylesheet actually defines;
				    .settings-link was invented and matched nothing. */}
				<Link className="card link-row" href={localeHref(locale, '/rooms')}>
					<span>{t('settings.roomsLink')}</span>
					<span aria-hidden="true">→</span>
				</Link>
			</section>

			<LogoutButton label={t('settings.logout')} />
		</div>
	)
}
