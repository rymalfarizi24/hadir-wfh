import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import { EmployeeLayout } from './components/layouts/EmployeeLayout'
import { HrdLayout } from './components/layouts/HrdLayout'
import { Toaster } from './components/ui/sonner'
import { AttendancePage } from './pages/AttendancePage'
import { DashboardPage } from './pages/DashboardPage'
import { EmployeesPage } from './pages/EmployeesPage'
import { HistoryPage } from './pages/HistoryPage'
import { LoginPage } from './pages/LoginPage'
import { MonitoringPage } from './pages/MonitoringPage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Employee area. */}
          <Route element={<ProtectedRoute role="EMPLOYEE" />}>
            <Route element={<EmployeeLayout />}>
              <Route path="/" element={<AttendancePage />} />
              <Route path="/history" element={<HistoryPage />} />
            </Route>
          </Route>

          {/* HRD area. */}
          <Route element={<ProtectedRoute role="HRD" />}>
            <Route element={<HrdLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/monitoring" element={<MonitoringPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
