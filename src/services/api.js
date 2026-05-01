import axios from 'axios'

export const BASE_URL = 'http://localhost:8000/api'
const api = axios.create({ baseURL: BASE_URL, timeout: 15000 })

export const ApiService = {
  getGlobalStats:     ()       => api.get('/stats/global/').then(r => r.data),
  getCountryStats:    (params) => api.get('/stats/countries/', { params }).then(r => r.data),
  getCities:          (params) => api.get('/cities/', { params }).then(r => r.data),
  getCityDetail:      (id)     => api.get(`/cities/${id}/`).then(r => r.data),
  getCityBreakdown:   (id)     => api.get(`/cities/${id}/breakdown/`).then(r => r.data),
  getRankings:        (params) => api.get('/rankings/', { params }).then(r => r.data),
  getSalaryRentRatio: (params) => api.get('/salary-rent-ratio/', { params }).then(r => r.data),
  getCountries:       ()       => api.get('/countries/').then(r => r.data),
  getMetrics:         ()       => api.get('/metrics/').then(r => r.data),
  compareCities:      (cities) => api.get('/compare/', { params: { cities: cities.join(',') } }).then(r => r.data),
}
