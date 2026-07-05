import { useUI } from '../../store/useUI'
import { useTheme } from '../../store/useTheme'
import { useToast } from '../../store/useToast'
import { useAuth } from '../../context/AuthContext'

export function TopBar() {
  const { toggleSidebar, sidebarOpen } = useUI()
  const { theme, toggle } = useTheme()
  const { addToast } = useToast()
  const { user } = useAuth()

  return (
    <header className="sticky top-0 z-20 h-16 bg-white dark:bg-[#0C0A09] border-b border-[#E7E5E4] dark:border-[#292524] flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="hidden md:flex p-2 rounded-lg text-[#78716C] hover:bg-[#F5F5F4] dark:hover:bg-[#292524] cursor-pointer"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={sidebarOpen ? 'M11 19l-7-7 7-7m8 14l-7-7 7-7' : 'M13 5l7 7-7 7M5 5l7 7-7 7'} />
          </svg>
        </button>
        <span className="md:hidden text-lg font-bold text-[#EA580C]">FollowUp AI</span>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={toggle}
          className="p-2 rounded-lg text-[#78716C] hover:bg-[#F5F5F4] dark:hover:bg-[#292524] cursor-pointer"
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          )}
        </button>

        {/* Notification bell */}
        <button onClick={() => addToast('No new notifications', 'info')} className="relative p-2 rounded-lg text-[#78716C] hover:bg-[#F5F5F4] dark:hover:bg-[#292524] cursor-pointer">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#DC2626] rounded-full" />
        </button>

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-[#EA580C] text-white flex items-center justify-center text-xs font-bold">
          {user?.avatar || user?.name?.split(' ').map(n => n[0]).join('') || '?'}
        </div>
      </div>
    </header>
  )
}
