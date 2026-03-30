'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { searchProducts, OFFProduct } from '@/services/openFoodFacts'
import { SkeletonRow } from '@/components/ui/SkeletonRow'

export default function FoodSearchPage() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<OFFProduct[]>([])
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState<'all' | 'recent' | 'favorites'>('all')

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) { setResults([]); return }
    setLoading(true)
    try {
      const data = await searchProducts(q)
      setResults(data)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const t = setTimeout(() => doSearch(query), 400)
    return () => clearTimeout(t)
  }, [query, doSearch])

  function selectProduct(product: OFFProduct) {
    sessionStorage.setItem('foodDetailData', JSON.stringify(product))
    router.push('/food-detail')
  }

  return (
    <main className="min-h-screen bg-app-bg pb-20">
      <div className="max-w-[430px] mx-auto px-4 pt-6 space-y-4">
        <h1 className="text-2xl font-black" style={{ color: '#1A1A2E' }}>Rechercher</h1>

        <input
          type="text"
          placeholder="Rechercher un aliment…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          className="w-full h-14 px-4 rounded-2xl border border-gray-200 bg-white text-base outline-none focus:border-brand-purple"
        />

        {/* Quick actions */}
        <div className="flex gap-2">
          {[
            { label: '📷 Scan', action: () => router.push('/scan') },
            { label: '🔍 Recherche', action: () => {} },
            { label: '✏️ Ajout rapide', action: () => router.push('/scan?mode=text') },
          ].map(({ label, action }) => (
            <button
              key={label}
              onClick={action}
              className="flex-1 py-2.5 rounded-xl text-xs font-semibold bg-white shadow-sm active:scale-95 transition-transform"
              style={{ color: '#3C3489' }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl" style={{ backgroundColor: '#F3F4F6' }}>
          {(['all', 'recent', 'favorites'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="flex-1 py-2 rounded-lg text-xs font-semibold transition-colors"
              style={{
                backgroundColor: tab === t ? '#FFFFFF' : 'transparent',
                color: tab === t ? '#3C3489' : '#6B7280',
              }}
            >
              {t === 'all' ? 'Tous' : t === 'recent' ? 'Récents' : 'Favoris'}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="space-y-2">
          {loading && Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} />)}

          {!loading && results.map((p) => (
            <button
              key={p.id}
              onClick={() => selectProduct(p)}
              className="w-full bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm text-left active:scale-[0.98] transition-transform"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0 bg-cover bg-center"
                style={{
                  backgroundColor: '#F3F4F6',
                  backgroundImage: p.imageUrl ? `url(${p.imageUrl})` : 'none',
                }}
              >
                {!p.imageUrl && '🍽️'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate" style={{ color: '#1A1A2E' }}>{p.name}</p>
                {p.brand && <p className="text-xs text-gray-400 truncate">{p.brand}</p>}
              </div>
              <div className="flex-shrink-0 text-right">
                <p className="font-bold text-sm" style={{ color: '#3C3489' }}>{p.calories}</p>
                <p className="text-xs text-gray-400">kcal/100g</p>
              </div>
            </button>
          ))}

          {!loading && query && results.length === 0 && (
            <div className="text-center py-8">
              <p className="text-3xl mb-2">🔍</p>
              <p className="text-sm text-gray-500">Aucun résultat pour "{query}"</p>
            </div>
          )}

          {!query && tab === 'recent' && (
            <div className="text-center py-8">
              <p className="text-sm text-gray-400">Tes recherches récentes apparaîtront ici</p>
            </div>
          )}

          {!query && tab === 'favorites' && (
            <div className="text-center py-8">
              <p className="text-sm text-gray-400">Tes favoris apparaîtront ici</p>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
