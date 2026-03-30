import { create } from 'zustand'

export type ToastType = 'success' | 'purple' | 'badge'

interface ToastStore {
  message: string
  type: ToastType
  visible: boolean
  showToast: (message: string, type?: ToastType) => void
  hideToast: () => void
}

export const useToastStore = create<ToastStore>((set) => ({
  message: '',
  type: 'success',
  visible: false,

  showToast: (message, type = 'success') => {
    set({ message, type, visible: true })
    setTimeout(() => set({ visible: false }), 2500)
  },

  hideToast: () => set({ visible: false }),
}))
