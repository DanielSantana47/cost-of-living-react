const accentMap = {
  cyan:  'border-l-[3px] border-l-cyan',
  amber: 'border-l-[3px] border-l-amber',
  green: 'border-l-[3px] border-l-green',
  red:   'border-l-[3px] border-l-red',
}

export default function Card({ children, className = '', accent, elevated, style }) {
  return (
    <div
      style={style}
      className={`
        ${elevated ? 'bg-elevated shadow-[0_8px_32px_rgba(0,0,0,.35)]' : 'bg-card'}
        border border-border rounded-2xl p-5
        ${accent ? accentMap[accent] : ''}
        ${className}
      `}
    >
      {children}
    </div>
  )
}
