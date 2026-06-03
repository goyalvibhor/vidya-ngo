import React from 'react'

interface Props {
  value: string
  onChange: (v: string) => void
  onSubmit: () => void
  submitLabel: string
  disabled?: boolean
}

export default function NumericInput({ value, onChange, onSubmit, submitLabel, disabled = false }: Props) {
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') onSubmit()
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <input
        type="number"
        inputMode="numeric"
        pattern="[0-9]*"
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder="?"
        aria-label="Your answer"
        className="w-36 h-16 text-4xl font-strong text-center text-primary
          border-2 border-primary/30 rounded-xl
          focus:border-accent focus:outline-none
          bg-white disabled:opacity-50"
      />
      <button
        type="button"
        onClick={onSubmit}
        disabled={disabled || !value.trim()}
        className="min-h-touch w-full bg-accent text-white text-lg font-strong
          rounded-xl px-8 py-3 active:scale-95 transition-transform disabled:opacity-50"
      >
        {submitLabel}
      </button>
    </div>
  )
}
