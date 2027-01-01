import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Onboarding from './pages/Onboarding'
import Login from './pages/Login'
import Home from './pages/Home'
import Catalogue from './pages/Catalogue'
import Encyclopedia from './pages/Encyclopedia'
import PlantInfo from './pages/PlantInfo'
import Wishlist from './pages/Wishlist'
import Garden from './pages/Garden'
import Diagnosis from './pages/Diagnosis'
import AddPlant from './pages/AddPlant'
import CareTips from './pages/CareTips'
import Profile from './pages/Profile'
import PlantIdentifier from './pages/PlantIdentifier'
import LocationDetail from './pages/LocationDetail'
import RecommendedPlan from './pages/RecommendedPlan'
import PlantFamilies from './pages/PlantFamilies'
import FindPlants from './pages/FindPlants'
import LightMeter from './pages/LightMeter'
import Community from './pages/Community'
import Privacy from './pages/Privacy'
import DeleteAccount from './pages/DeleteAccount'
import RouteTracker from './components/RouteTracker'
import NotificationBell from './components/NotificationBell'

function RequireUser({ children }) {
  const user = localStorage.getItem('user')
  return user ? children : <Navigate to="/onboarding" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <RouteTracker />
      <NotificationBell />
      <div className="app-shell">
        <Routes>
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/login" element={<Login />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/delete-account" element={<DeleteAccount />} />
          <Route
            path="/home"
            element={<RequireUser><Home /></RequireUser>}
          />
          <Route
            path="/encyclopedia"
            element={<RequireUser><Encyclopedia /></RequireUser>}
          />
          <Route
            path="/plant/:slug"
            element={<RequireUser><PlantInfo /></RequireUser>}
          />
          <Route
            path="/catalogue/search"
            element={<RequireUser><Catalogue /></RequireUser>}
          />
          <Route
            path="/catalogue/:filterType/:slug"
            element={<RequireUser><Catalogue /></RequireUser>}
          />
          <Route
            path="/wishlist"
            element={<RequireUser><Wishlist /></RequireUser>}
          />
          <Route
            path="/garden"
            element={<RequireUser><Garden /></RequireUser>}
          />
          <Route
            path="/diagnosis"
            element={<RequireUser><Diagnosis /></RequireUser>}
          />
          <Route
            path="/add-plant"
            element={<RequireUser><AddPlant /></RequireUser>}
          />
          <Route
            path="/care-tips"
            element={<RequireUser><CareTips /></RequireUser>}
          />
          <Route
            path="/care-tips/:plantId"
            element={<RequireUser><CareTips /></RequireUser>}
          />
          <Route
            path="/profile"
            element={<RequireUser><Profile /></RequireUser>}
          />
          <Route
            path="/identify"
            element={<RequireUser><PlantIdentifier /></RequireUser>}
          />
          <Route
            path="/location/:id"
            element={<RequireUser><LocationDetail /></RequireUser>}
          />
          <Route
            path="/recommended-plan/:plantId"
            element={<RequireUser><RecommendedPlan /></RequireUser>}
          />
          <Route
            path="/plant-families"
            element={<RequireUser><PlantFamilies /></RequireUser>}
          />
          <Route
            path="/find-plants"
            element={<RequireUser><FindPlants /></RequireUser>}
          />
          <Route
            path="/light-meter"
            element={<RequireUser><LightMeter /></RequireUser>}
          />
          <Route
            path="/community"
            element={<RequireUser><Community /></RequireUser>}
          />
          <Route
            path="*"
            element={
              localStorage.getItem('user')
                ? <Navigate to="/garden" replace />
                : <Navigate to="/onboarding" replace />
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  )
}
