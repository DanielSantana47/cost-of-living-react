import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Cities from './pages/Cities'
import CityDetail from './pages/CityDetail'
import Rankings from './pages/Rankings'
import Compare from './pages/Compare'
import Affordability from './pages/Affordability'

export default function App() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="ml-[220px] flex-1 p-8 max-w-[calc(100vw-220px)] overflow-x-hidden">
        <Routes>
          <Route path="/"              element={<Dashboard />} />
          <Route path="/cities"        element={<Cities />} />
          <Route path="/cities/:id"    element={<CityDetail />} />
          <Route path="/rankings"      element={<Rankings />} />
          <Route path="/compare"       element={<Compare />} />
          <Route path="/affordability" element={<Affordability />} />
        </Routes>
      </main>
    </div>
  )
}
