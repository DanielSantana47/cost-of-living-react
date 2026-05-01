import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Cell, CartesianGrid,
} from 'recharts'
import { ApiService } from '../services/api'
import Card from '../components/Card'
import SectionHeader from '../components/SectionHeader'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'

const fmt = (n, dec = 0) =>
  n != null ? `$${Number(n).toLocaleString('en-US', { maximumFractionDigits: dec })}` : '—'

const COLORS = ['#00D4FF','#F5A623','#22D3A5','#A78BFA','#FF5757','#FBD35B','#00D4FF','#F5A623','#22D3A5','#A78BFA']

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-elevated border border-border2 rounded-lg px-3 py-2 text-xs font-mono">
      <p className="text-t2 font-sans mb-1">{label}</p>
      <p style={{ color: payload[0]?.color }}>{fmt(payload[0]?.value)}</p>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats]         = useState(null)
  const [countries, setCountries] = useState([])
  const [topSalary, setTopSalary] = useState([])
  const [topRent, setTopRent]     = useState([])
  const [cheapMeal, setCheapMeal] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  const load = async () => {
    try {
      setError(null)
      const [g, c, sal, rent, meal] = await Promise.all([
        ApiService.getGlobalStats(),
        ApiService.getCountryStats({ limit: 10, order_by: '-avg_salary' }),
        ApiService.getRankings({ metric: 'avg_net_salary',              limit: 8, order: 'desc' }),
        ApiService.getRankings({ metric: 'apt_1br_city_center',         limit: 8, order: 'desc' }),
        ApiService.getRankings({ metric: 'meal_inexpensive_restaurant', limit: 6, order: 'asc'  }),
      ])
      setStats(g)
      setCountries(c.map(x => ({ ...x, avg_salary: Math.round(x.avg_salary) })))
      setTopSalary(sal.results)
      setTopRent(rent.results)
      setCheapMeal(meal.results)
    } catch { setError('Cannot connect to API.') }
    finally  { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  if (loading) return <Spinner message="Loading global data…" />
  if (error)   return <ErrorBox message={error} onRetry={load} />

  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      {/* ── Hero ── */}
      <header className="flex flex-wrap gap-6 items-end justify-between pb-2">
        <div>
          <p className="eyebrow">GLOBAL OVERVIEW</p>
          <h1 className="font-display text-[2.8rem] font-extrabold tracking-[-0.04em] text-t1 leading-none">
            Cost of Living
          </h1>
          <p className="text-t3 text-xs mt-1.5">
            {stats.total_cities.toLocaleString()} cities across {stats.total_countries} countries
          </p>
        </div>

        {/* KPI strip */}
        <div className="flex">
          {[
            { label: 'Avg. Net Salary', val: fmt(stats.global_avg_salary),   color: 'text-green', icon: '💰' },
            { label: 'Avg. Rent · 1BR', val: fmt(stats.global_avg_rent_1br), color: 'text-amber', icon: '🏠' },
            { label: 'Avg. Cheap Meal', val: fmt(stats.global_avg_meal, 2),  color: 'text-cyan',  icon: '🍽️' },
          ].map((k, i, arr) => (
            <div
              key={k.label}
              className={`flex flex-col items-center gap-1 px-6 py-4 bg-card border border-border text-center min-w-[130px]
                ${i === 0 ? 'rounded-l-2xl' : ''} ${i === arr.length - 1 ? 'rounded-r-2xl' : 'border-r-0'}`}
            >
              <span className="text-xl">{k.icon}</span>
              <span className={`font-display text-[1.4rem] font-extrabold tracking-[-0.03em] ${k.color}`}>{k.val}</span>
              <span className="text-[.62rem] text-t3 uppercase tracking-[.04em]">{k.label}</span>
            </div>
          ))}
        </div>
      </header>

      {/* ── Highlights ── */}
      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: 'Highest Salary City', val: stats.highest_salary_city, icon: '💼', accent: 'green' },
          { label: 'Most Expensive Rent', val: stats.most_expensive_city,  icon: '🏙️', accent: 'red'   },
          { label: 'Cheapest Rent City',  val: stats.cheapest_city,        icon: '✅', accent: 'cyan'  },
        ].map(h => (
          <Card key={h.label} accent={h.accent} className="flex items-center gap-3 py-3.5">
            <span className="text-2xl">{h.icon}</span>
            <div>
              <p className="text-[.62rem] text-t3 uppercase tracking-[.06em] mb-1">{h.label}</p>
              <p className="text-sm font-semibold text-t1">{h.val}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-[1fr_380px] gap-4">
        {/* Countries bar chart */}
        <Card elevated>
          <SectionHeader title="Countries by Avg. Salary" sub="Top 10 · USD/month" accent="green" />
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={countries} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#162336" horizontal={false} />
              <XAxis type="number"
                tick={{ fill: '#3D5C7A', fontSize: 10, fontFamily: 'DM Mono' }}
                tickFormatter={v => `$${(v / 1000).toFixed(0)}k`}
                axisLine={false} tickLine={false}
              />
              <YAxis type="category" dataKey="country" width={90}
                tick={{ fill: '#7DA4C8', fontSize: 11 }}
                axisLine={false} tickLine={false}
              />
              <Tooltip content={<ChartTip />} cursor={{ fill: '#172840' }} />
              <Bar dataKey="avg_salary" radius={[0, 4, 4, 0]} maxBarSize={16}>
                {countries.map((_, i) => <Cell key={i} fill={COLORS[i]} fillOpacity={.85} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Right column */}
        <div className="flex flex-col gap-4">
          {/* Top rents */}
          <Card elevated>
            <SectionHeader title="Highest Rents" sub="1BR city center · USD" accent="red" />
            <div className="flex flex-col gap-2">
              {topRent.map((item, i) => {
                const pct = Math.round((item.value / topRent[0].value) * 100)
                return (
                  <div key={i} className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-hi flex items-center justify-center text-[.65rem] font-bold text-t3 flex-shrink-0">{i + 1}</span>
                    <div className="flex-1">
                      <span className="text-[.8rem] font-semibold text-t1 block">{item.city}</span>
                      <span className="text-[.65rem] text-t3 block mb-1">{item.country}</span>
                      <div className="h-[3px] bg-hi rounded overflow-hidden">
                        <div className="h-full bg-red rounded" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <span className="font-mono text-[.78rem] font-semibold text-red flex-shrink-0">{fmt(item.value)}</span>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Cheapest meals */}
          <Card elevated>
            <SectionHeader title="Cheapest Meals" sub="Inexpensive restaurant" accent="cyan" />
            <div className="grid grid-cols-2 gap-2">
              {cheapMeal.map((item, i) => (
                <div key={i} className="bg-hi border border-border rounded-xl p-2.5">
                  <p className="text-[.8rem] font-semibold text-t1">{item.city}</p>
                  <p className="text-[.62rem] text-t3 mb-1">{item.country}</p>
                  <p className="font-mono text-[1.05rem] font-extrabold text-cyan">${item.value.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* ── Top Salaries ── */}
      <Card elevated>
        <div className="flex justify-between items-start">
          <SectionHeader title="Cities by Highest Salary" sub="Average net monthly · USD" accent="amber" />
          <Link to="/rankings" className="text-[.82rem] text-cyan font-semibold hover:opacity-75 transition-opacity">
            Full rankings →
          </Link>
        </div>
        <div className="flex flex-col gap-2.5">
          {topSalary.map((item, i) => {
            const pct = Math.round((item.value / topSalary[0].value) * 100)
            return (
              <div key={i} className="flex items-center gap-3.5">
                <div className="flex items-center gap-2.5 w-52 flex-shrink-0">
                  <span className="text-[.68rem] text-t3 font-bold w-6">#{i + 1}</span>
                  <div>
                    <span className="text-[.85rem] font-semibold text-t1 block">{item.city}</span>
                    <span className="text-[.65rem] text-t3">{item.country}</span>
                  </div>
                </div>
                <div className="flex-1 h-7 bg-hi rounded relative overflow-hidden">
                  <div
                    className="h-full rounded"
                    style={{
                      width: `${pct}%`,
                      background: 'linear-gradient(90deg, #C8851A, #F5A623)',
                      transition: 'width .7s ease',
                    }}
                  />
                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 font-mono text-[.78rem] font-semibold text-t1">
                    {fmt(item.value)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
