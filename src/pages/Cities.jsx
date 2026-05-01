import { useEffect, useState, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { ApiService } from '../services/api'
import Spinner from '../components/Spinner'
import ErrorBox from '../components/ErrorBox'

const fmt = (n, dec = 0) =>
  n != null ? `$${Number(n).toLocaleString('en-US', { maximumFractionDigits: dec })}` : '—'

const ORDERINGS = [
  { label: 'Salary ↓',    value: '-avg_net_salary' },
  { label: 'Salary ↑',    value: 'avg_net_salary' },
  { label: 'Rent ↓',      value: '-apt_1br_city_center' },
  { label: 'Rent ↑',      value: 'apt_1br_city_center' },
  { label: 'Meal ↓',      value: '-meal_inexpensive_restaurant' },
  { label: 'City A–Z',    value: 'city' },
  { label: 'Country A–Z', value: 'country' },
]

export default function Cities() {
  const [cities, setCities]     = useState([])
  const [search, setSearch]     = useState('')
  const [ordering, setOrdering] = useState('-avg_net_salary')
  const [page, setPage]         = useState(1)
  const [total, setTotal]       = useState(0)
  const [hasNext, setHasNext]   = useState(false)
  const [loading, setLoading]   = useState(true)
  const [loadMore, setLoadMore] = useState(false)
  const [error, setError]       = useState(null)
  const debounce = useRef(null)

  const fetchCities = useCallback(async (s, o, p, append = false) => {
    try {
      setError(null)
      const data = await ApiService.getCities({ search: s || undefined, ordering: o, page: p })
      setCities(prev => append ? [...prev, ...data.results] : data.results)
      setTotal(data.count)
      setHasNext(!!data.next)
    } catch { setError('Failed to load cities.') }
  }, [])

  useEffect(() => {
    clearTimeout(debounce.current)
    debounce.current = setTimeout(() => {
      setLoading(true); setPage(1)
      fetchCities(search, ordering, 1).finally(() => setLoading(false))
    }, 350)
  }, [search, ordering, fetchCities])

  const handleLoadMore = async () => {
    if (!hasNext || loadMore) return
    setLoadMore(true)
    const next = page + 1; setPage(next)
    await fetchCities(search, ordering, next, true)
    setLoadMore(false)
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4">
        <div>
          <p className="eyebrow">EXPLORE</p>
          <h1 className="page-title">Cities</h1>
          <p className="page-sub">{total.toLocaleString()} cities found</p>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-3.5 transition-colors focus-within:border-cyan">
          <Search size={15} className="text-t3 flex-shrink-0" />
          <input
            className="flex-1 bg-transparent border-none outline-none text-t1 text-sm py-2.5 caret-cyan placeholder:text-t3"
            placeholder="Search city or country…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="text-t3 hover:text-t1 transition-colors p-1">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Ordering pills */}
        <div className="flex flex-wrap gap-1.5">
          {ORDERINGS.map(o => (
            <button
              key={o.value}
              onClick={() => setOrdering(o.value)}
              className={`pill ${ordering === o.value ? 'active' : ''}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? <Spinner message="Loading cities…" /> :
       error   ? <ErrorBox message={error} /> : (
        <>
          <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
            {cities.map(city => (
              <Link
                key={city.id}
                to={`/cities/${city.id}`}
                state={{ city }}
                className="flex flex-col gap-3.5 bg-card border border-border rounded-2xl p-4.5 p-[18px] transition-all hover:border-border2 hover:bg-elevated hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,.3)]"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-display text-[1.05rem] font-bold text-t1 tracking-[-0.02em]">{city.city}</h3>
                    <p className="text-[.72rem] text-t3 mt-0.5">{city.country}</p>
                  </div>
                  {city.avg_net_salary != null && (
                    <div className="bg-[rgba(34,211,165,.1)] border border-[rgba(34,211,165,.2)] rounded-lg px-2.5 py-1.5 text-right flex-shrink-0">
                      <span className="block text-[.58rem] text-green tracking-[.08em]">SALARY</span>
                      <span className="font-mono text-sm text-green font-semibold">{fmt(city.avg_net_salary)}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: '🏠 Rent 1BR',   val: fmt(city.apt_1br_city_center) },
                    { label: '🍽️ Cheap Meal', val: fmt(city.meal_inexpensive_restaurant, 2) },
                    { label: '⚡ Utilities',   val: fmt(city.basic_utilities_85m2) },
                    { label: '⛽ Gas/L',       val: city.gasoline_1l != null ? `$${Number(city.gasoline_1l).toFixed(2)}` : '—' },
                  ].map(s => (
                    <div key={s.label} className="bg-hi rounded-lg px-2.5 py-2">
                      <p className="text-[.62rem] text-t3">{s.label}</p>
                      <p className="font-mono text-[.88rem] font-medium text-t1">{s.val}</p>
                    </div>
                  ))}
                </div>

                {city.avg_net_salary && city.apt_1br_city_center && (
                  <div className="flex justify-between items-center pt-2.5 border-t border-border text-[.72rem] text-t3">
                    <span>Salary covers</span>
                    <strong className="font-mono text-cyan font-semibold text-sm">
                      {(city.avg_net_salary / city.apt_1br_city_center).toFixed(1)}x rent
                    </strong>
                  </div>
                )}
              </Link>
            ))}
          </div>

          {hasNext && (
            <div className="text-center py-2 pb-8">
              <button
                onClick={handleLoadMore}
                disabled={loadMore}
                className="bg-card border border-border2 text-t2 px-7 py-2.5 rounded-full text-sm font-semibold transition-all hover:border-cyan hover:text-cyan disabled:opacity-50"
              >
                {loadMore ? 'Loading…' : `Load more · ${total - cities.length} remaining`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
