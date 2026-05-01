import { useEffect, useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react'
import { ApiService } from '../services/api'
import Spinner from '../components/Spinner'
import Card from '../components/Card'

const fmt = (n, dec = 2) => n != null ? `$${Number(n).toFixed(dec)}` : '—'

const ICONS  = { restaurants:'🍽️', markets:'🛒', transport:'🚌', utilities:'⚡', leisure:'🎯', childcare:'👶', clothing:'👔', rent:'🏠', buy:'🏗️', salary:'💰' }
const ACCENT_COLOR = { salary:'text-green', rent:'text-red', markets:'text-amber', restaurants:'text-cyan' }
const ACCENT_BAR   = { salary:'bg-green',   rent:'bg-red',   markets:'bg-amber',   restaurants:'bg-cyan'  }

export default function CityDetail() {
  const { id } = useParams()
  const { state } = useLocation()
  const cityBase = state?.city
  const [breakdown, setBreakdown] = useState(null)
  const [loading, setLoading]     = useState(true)
  const [open, setOpen]           = useState({ restaurants: true, rent: true, salary: true })

  useEffect(() => {
    ApiService.getCityBreakdown(id).then(setBreakdown).finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spinner message="Loading city data…" />

  const toggle = key => setOpen(p => ({ ...p, [key]: !p[key] }))
  const ratio = cityBase?.avg_net_salary && cityBase?.apt_1br_city_center
    ? (cityBase.avg_net_salary / cityBase.apt_1br_city_center).toFixed(1) : null
  const rentPct = cityBase?.avg_net_salary && cityBase?.apt_1br_city_center
    ? Math.min((cityBase.apt_1br_city_center / cityBase.avg_net_salary) * 100, 100) : null

  return (
    <div className="flex flex-col gap-4 animate-fade-up">
      <Link to="/cities" className="inline-flex items-center gap-1.5 text-t3 text-[.8rem] font-medium hover:text-cyan transition-colors">
        <ArrowLeft size={15} /> Back to cities
      </Link>

      {/* Header */}
      <div className="flex flex-wrap gap-6 justify-between items-start">
        <div>
          <h1 className="font-display text-[2.2rem] font-extrabold tracking-[-0.04em] text-t1 leading-none">
            {breakdown?.city ?? cityBase?.city}
          </h1>
          <p className="text-t3 text-sm mt-1.5">{breakdown?.country ?? cityBase?.country}</p>
          {breakdown?.data_quality != null && (
            <span className="text-[.7rem] text-t2 mt-2 block">
              {breakdown.data_quality === 1 ? '✅ Verified data' : '⚠️ Low quality data'}
            </span>
          )}
        </div>

        {/* Quick KPIs */}
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Avg. Salary',  val: fmt(cityBase?.avg_net_salary, 0),                  cls: 'text-green' },
            { label: 'Rent 1BR',     val: fmt(cityBase?.apt_1br_city_center, 0),             cls: 'text-red'   },
            { label: 'Cheap Meal',   val: fmt(cityBase?.meal_inexpensive_restaurant),         cls: 'text-cyan'  },
            { label: 'Gasoline/L',   val: fmt(cityBase?.gasoline_1l),                        cls: 'text-amber' },
          ].map(k => (
            <div key={k.label} className="flex flex-col items-center bg-card border border-border rounded-xl px-4 py-3 min-w-[100px] text-center">
              <span className={`font-display text-[1.3rem] font-extrabold ${k.cls}`}>{k.val}</span>
              <span className="text-[.6rem] text-t3 uppercase tracking-[.06em] mt-1">{k.label}</span>
            </div>
          ))}
          {ratio && (
            <div className="flex flex-col items-center bg-[rgba(245,166,35,.1)] border border-[rgba(245,166,35,.2)] rounded-xl px-4 py-3 min-w-[100px] text-center">
              <span className="font-display text-[1.3rem] font-extrabold text-amber">{ratio}x</span>
              <span className="text-[.6rem] text-t3 uppercase tracking-[.06em] mt-1">Salary/Rent</span>
            </div>
          )}
        </div>
      </div>

      {/* Rent % of salary bar */}
      {rentPct != null && (
        <Card>
          <p className="text-[.72rem] text-t3 uppercase tracking-[.06em] mb-3">Rent as % of Salary</p>
          <div className="h-2.5 bg-[rgba(34,211,165,.1)] border border-[rgba(34,211,165,.2)] rounded-full overflow-hidden">
            <div className="h-full bg-red rounded-full transition-all duration-700" style={{ width: `${rentPct.toFixed(1)}%` }} />
          </div>
          <div className="flex justify-between mt-2 font-mono text-xs font-semibold">
            <span className="text-red">🏠 {rentPct.toFixed(1)}% rent</span>
            <span className="text-green">💰 {(100 - rentPct).toFixed(1)}% remaining</span>
          </div>
        </Card>
      )}

      {/* Accordion categories */}
      {breakdown && Object.entries(breakdown.categories).map(([key, cat]) => {
        const items = Object.entries(cat.items).filter(([, v]) => v != null)
        if (!items.length) return null
        const isOpen = !!open[key]
        const valCls  = ACCENT_COLOR[key] ?? 'text-t1'
        const barCls  = ACCENT_BAR[key]

        return (
          <div key={key} className="bg-card border border-border rounded-2xl overflow-hidden">
            <button
              onClick={() => toggle(key)}
              className="w-full flex items-center gap-2.5 px-4.5 px-[18px] py-4 hover:bg-hi transition-colors text-left"
            >
              <span className="text-lg">{ICONS[key] ?? '📌'}</span>
              <span className="font-display text-[.95rem] font-bold text-t1 flex-1">{cat.label}</span>
              <span className="text-[.65rem] text-t3 bg-hi px-2 py-0.5 rounded-full mr-1">{items.length} items</span>
              {isOpen ? <ChevronDown size={15} className="text-t3" /> : <ChevronRight size={15} className="text-t3" />}
            </button>

            {isOpen && (
              <div className="border-t border-border">
                <div className="grid grid-cols-2">
                  {items.map(([name, val], i) => (
                    <div
                      key={name}
                      className={`flex justify-between items-center px-[18px] py-2.5 border-b border-border ${i % 2 === 0 ? 'bg-[rgba(255,255,255,.015)]' : ''}`}
                    >
                      <span className="text-[.8rem] text-t2">{name}</span>
                      <span className={`font-mono text-[.85rem] font-medium ${valCls}`}>{fmt(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
