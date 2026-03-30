import { ButtonHTMLAttributes } from 'react'

interface SecondaryButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {}

export function SecondaryButton({ children, disabled, className = '', ...props }: SecondaryButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled}
      className={`w-full h-14 rounded-2xl border-2 border-brand-purple text-brand-purple font-semibold text-base
        flex items-center justify-center gap-2
        active:scale-[0.97] transition-transform
        disabled:opacity-50 disabled:cursor-not-allowed
        bg-white
        ${className}`}
    >
      {children}
    </button>
  )
}
