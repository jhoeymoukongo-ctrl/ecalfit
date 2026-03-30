export interface OFFProduct {
  id: string
  name: string
  brand: string
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  fiberG: number
  imageUrl: string
}

function parseProduct(p: Record<string, unknown>): OFFProduct {
  const nutriments = (p.nutriments as Record<string, number>) || {}
  return {
    id: String(p.code || p._id || ''),
    name: String(
      p.product_name_fr || p.product_name || p.generic_name_fr || p.generic_name || 'Produit inconnu'
    ),
    brand: String(p.brands || ''),
    calories: Math.round(nutriments['energy-kcal_100g'] || nutriments['energy-kcal'] || 0),
    proteinG: Math.round((nutriments['proteins_100g'] || 0) * 10) / 10,
    carbsG: Math.round((nutriments['carbohydrates_100g'] || 0) * 10) / 10,
    fatG: Math.round((nutriments['fat_100g'] || 0) * 10) / 10,
    fiberG: Math.round((nutriments['fiber_100g'] || 0) * 10) / 10,
    imageUrl: String(p.image_small_url || p.image_url || ''),
  }
}

export async function searchProducts(query: string): Promise<OFFProduct[]> {
  if (!query.trim()) return []
  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=20&lc=fr`
    const res = await fetch(url)
    if (!res.ok) return []
    const data = await res.json()
    const products: Record<string, unknown>[] = data.products || []
    return products
      .filter((p) => p.product_name_fr || p.product_name)
      .map(parseProduct)
      .slice(0, 15)
  } catch {
    return []
  }
}

export async function getProductByBarcode(barcode: string): Promise<OFFProduct | null> {
  try {
    const url = `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`
    const res = await fetch(url)
    if (!res.ok) return null
    const data = await res.json()
    if (data.status !== 1 || !data.product) return null
    return parseProduct(data.product as Record<string, unknown>)
  } catch {
    return null
  }
}
