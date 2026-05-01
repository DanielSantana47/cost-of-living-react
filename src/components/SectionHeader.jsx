const barColor = { cyan: 'bg-cyan', amber: 'bg-amber', green: 'bg-green', red: 'bg-red' }

export default function SectionHeader({ title, sub, accent = 'cyan' }) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <span className={`w-[3px] h-[30px] rounded-sm flex-shrink-0 ${barColor[accent] ?? 'bg-cyan'}`} />
      <div>
        <h2 className="font-display text-[1.05rem] font-bold text-t1 tracking-[-0.02em]">{title}</h2>
        {sub && <p className="text-[.68rem] text-t3 uppercase tracking-[.06em] mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
