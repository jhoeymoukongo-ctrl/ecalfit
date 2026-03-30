'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { analyzeImage, analyzeText } from '@/services/claudeApi'
import { getProductByBarcode } from '@/services/openFoodFacts'
import { ScanMode } from '@/lib/types'
import { PrimaryButton } from '@/components/ui/PrimaryButton'

const MODES: { key: ScanMode; icon: string; label: string }[] = [
  { key: 'photo',   icon: '📷', label: 'Photo'       },
  { key: 'text',    icon: '📝', label: 'Texte'       },
  { key: 'barcode', icon: '🔍', label: 'Code-barres' },
  { key: 'voice',   icon: '🎙️', label: 'Vocal'       },
]

export default function ScanPage() {
  const router = useRouter()
  const [mode, setMode] = useState<ScanMode>('photo')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [textInput, setTextInput] = useState('')
  const [barcodeInput, setBarcodeInput] = useState('')
  const [voiceText, setVoiceText] = useState('')
  const [listening, setListening] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handlePhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    setError('')
    try {
      const result = await analyzeImage(file)
      sessionStorage.setItem('scanResult', JSON.stringify(result))
      router.push('/result')
    } catch {
      setError("Erreur lors de l'analyse. Réessaie.")
    } finally {
      setLoading(false)
    }
  }

  async function handleTextAnalyze() {
    if (!textInput.trim()) return
    setLoading(true)
    setError('')
    try {
      const result = await analyzeText(textInput)
      sessionStorage.setItem('scanResult', JSON.stringify(result))
      router.push('/result')
    } catch {
      setError("Erreur lors de l'analyse. Réessaie.")
    } finally {
      setLoading(false)
    }
  }

  async function handleBarcode() {
    if (!barcodeInput.trim()) return
    setLoading(true)
    setError('')
    try {
      const product = await getProductByBarcode(barcodeInput.trim())
      if (!product) {
        setError('Produit non trouvé dans Open Food Facts')
        return
      }
      sessionStorage.setItem('foodDetailData', JSON.stringify(product))
      router.push('/food-detail')
    } catch {
      setError('Erreur lors de la recherche.')
    } finally {
      setLoading(false)
    }
  }

  function startVoice() {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition

    if (!SpeechRecognition) {
      setError("Reconnaissance vocale non supportée. Utilise le mode texte.")
      return
    }

    const recognition = new (SpeechRecognition as new () => {
      lang: string
      onresult: (e: { results: { [key: number]: { [key: number]: { transcript: string } } } }) => void
      onerror: () => void
      onend: () => void
      start: () => void
    })()
    recognition.lang = 'fr-FR'
    setListening(true)
    setVoiceText('')

    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setVoiceText(transcript)
    }

    recognition.onerror = () => {
      setError('Erreur micro. Utilise le mode texte.')
      setListening(false)
    }

    recognition.onend = () => setListening(false)
    recognition.start()
  }

  async function handleVoiceAnalyze() {
    if (!voiceText.trim()) return
    setLoading(true)
    setError('')
    try {
      const result = await analyzeText(voiceText)
      sessionStorage.setItem('scanResult', JSON.stringify(result))
      router.push('/result')
    } catch {
      setError("Erreur lors de l'analyse. Réessaie.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-app-bg pb-20">
      <div className="max-w-[430px] mx-auto px-4 pt-6 space-y-6">
        <h1 className="text-2xl font-black" style={{ color: '#1A1A2E' }}>Scanner</h1>

        {/* Mode selector */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {MODES.map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => { setMode(key); setError('') }}
              className="flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-all"
              style={{
                backgroundColor: mode === key ? '#3C3489' : '#FFFFFF',
                color: mode === key ? '#FFFFFF' : '#6B7280',
                boxShadow: mode === key ? '0 4px 12px rgba(60,52,137,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
              }}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-xl p-3 text-sm text-red-600" style={{ backgroundColor: '#FEF2F2' }}>
            {error}
          </div>
        )}

        {/* Photo mode */}
        {mode === 'photo' && (
          <div className="space-y-4">
            <div
              className="rounded-3xl h-56 flex flex-col items-center justify-center gap-3 border-2 border-dashed cursor-pointer active:opacity-70"
              style={{ borderColor: '#3C3489', backgroundColor: '#EDE9FE' }}
              onClick={() => fileRef.current?.click()}
            >
              <span className="text-5xl">📷</span>
              <p className="font-semibold text-sm" style={{ color: '#3C3489' }}>
                Prendre une photo
              </p>
              <p className="text-xs text-gray-500">Ou sélectionner depuis la galerie</p>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handlePhoto}
            />
            {loading && (
              <div
                className="rounded-2xl p-4 flex items-center gap-3"
                style={{ backgroundColor: '#EDE9FE' }}
              >
                <svg className="animate-spin h-5 w-5 text-brand-purple" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                </svg>
                <p className="text-sm font-semibold" style={{ color: '#3C3489' }}>
                  Analyse de ton repas…
                </p>
              </div>
            )}
          </div>
        )}

        {/* Text mode */}
        {mode === 'text' && (
          <div className="space-y-4">
            <textarea
              placeholder="Ex: Poulet rôti avec riz et haricots verts, taille normale…"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              rows={5}
              className="w-full rounded-2xl border border-gray-200 bg-white p-4 text-sm outline-none resize-none focus:border-brand-purple"
            />
            <PrimaryButton
              loading={loading}
              disabled={!textInput.trim()}
              onClick={handleTextAnalyze}
            >
              ✨ Analyser avec l'IA
            </PrimaryButton>
          </div>
        )}

        {/* Barcode mode */}
        {mode === 'barcode' && (
          <div className="space-y-4">
            <div
              className="rounded-3xl h-40 flex flex-col items-center justify-center gap-2"
              style={{ backgroundColor: '#EDE9FE' }}
            >
              <span className="text-4xl">🔍</span>
              <p className="text-sm text-gray-500">Saisis le code EAN du produit</p>
            </div>
            <input
              type="text"
              placeholder="Ex: 3017620422003"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              className="w-full h-14 px-4 rounded-2xl border border-gray-200 bg-white text-base outline-none focus:border-brand-purple"
            />
            <PrimaryButton
              loading={loading}
              disabled={!barcodeInput.trim()}
              onClick={handleBarcode}
            >
              Rechercher
            </PrimaryButton>
          </div>
        )}

        {/* Voice mode */}
        {mode === 'voice' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-6 py-6">
              <button
                onClick={startVoice}
                disabled={listening || loading}
                className="w-24 h-24 rounded-full flex items-center justify-center text-4xl shadow-lg transition-all active:scale-95"
                style={{
                  backgroundColor: listening ? '#EF4444' : '#3C3489',
                  boxShadow: listening
                    ? '0 0 0 12px rgba(239,68,68,0.2)'
                    : '0 8px 24px rgba(60,52,137,0.4)',
                  animation: listening ? 'pulse 1s infinite' : 'none',
                }}
              >
                🎙️
              </button>
              <p className="text-sm text-gray-500">
                {listening ? 'Écoute en cours…' : "Appuie pour parler"}
              </p>
            </div>

            {voiceText && (
              <div className="rounded-2xl p-4" style={{ backgroundColor: '#E8F7F1' }}>
                <p className="text-xs text-gray-500 mb-1">Transcription :</p>
                <p className="text-sm font-medium" style={{ color: '#1A1A2E' }}>"{voiceText}"</p>
              </div>
            )}

            {voiceText && (
              <PrimaryButton loading={loading} onClick={handleVoiceAnalyze}>
                ✨ Analyser avec l'IA
              </PrimaryButton>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
