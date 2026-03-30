import { ClaudeAnalysisResult } from '@/lib/types'

async function compressImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    const img = new Image()
    img.onload = () => {
      const MAX = 800
      const ratio = Math.min(MAX / img.width, MAX / img.height)
      canvas.width = ratio < 1 ? img.width * ratio : img.width
      canvas.height = ratio < 1 ? img.height * ratio : img.height
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const base64 = canvas.toDataURL('image/jpeg', 0.85).split(',')[1]
      resolve(base64)
    }
    img.src = URL.createObjectURL(file)
  })
}

export async function analyzeImage(file: File): Promise<ClaudeAnalysisResult> {
  const imageBase64 = await compressImage(file)
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64, mediaType: 'image/jpeg' }),
  })
  if (!response.ok) throw new Error('Erreur API analyse image')
  return response.json()
}

export async function analyzeText(description: string): Promise<ClaudeAnalysisResult> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ textDescription: description }),
  })
  if (!response.ok) throw new Error('Erreur API analyse texte')
  return response.json()
}
