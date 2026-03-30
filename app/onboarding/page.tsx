'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useProfileStore } from '@/stores/profileStore'
import { UserProfile, Goal, Gender } from '@/lib/types'
import { calculateTDEE, GOAL_EMOJIS, GOAL_LABELS } from '@/lib/tdee'
import { PrimaryButton } from '@/components/ui/PrimaryButton'

type Step = 1 | 2 | 3

export default function OnboardingPage() {
  const router = useRouter()
  const setProfile = useProfileStore((s) => s.setProfile)

  const [step, setStep] = useState<Step>(1)
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState<Gender>('male')
  const [weight, setWeight] = useState('')
  const [height, setHeight] = useState('')
  const [targetWeight, setTargetWeight] = useState('')
  const [goal, setGoal] = useState<Goal>('maintenance')
  const [tdee, setTdee] = useState<number | null>(null)

  const step1Valid = name.trim() && age && parseInt(age) > 0
  const step2Valid = weight && height && targetWeight
  const step3Valid = true

  function handleStep2() {
    const tempProfile: UserProfile = {
      name, age: parseInt(age), gender,
      weightKg: parseFloat(weight), heightCm: parseFloat(height),
      targetWeightKg: parseFloat(targetWeight),
      goal, dailyCalories: 2000,
      unit: 'kg', onboardingCompleted: false,
    }
    const calculated = calculateTDEE(tempProfile)
    setTdee(calculated)
    setStep(3)
  }

  function handleFinish() {
    const profile: UserProfile = {
      name, age: parseInt(age), gender,
      weightKg: parseFloat(weight), heightCm: parseFloat(height),
      targetWeightKg: parseFloat(targetWeight),
      goal,
      dailyCalories: tdee ?? 2000,
      unit: 'kg',
      onboardingCompleted: true,
    }
    setProfile(profile)
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-app-bg flex flex-col">
      <div className="max-w-[430px] mx-auto w-full px-4 pt-12 pb-8 flex flex-col flex-1">
        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className="rounded-full transition-all duration-300"
              style={{
                width: s === step ? 24 : 8,
                height: 8,
                backgroundColor: s <= step ? '#3C3489' : '#E5E7EB',
              }}
            />
          ))}
        </div>

        {/* Step 1 — Identité */}
        {step === 1 && (
          <div className="flex flex-col flex-1 gap-6">
            <div>
              <h1 className="text-2xl font-black mb-1" style={{ color: '#1A1A2E' }}>
                Bienvenue ! 👋
              </h1>
              <p className="text-sm text-gray-500">Dis-moi qui tu es</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Prénom</label>
                <input
                  type="text"
                  placeholder="Ton prénom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full h-14 px-4 rounded-2xl border border-gray-200 bg-white text-base outline-none focus:border-brand-purple"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Âge</label>
                <input
                  type="number"
                  placeholder="25"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="mt-1.5 w-full h-14 px-4 rounded-2xl border border-gray-200 bg-white text-base outline-none focus:border-brand-purple"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Genre</label>
                <div className="mt-1.5 grid grid-cols-2 gap-3">
                  {(['male', 'female'] as Gender[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => setGender(g)}
                      className="h-14 rounded-2xl border-2 font-semibold transition-all"
                      style={{
                        borderColor: gender === g ? '#3C3489' : '#E5E7EB',
                        backgroundColor: gender === g ? '#EDE9FE' : '#FFFFFF',
                        color: gender === g ? '#3C3489' : '#6B7280',
                      }}
                    >
                      {g === 'male' ? '👨 Homme' : '👩 Femme'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-auto">
              <PrimaryButton disabled={!step1Valid} onClick={() => setStep(2)}>
                Continuer →
              </PrimaryButton>
            </div>
          </div>
        )}

        {/* Step 2 — Mensurations */}
        {step === 2 && (
          <div className="flex flex-col flex-1 gap-6">
            <div>
              <h1 className="text-2xl font-black mb-1" style={{ color: '#1A1A2E' }}>
                Tes mesures 📏
              </h1>
              <p className="text-sm text-gray-500">🔒 Données privées, uniquement sur ton appareil</p>
            </div>

            <div className="space-y-4">
              {[
                { label: 'Poids actuel (kg)', value: weight, setter: setWeight, placeholder: '70' },
                { label: 'Taille (cm)', value: height, setter: setHeight, placeholder: '175' },
                { label: 'Poids cible (kg)', value: targetWeight, setter: setTargetWeight, placeholder: '65' },
              ].map(({ label, value, setter, placeholder }) => (
                <div key={label}>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
                  <input
                    type="number"
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => setter(e.target.value)}
                    className="mt-1.5 w-full h-14 px-4 rounded-2xl border border-gray-200 bg-white text-base outline-none focus:border-brand-purple"
                  />
                </div>
              ))}
            </div>

            <div className="mt-auto space-y-3">
              <PrimaryButton disabled={!step2Valid} onClick={handleStep2}>
                Continuer →
              </PrimaryButton>
              <button
                onClick={() => setStep(1)}
                className="w-full text-sm text-gray-400 py-2"
              >
                ← Retour
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — Objectif */}
        {step === 3 && (
          <div className="flex flex-col flex-1 gap-6">
            <div>
              <h1 className="text-2xl font-black mb-1" style={{ color: '#1A1A2E' }}>
                Ton objectif 🎯
              </h1>
              <p className="text-sm text-gray-500">Qu'est-ce que tu veux accomplir ?</p>
            </div>

            <div className="space-y-3">
              {(['weight_loss', 'maintenance', 'muscle_gain'] as Goal[]).map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setGoal(g)
                    const tempProfile: UserProfile = {
                      name, age: parseInt(age), gender,
                      weightKg: parseFloat(weight), heightCm: parseFloat(height),
                      targetWeightKg: parseFloat(targetWeight),
                      goal: g, dailyCalories: 2000,
                      unit: 'kg', onboardingCompleted: false,
                    }
                    setTdee(calculateTDEE(tempProfile))
                  }}
                  className="w-full h-16 rounded-2xl border-2 flex items-center gap-4 px-5 transition-all"
                  style={{
                    borderColor: goal === g ? '#3C3489' : '#E5E7EB',
                    backgroundColor: goal === g ? '#EDE9FE' : '#FFFFFF',
                  }}
                >
                  <span className="text-2xl">{GOAL_EMOJIS[g]}</span>
                  <span
                    className="font-semibold text-base"
                    style={{ color: goal === g ? '#3C3489' : '#1A1A2E' }}
                  >
                    {GOAL_LABELS[g]}
                  </span>
                </button>
              ))}
            </div>

            {tdee && (
              <div
                className="rounded-2xl p-5 text-center"
                style={{ background: 'linear-gradient(135deg, #EDE9FE, #E8F7F1)' }}
              >
                <p className="text-sm text-gray-500 mb-1">🎯 Ton objectif journalier</p>
                <p className="text-4xl font-black" style={{ color: '#3C3489' }}>
                  {tdee.toLocaleString('fr-FR')}
                </p>
                <p className="text-sm text-gray-500 mt-1">kcal / jour</p>
              </div>
            )}

            <div className="mt-auto space-y-3">
              <PrimaryButton onClick={handleFinish}>
                Commencer ! 🚀
              </PrimaryButton>
              <button
                onClick={() => setStep(2)}
                className="w-full text-sm text-gray-400 py-2"
              >
                ← Retour
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
