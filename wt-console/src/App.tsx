import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useThemeEffect } from '@/hooks/useThemeEffect'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { MainLayout } from '@/components/Layout/MainLayout'
import { Login } from '@/pages/Login'
import { Monitor } from '@/pages/Monitor'
import { Schedule } from '@/pages/Schedule'
import { ScheduleListPage } from '@/pages/ScheduleListPage'
import { Placeholder } from '@/pages/Placeholder'
import { PositionDetailsPage } from '@/pages/strategy/PositionDetailsPage'
import { Combination } from '@/pages/Combination'
import '@/styles/global.css'

function App() {
  useThemeEffect()

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/monitor" replace />} />
          <Route path="monitor" element={<Monitor />} />
          <Route path="strategy" element={<Placeholder />} />
          <Route path="strategy/positions" element={<PositionDetailsPage />} />
          <Route path="strategy/trades" element={<Placeholder />} />
          <Route path="strategy/signals" element={<Placeholder />} />
          <Route path="strategy/rounds" element={<Placeholder />} />
          <Route path="strategy/daily" element={<Placeholder />} />
          <Route path="combination" element={<Combination />} />
          <Route path="channel" element={<Placeholder />} />
          <Route path="config" element={<Placeholder />} />
          {/* 扁平路由优先：/schedule/list 直接渲染完整调度列表页 */}
          <Route path="schedule/list" element={<ScheduleListPage />} />
          <Route path="schedule" element={<Schedule />}>
            <Route index element={<Navigate to="/schedule/list" replace />} />
            <Route path="logs" element={<Placeholder />} />
          </Route>
          <Route path="users" element={<Placeholder />} />
        </Route>
        <Route path="*" element={<Navigate to="/monitor" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
