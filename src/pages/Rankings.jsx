import { useEffect, useState, useCallback } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts'
import { ApiService } from '../services/api'
import SectionHeader from '../components/SectionHeader'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'
import Card from '../components/Card'

const METRIC_GROUPS = {
  salary:    { label: '💰 Salary',    metrics: [{ key: 'avg_net_salary', label: 'Avg. Net Salary' }] },
  housing:   { label: '🏠 Housing',   metrics: [
    { key: 'apt_1br_city_center',       label: '1BR – City Center' },
    { key: 'apt_1br_outside_center',    label: '1BR – Outside' },
    { key: 'apt_3br_city_center',       label: '3BR – City Center' },
    { key: 'price_per_sqm_city_center', label: 'Price/m² Center' },
  ]},
  food:      { label: '🍽️ Food',      metrics: [
    { key: 'meal_inexpensive_restaurant', label: 'Inexpensive Meal' },
    { key: 'meal_for_two_mid_range',     label: 'Meal for Two' },
    { key: 'cappuccino',                 label: 'Cappuccino' },
    { key: 'chicken_1kg',               label: 'Chicken 1kg' },
    { key: 'beef_1kg',                  label: 'Beef 1kg' },
  ]},
  transport: { label: '🚌 Transport', metrics: [
    { key: 'gasoline_1l',  label: 'Gasoline 1L' },
    { key: 'monthly_pass', label: 'Monthly Pass' },
    { key: 'taxi_1km',     label: 'Taxi 1km' },
  ]},
  utilities: { label: '⚡ Utilities', metrics: [
    { key: 'basic_utilities_85m2', label: 'Basic Utilities' },
    { key: 'internet_60mbps',      label: 'Internet 60Mbps' },
  ]},
}

const COLORS = ['#00D4FF','#F5A623','#22D3A5','#A78BFA','#FF5757','#FBD35B','#00D4FF','#F5A623','#22D3A5','#A78BFA','#FF5757','#FBD35B','#00D4FF','#F5A623','#22D3A5','#A78BFA','#FF5757','#FBD35B','#00D4FF','#F5A623']
const MEDALS = ['🥇','🥈','🥉']

export default function Rankings() {
  const [group, setGroup]       = useState('salary')
  const [metric, setMetric]     = useState('avg_net_salary')
  const [order, setOrder]       = useState('desc')
  const [results, setResults]   = useState([])
  const [metricLabel, setMLabel]= useState('Avg. Net Salary')
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  const load = useCallback(async () => {
    try { setLoading(true); setError(null)
      const d = await ApiService.getRankings({ metric, limit: 20, order })
      setResults(d.results); setMLabel(d.metric_label)
    } catch { setError('Failed to load rankings.') }
    finally { setLoading(false) }
  }, [metric, order])

  useEffect(() => { load() }, [load])

  const handleGroup = g => {
    setGroup(g)
    const first = METRIC_GROUPS[g].metrics[0]
    setMetric(first.key); setMLabel(first.label)
  }

  const chartData = results.map(r => ({ name: r.city, value: r.value, country: r.country }))
  const maxVal = Math.max(...results.map(r => r.value), 1)
  const valColor = order === 'desc' ? 'text-amber' : 'text-green'

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      <div>
        <p className="eyebrow">EXPLORE</p>
        <h1 className="page-title">Rankings</h1>
        <p className="page-sub">Top 20 cities by any metric</p>
      </div>

      {/* Group tabs */}
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(METRIC_GROUPS).map(([k, g]) => (
          <button key={k}
            className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all
              ${group === k ? 'bg-hi border-border2 text-t1' : 'bg-card border-border text-t2 hover:text-t1 hover:border-border2'}`}
            onClick={() => handleGroup(k)}
          >{g.label}</button>
        ))}
      </div>

      {/* Metric sub-tabs */}
      {METRIC_GROUPS[group].metrics.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {METRIC_GROUPS[group].metrics.map(m => (
            <button key={m.key}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all
                ${metric === m.key ? 'border-cyan bg-[rgba(0,212,255,.1)] text-cyan' : 'border-border text-t3 hover:text-t2'}`}
              onClick={() => setMetric(m.key)}
            >{m.label}</button>
          ))}
        </div>
      )}

      {/* Controls */}
      <div className="flex justify-between items-center">
        <span className="text-t3 text-xs tracking-wide">{metricLabel} · USD</span>
        <div className="flex gap-1">
          {['desc','asc'].map(o => (
            <button key={o}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all
                ${order === o ? 'bg-cyan border-cyan text-bg' : 'bg-card border-border text-t3 hover:text-t1'}`}
              onClick={() => setOrder(o)}
            >{o === 'desc' ? 'Highest first' : 'Lowest first'}</button>
          ))}
        </div>
      </div>

      {loading ? <Spinner /> : error ? <ErrorBox message={error} onRetry={load} /> : (
        <div className="grid grid-cols-[1fr_360px] gap-5 items-start">
          {/* Chart */}
          <Card elevated>
            <ResponsiveContainer width="100%" height={510}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 60, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#162336" horizontal={false} />
                <XAxis type="number" tick={{ fill:'#3D5C7A', fontSize:10, fontFamily:'DM Mono' }}
                  tickFormatter={v => `$${v >= 1000 ? (v/1000).toFixed(0)+'k' : v}`}
                  axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={110}
                  tick={{ fill:'#7DA4C8', fontSize:11 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill:'#172840' }}
                  content={({ active, payload, label }) => active && payload?.length ? (
                    <div className="bg-elevated border border-border2 rounded-lg px-3 py-2 text-xs">
                      <p className="font-bold text-t1">{label}</p>
                      <p className="text-t3 text-[.68rem] mb-1">{payload[0]?.payload?.country}</p>
                      <p className={`font-mono font-semibold ${valColor}`}>
                        ${Number(payload[0]?.value).toLocaleString('en-US', { maximumFractionDigits:2 })}
                      </p>
                    </div>
                  ) : null}
                />
                <Bar dataKey="value" radius={[0,4,4,0]} maxBarSize={18}>
                  {chartData.map((_, i) => <Cell key={i} fill={COLORS[i]} fillOpacity={.9} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Table */}
          <div className="flex flex-col gap-1.5">
            {results.map((item, i) => {
              const pct = Math.round((item.value / maxVal) * 100)
              return (
                <div key={i}
                  className={`flex items-center gap-3 bg-card border rounded-xl px-3.5 py-3 transition-all hover:bg-elevated hover:border-border2
                    ${i < 3 ? 'border-border2' : 'border-border'}`}
                >
                  <span className="w-7 h-7 rounded-full bg-hi flex items-center justify-center text-[.7rem] font-bold text-t3 flex-shrink-0">
                    {MEDALS[i] ?? `#${i+1}`}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[.85rem] font-bold text-t1 truncate">{item.city}</p>
                    <p className="text-[.65rem] text-t3 mb-1.5">{item.country}</p>
                    <div className="h-[3px] bg-hi rounded overflow-hidden">
                      <div className="h-full rounded transition-all duration-500"
                        style={{ width:`${pct}%`, background: order==='desc' ? '#F5A623' : '#22D3A5' }}
                      />
                    </div>
                  </div>
                  <span className={`font-mono text-sm font-bold flex-shrink-0 min-w-[80px] text-right ${valColor}`}>
                    ${Number(item.value).toLocaleString('en-US', { maximumFractionDigits:2 })}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
