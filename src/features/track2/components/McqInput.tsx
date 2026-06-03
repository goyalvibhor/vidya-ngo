import React from 'react'

interface Props {
  options: string[]
  selected: number | null
  onSelect: (index: number) => void
  disabled?: boolean
}

export default function McqInput({ options, selected, onSelect, disabled = false }: Props) {
  return (
    <div className="flex flex-col gap-3" role="radiogroup">
      {options.map((opt, i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={selected === i}
          disabled={disabled}
          onClick={() => onSelect(i)}
          className={`min-h-touch w-full text-left px-5 py-4 rounded-xl border-2 text-lg transition-colors
            ${selected === i
              ? 'border-accent bg-accent/10 text-primary font-strong'
              : 'border-primary/20 bg-white text-primary active:bg-primary/5'}
            disabled:opacity-50`}
        >
          <span className="mr-3 text-primary/40 font-strong">{String.fromCharCode(65 + i)}.</span>
          {opt}
        </button>
      ))}
    </div>
  )
}
