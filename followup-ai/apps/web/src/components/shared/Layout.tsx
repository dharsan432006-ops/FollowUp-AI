import { Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { ToastContainer } from '../ui/ToastContainer'
import { ErrorBoundary } from '../ui/ErrorBoundary'
import { useUI } from '../../store/useUI'

export function AuthenticatedLayout() {
  const { isAuthenticated } = useAuth()
  const { sidebarOpen } = useUI()

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] dark:bg-[#0C0A09]">
      <Sidebar />
      <div className={`transition-all duration-200 ease-out ${sidebarOpen ? 'md:ml-56' : 'md:ml-16'}`}>
        <TopBar />
        <main className="p-4 md:p-6 pb-20 md:pb-6">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}
