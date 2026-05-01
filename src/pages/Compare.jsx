import { useState, useCallback } from 'react'
import { Plus, X } from 'lucide-react'
import {
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    ResponsiveContainer,
    Tooltip,
    Legend
} from 'recharts'
import { ApiService } from '../services/api'
import Card from '../components/Card'
import SectionHeader from '../components/SectionHeader'
import Spinner from '../components/Spinner'

const CITY_COLORS = ['#00D4FF', '#F5A623', '#22D3A5', '#A78BFA', '#FF5757']

const METRICS = [
    { key: 'avg_net_salary', label: 'Salary', icon: '💰' },
    { key: 'apt_1br_city_center', label: 'Rent 1BR', icon: '🏠' },
    { key: 'meal_inexpensive_restaurant', label: 'Cheap Meal', icon: '🍽️' },
    { key: 'meal_for_two_mid_range', label: 'Meal for 2', icon: '👫' },
    { key: 'gasoline_1l', label: 'Gasoline/L', icon: '⛽' },
    { key: 'basic_utilities_85m2', label: 'Utilities', icon: '⚡' },
    { key: 'internet_60mbps', label: 'Internet', icon: '🌐' },
    { key: 'fitness_club_monthly', label: 'Gym/mo', icon: '🏋️' },
    { key: 'cinema_ticket', label: 'Cinema', icon: '🎬' },
    { key: 'cappuccino', label: 'Cappuccino', icon: '☕' },
    { key: 'monthly_pass', label: 'Transit Pass', icon: '🎟️' },
    { key: 'taxi_1km', label: 'Taxi/km', icon: '🚕' },
]

const fmt = (n, dec = 2) =>
    n != null ? `$${Number(n).toFixed(dec)}` : '—'

export default function Compare() {
    const [input, setInput] = useState('')
    const [names, setNames] = useState([])
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const addCity = () => {
        const t = input.trim()
        if (!t || names.includes(t) || names.length >= 5) return
        setNames(p => [...p, t])
        setInput('')
    }

    const removeCity = name => {
        setNames(p => p.filter(c => c !== name))
        setData([])
    }

    const compare = useCallback(async () => {
        if (names.length < 2) return

        setLoading(true)
        setError(null)

        try {
            const d = await ApiService.compareCities(names)

            if (!d.cities?.length) {
                setError('No cities found. Check spelling.')
                setData([])
            } else {
                setData(d.cities)
            }
        } catch {
            setError('Failed. Is Django running on localhost:8000?')
        } finally {
            setLoading(false)
        }
    }, [names])

    const radarData = METRICS.slice(0, 6).map(m => {
        const vals = data.map(c => c[m.key]).filter(Boolean)
        const max = Math.max(...vals, 1)

        const row = { metric: m.label }

        data.forEach(c => {
            row[c.city] = Math.round(((c[m.key] ?? 0) / max) * 100)
        })

        return row
    })

    return (
        <div className="flex flex-col gap-5 animate-fade-up">
            <div>
                <p className="eyebrow">ANALYZE</p>
                <h1 className="page-title">Compare Cities</h1>
                <p className="page-sub">Up to 5 cities side by side</p>
            </div>

            {/* Input */}
            <Card>
                <div className="flex gap-2.5 mb-2">
                    <input
                        className="input-base flex-1"
                        placeholder="Enter city name (e.g. London, Tokyo, São Paulo)…"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addCity()}
                    />
                    <button
                        onClick={addCity}
                        disabled={names.length >= 5}
                        className="btn-cyan flex items-center gap-1.5 px-4"
                    >
                        <Plus size={15} /> Add
                    </button>
                </div>
                <p className="text-t3 text-xs">
                    Press Enter or click Add · max 5 cities
                </p>
            </Card>

            {/* Tags + Compare btn */}
            {names.length > 0 && (
                <div className="flex flex-wrap gap-2 items-center">
                    {names.map((name, i) => (
                        <div
                            key={name}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-full border"
                            style={{
                                borderColor: CITY_COLORS[i],
                                background: `${CITY_COLORS[i]}18`
                            }}
                        >
                            <span
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{ background: CITY_COLORS[i] }}
                            />
                            <span
                                className="text-sm font-semibold"
                                style={{ color: CITY_COLORS[i] }}
                            >
                                {name}
                            </span>
                            <button
                                onClick={() => removeCity(name)}
                                className="text-t3 hover:text-t1 transition-colors"
                            >
                                <X size={12} />
                            </button>
                        </div>
                    ))}

                    {names.length >= 2 && (
                        <button
                            onClick={compare}
                            disabled={loading}
                            className="ml-auto btn-cyan px-6 py-2.5 font-extrabold tracking-wide"
                        >
                            {loading
                                ? 'Comparing…'
                                : `Compare ${names.length} Cities →`}
                        </button>
                    )}
                </div>
            )}

            {error && (
                <p className="text-red text-sm text-center py-2">
                    {error}
                </p>
            )}

            {loading && (
                <Spinner message="Fetching city data…" />
            )}

            {data.length > 0 && (
                <>
                    {/* Radar chart */}
                    <Card elevated>
                        <SectionHeader
                            title="Cost Profile · Radar"
                            sub="Relative comparison · top 6 metrics"
                            accent="cyan"
                        />
                        <ResponsiveContainer width="100%" height={320}>
                            <RadarChart data={radarData}>
                                <PolarGrid stroke="#162336" />
                                <PolarAngleAxis
                                    dataKey="metric"
                                    tick={{
                                        fill: '#7DA4C8',
                                        fontSize: 11,
                                        fontFamily: 'DM Sans'
                                    }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        background: '#112035',
                                        border: '1px solid #1E3050',
                                        borderRadius: 8,
                                        fontSize: 12
                                    }}
                                    labelStyle={{ color: '#7DA4C8' }}
                                />
                                <Legend
                                    wrapperStyle={{
                                        fontSize: 12,
                                        paddingTop: 10
                                    }}
                                />

                                {data.map((city, i) => (
                                    <Radar
                                        key={city.city}
                                        name={city.city}
                                        dataKey={city.city}
                                        stroke={CITY_COLORS[i]}
                                        fill={CITY_COLORS[i]}
                                        fillOpacity={0.12}
                                        strokeWidth={2}
                                    />
                                ))}
                            </RadarChart>
                        </ResponsiveContainer>
                    </Card>

                    {/* Table */}
                    <Card elevated>
                        <SectionHeader
                            title="Side-by-Side Metrics"
                            sub="USD · ▲ highest · ▼ lowest"
                            accent="amber"
                        />
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm border-collapse">
                                <thead>
                                    <tr className="border-b-2 border-border">
                                        <th className="text-left py-2.5 px-3.5 text-t3 text-xs font-semibold">
                                            Metric
                                        </th>
                                        {data.map((c, i) => (
                                            <th
                                                key={c.city}
                                                className="py-2.5 px-3.5 text-center"
                                            >
                                                <p
                                                    className="font-display font-extrabold text-sm"
                                                    style={{ color: CITY_COLORS[i] }}
                                                >
                                                    {c.city}
                                                </p>
                                                <p className="text-t3 text-[.62rem] font-normal">
                                                    {c.country}
                                                </p>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {METRICS.map((m, ri) => {
                                        const vals = data
                                            .map(c => c[m.key])
                                            .filter(v => v != null)

                                        const max = Math.max(...vals)
                                        const min = Math.min(...vals)

                                        return (
                                            <tr
                                                key={m.key}
                                                className={`border-b border-border ${
                                                    ri % 2 === 0
                                                        ? 'bg-[rgba(255,255,255,.012)]'
                                                        : ''
                                                } hover:bg-hi transition-colors`}
                                            >
                                                <td className="py-2 px-3.5 text-t2 text-xs whitespace-nowrap">
                                                    <span className="mr-2">
                                                        {m.icon}
                                                    </span>
                                                    {m.label}
                                                </td>

                                                {data.map((c, ci) => {
                                                    const v = c[m.key]
                                                    const isMax =
                                                        v === max && vals.length > 1
                                                    const isMin =
                                                        v === min && vals.length > 1

                                                    return (
                                                        <td
                                                            key={c.city}
                                                            className="py-2 px-3.5 text-center font-mono font-medium"
                                                            style={{
                                                                color: CITY_COLORS[ci]
                                                            }}
                                                        >
                                                            {fmt(v)}
                                                            {isMax && (
                                                                <sup className="text-red font-bold ml-0.5 text-[.55rem]">
                                                                    ▲
                                                                </sup>
                                                            )}
                                                            {isMin && (
                                                                <sup className="text-green font-bold ml-0.5 text-[.55rem]">
                                                                    ▼
                                                                </sup>
                                                            )}
                                                        </td>
                                                    )
                                                })}
                                            </tr>
                                        )
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </>
            )}
        </div>
    )
}