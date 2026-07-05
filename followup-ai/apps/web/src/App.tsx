import { Routes, Route } from 'react-router-dom'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { AuthenticatedLayout } from './components/shared/Layout'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { Landing } from './pages/Landing'
import { Dashboard } from './pages/Dashboard'
import { LeadList } from './pages/LeadList'
import { LeadDetail } from './pages/LeadDetail'
import { Pipeline } from './pages/Pipeline'
import { Calendar } from './pages/Calendar'
import { Assistant } from './pages/Assistant'
import { Analytics } from './pages/Analytics'
import { Settings } from './pages/Settings'
import { QueuePage } from './pages/QueuePage'
import { DealDNAPage } from './pages/DealDNAPage'
import { PitchPage } from './pages/PitchPage'
import { DigestPage } from './pages/DigestPage'
import { ShareableClientPage } from './pages/ShareableClientPage'

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/share/:token" element={<ShareableClientPage />} />
        <Route element={<AuthenticatedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/queue" element={<QueuePage />} />
          <Route path="/leads" element={<LeadList />} />
          <Route path="/leads/:id" element={<LeadDetail />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/deal-dna" element={<DealDNAPage />} />
          <Route path="/pitch" element={<PitchPage />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/digest" element={<DigestPage />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Routes>
      <SpeedInsights />
    </ErrorBoundary>
  )
}
