import { useEffect, useState, useCallback } from 'react'
import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import { ApiService } from '../services/api'
import Card from '../components/Card'
import SectionHeader from '../components/SectionHeader'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'

const getColor = r => r >= 5 ? '#22D3A5' : r >= 3 ? '#F5A623' : '#FF5757'
const getLabel = r => r >= 5 ? 'Affordable' : r >= 3 ? 'Moderate' : 'Expensive'
const getTextCls = r => r >= 5 ? 'text-green' : r >= 3 ? 'text-amber' : 'text-red'

export default function Affordability() {
  const [data, setData]       = useState([])
  const [order, setOrder]     = useState('desc')
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  const load = useCallback(async () => {
    try { setLoading(true); setError(null)
      const r = await ApiService.getSalaryRentRatio({ limit: 50, order })
      setData(r.results.filter(x => x.salary_rent_ratio <= 80))
    } catch { setError('Failed to load.') }
    finally { setLoading(false) }
  }, [order])

  useEffect(() => { load() }, [load])

  const maxRatio = Math.max(...data.map(d => d.salary_rent_ratio), 1)
  const scatterData = data.map(d => ({
    x: Math.round(d.avg_net_salary), y: Math.round(d.apt_1br_city_center),
    city: d.city, country: d.country, ratio: d.salary_rent_ratio,
  }))

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      <div>
        <p className="eyebrow">ANALYSIS</p>
        <h1 className="page-title">Affordability</h1>
        <p className="page-sub">Salary ÷ monthly rent · higher = more affordable</p>
      </div>

      {/* Legend */}
      <div className="flex gap-5 flex-wrap">
        {[
          { color: 'text-green', bg: 'bg-green', label: '≥5x  Affordable', sub: 'Salary covers 5+ months of rent' },
          { color: 'text-amber', bg: 'bg-amber', label: '3–5x Moderate',   sub: 'Salary covers 3–5 months' },
          { color: 'text-red',   bg: 'bg-red',   label: '<3x  Expensive',  sub: 'Rent takes >33% of salary' },
        ].map(l => (
          <div key={l.label} className="flex items-start gap-2.5">
            <span className={`w-2.5 h-2.5 rounded-full ${l.bg} flex-shrink-0 mt-1`} />
            <div>
              <p className={`text-sm font-bold font-mono ${l.color}`}>{l.label}</p>
              <p className="text-[.68rem] text-t3 mt-0.5">{l.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Order toggle */}
      <div className="flex justify-end gap-1">
        {['desc','asc'].map(o => (
          <button key={o}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-all
              ${order === o ? 'bg-green border-green text-bg' : 'bg-card border-border text-t3 hover:text-t1 hover:border-border2'}`}
            onClick={() => setOrder(o)}
          >{o === 'desc' ? 'Most Affordable' : 'Least Affordable'}</button>
        ))}
      </div>

      {loading ? <Spinner /> : error ? <ErrorBox message={error} onRetry={load} /> : (
        <div className="flex flex-col gap-4">
          {/* Scatter */}
          <Card elevated>
            <SectionHeader title="Salary vs. Rent" sub="Each dot = a city · hover for details" accent="cyan" />
            <ResponsiveContainer width="100%" height={320}>
              <ScatterChart margin={{ left:10, right:20, top:10, bottom:10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#162336" />
                <XAxis dataKey="x" type="number" name="Salary"
                  tick={{ fill:'#3D5C7A', fontSize:10, fontFamily:'DM Mono' }}
                  tickFormatter={v => `$${(v/1000).toFixed(0)}k`}
                  label={{ value:'Avg. Net Salary →', position:'insideBottomRight', offset:-10, fill:'#3D5C7A', fontSize:10 }}
                  axisLine={false} tickLine={false}
                />
                <YAxis dataKey="y" type="number" name="Rent"
                  tick={{ fill:'#3D5C7A', fontSize:10, fontFamily:'DM Mono' }}
                  tickFormatter={v => `$${v}`}
                  label={{ value:'↑ Rent 1BR', angle:-90, position:'insideLeft', fill:'#3D5C7A', fontSize:10 }}
                  axisLine={false} tickLine={false}
                />
                <Tooltip cursor={{ strokeDasharray:'3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null
                    const d = payload[0]?.payload
                    const cls = getTextCls(d.ratio)
                    return (
                      <div className="bg-elevated border border-border2 rounded-lg px-3 py-2 text-xs">
                        <p className="font-bold text-t1 mb-1">{d.city}, {d.country}</p>
                        <p className="text-green">Salary: ${d.x?.toLocaleString()}</p>
                        <p className="text-red">Rent: ${d.y?.toLocaleString()}</p>
                        <p className={cls}>Ratio: {d.ratio?.toFixed(1)}x</p>
                      </div>
                    )
                  }}
                />
                <Scatter data={scatterData} shape="circle">
                  {scatterData.map((d, i) => (
                    <Cell key={i} fill={getColor(d.ratio)} fillOpacity={.75} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </Card>

          {/* Cards grid */}
          <div className="grid gap-2" style={{ gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {data.map((item, i) => {
              const color    = getColor(item.salary_rent_ratio)
              const textCls  = getTextCls(item.salary_rent_ratio)
              const pct      = Math.min((item.salary_rent_ratio / maxRatio) * 100, 100)
              const rentPct  = ((item.apt_1br_city_center / item.avg_net_salary) * 100).toFixed(1)
              return (
                <div key={i} className="bg-card border border-border rounded-xl px-4 py-3.5 flex flex-col gap-2 transition-all hover:bg-elevated hover:border-border2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-hi flex items-center justify-center text-[.68rem] font-bold text-t3 flex-shrink-0">
                      #{i+1}
                    </span>
                    <div className="flex-1">
                      <p className="text-[.88rem] font-bold text-t1">{item.city}</p>
                      <p className="text-[.65rem] text-t3">{item.country}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-display text-[1.3rem] font-extrabold ${textCls}`}>
                        {item.salary_rent_ratio.toFixed(1)}x
                      </p>
                      <p className={`text-[.58rem] font-bold tracking-wider ${textCls}`}>
                        {getLabel(item.salary_rent_ratio).toUpperCase()}
                      </p>
                    </div>
                  </div>

                  <div className="h-1 bg-hi rounded overflow-hidden">
                    <div className="h-full rounded transition-all duration-500" style={{ width:`${pct}%`, background:color }} />
                  </div>

                  <div className="flex justify-between text-[.68rem] text-t3 flex-wrap gap-1">
                    <span>💰 ${item.avg_net_salary.toLocaleString('en-US',{maximumFractionDigits:0})}/mo</span>
                    <span>🏠 ${item.apt_1br_city_center.toLocaleString('en-US',{maximumFractionDigits:0})}/mo</span>
                    <span className={textCls}>{rentPct}% on rent</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
