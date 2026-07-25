import { getTranslations } from 'next-intl/server'

export default async function HomePage() {
  const t = await getTranslations('today')
  return (
    <main className="p-6">
      <h1 className="text-2xl font-bold">{t('title')}</h1>
      <p className="text-gray-600 mt-2">NomadCore Next.js App Router</p>
    </main>
  )
}
