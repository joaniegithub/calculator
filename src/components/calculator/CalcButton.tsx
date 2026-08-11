import type { ButtonHTMLAttributes } from 'react'

type Variant = 'digit' | 'operator' | 'function' | 'equals' | 'accent'
type Shape = 'circle' | 'pill'

interface CalcButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  shape?: Shape
}

const VARIANT_CLASSES: Record<Variant, string> = {
  digit: 'bg-neutral-800 text-white hover:bg-neutral-700',
  operator: 'bg-neutral-700 text-orange-400 hover:bg-neutral-800',
  function: 'bg-neutral-700 text-neutral-200 hover:bg-neutral-800',
  equals: 'bg-orange-500 text-black hover:bg-orange-400',
  accent: 'bg-neutral-800 text-orange-400 hover:bg-neutral-700',
}

export function CalcButton({
  variant = 'digit',
  shape = 'circle',
  className = '',
  ...props
}: CalcButtonProps) {
  return (
    <button
      type="button"
      className={`flex items-center justify-center rounded-full font-medium transition active:scale-95 ${
        shape === 'circle' ? 'aspect-square text-3xl' : 'h-12 text-xl'
      } ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  )
}
