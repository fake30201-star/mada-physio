import { Routes, Route, Navigate } from 'react-router-dom'
import { PublicLayout, ScrollToTop } from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Services from './pages/Services.jsx'
import ServiceDetail from './pages/ServiceDetail.jsx'
import Team from './pages/Team.jsx'
import Booking from './pages/Booking.jsx'
import Contact from './pages/Contact.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import Dashboard from './pages/admin/Dashboard.jsx'
import AdminAppointments from './pages/admin/AdminAppointments.jsx'
import AdminServices from './pages/admin/AdminServices.jsx'
import AdminPatients from './pages/admin/AdminPatients.jsx'
import AdminSettings from './pages/admin/AdminSettings.jsx'
import AdminDoctors from './pages/admin/AdminDoctors.jsx'
import AdminHolidays from './pages/admin/AdminHolidays.jsx'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/team" element={<Team />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/contact" element={<Contact />} />
        </Route>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="appointments" element={<AdminAppointments />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="doctors" element={<AdminDoctors />} />
          <Route path="holidays" element={<AdminHolidays />} />
          <Route path="patients" element={<AdminPatients />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
