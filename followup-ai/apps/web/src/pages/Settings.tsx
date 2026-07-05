import { useState } from 'react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { OrgInviteForm } from '../components/shared/OrgInviteForm'
import { useTheme } from '../store/useTheme'
import { useAuth } from '../context/AuthContext'
import type { LeadStage } from '../lib/types'
import { STAGE_LABELS } from '../lib/types'

type Tab = 'profile' | 'team' | 'stages' | 'theme' | 'notifications'

const initialStages: LeadStage[] = ['new', 'contacted', 'interested', 'negotiating', 'won', 'lost']

export function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>('profile')
  const { theme, setTheme } = useTheme()
  const [stages] = useState<LeadStage[]>(initialStages)
  const { user } = useAuth()

  const tabs: { id: Tab; label: string }[] = [
    { id: 'profile', label: 'Profile' },
    { id: 'team', label: 'Team' },
    { id: 'stages', label: 'Pipeline Stages' },
    { id: 'theme', label: 'Theme' },
    { id: 'notifications', label: 'Notifications' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-[#1C1917] dark:text-[#FAFAF9] mb-6">Settings</h1>

      <div className="flex gap-1 mb-6 border-b border-[#E7E5E4] dark:border-[#292524] overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#EA580C] text-[#EA580C]'
                : 'border-transparent text-[#78716C] dark:text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-[#FAFAF9]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && (
        <Card className="p-6 max-w-lg">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Profile Information</h3>
          <div className="space-y-4">
            <Input label="Name" defaultValue={user?.name || 'Alex Rivera'} />
            <Input label="Email" defaultValue={user?.email || 'alex@followup.ai'} type="email" />
            <Input label="Company" defaultValue="FollowUp AI" />
            <div className="flex justify-end">
              <Button>Save Changes</Button>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'team' && (
        <Card className="p-6 max-w-lg">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Team Management</h3>
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] mb-3">Invite Team Member</h4>
              <OrgInviteForm />
            </div>
            <div className="p-4 bg-[#F5F5F4] dark:bg-[#292524] rounded-lg">
              <p className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">Current Plan: Solo</p>
              <p className="text-xs text-[#78716C] dark:text-[#A8A29E] mt-1">
                You can invite up to 2 team members on the free plan. Upgrade for unlimited seats.
              </p>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'stages' && (
        <Card className="p-6 max-w-lg">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Pipeline Stages</h3>
          <div className="space-y-2">
            {stages.map((stage) => (
              <div key={stage} className="flex items-center justify-between p-3 rounded-lg border border-[#E7E5E4] dark:border-[#292524]">
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: stage === 'new' ? '#78716C' : stage === 'contacted' ? '#3B82F6' : stage === 'interested' ? '#F59E0B' : stage === 'negotiating' ? '#EA580C' : stage === 'won' ? '#16A34A' : '#DC2626' }} />
                  <span className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">{STAGE_LABELS[stage]}</span>
                </div>
                <span className="text-xs text-[#78716C] dark:text-[#A8A29E] capitalize">{stage}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-[#A8A29E] mt-3">Drag to reorder stages (coming soon).</p>
        </Card>
      )}

      {activeTab === 'theme' && (
        <Card className="p-6 max-w-lg">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Appearance</h3>
          <div className="space-y-3">
            {(['light', 'dark'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`w-full flex items-center justify-between p-4 rounded-lg border transition-all cursor-pointer ${theme === t ? 'border-[#EA580C] bg-[#EA580C]/5' : 'border-[#E7E5E4] dark:border-[#292524] hover:border-[#EA580C]/30'}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${t === 'light' ? 'bg-[#FAFAF9] border border-[#E7E5E4]' : 'bg-[#0C0A09] border border-[#292524]'}`}>
                    {t === 'light' ? (
                      <svg className="w-5 h-5 text-[#F59E0B]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    ) : (
                      <svg className="w-5 h-5 text-[#3B82F6]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9] capitalize">{t} Mode</p>
                    <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">{t === 'light' ? 'Warm off-white background' : 'Dark background for low light'}</p>
                  </div>
                </div>
                {theme === t && (
                  <svg className="w-5 h-5 text-[#EA580C]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                )}
              </button>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'notifications' && (
        <Card className="p-6 max-w-lg">
          <h3 className="font-semibold text-[#1C1917] dark:text-[#FAFAF9] mb-4">Notifications</h3>
          <div className="space-y-4">
            {[
              { label: 'Daily follow-up reminders', desc: 'Get a daily email with your prioritized follow-ups' },
              { label: 'Lead stage changes', desc: 'Notify when a lead moves to a new stage' },
              { label: 'Overdue promises', desc: 'Alert when a promise becomes overdue' },
              { label: 'Weekly digest', desc: 'Weekly summary of pipeline activity' },
              { label: 'New lead alerts', desc: 'When a new lead is added from any source' },
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">{item.label}</p>
                  <p className="text-xs text-[#78716C] dark:text-[#A8A29E]">{item.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" defaultChecked={i < 3} className="sr-only peer" />
                  <div className="w-9 h-5 bg-[#E7E5E4] dark:bg-[#292524] rounded-full peer peer-checked:bg-[#EA580C] peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
                </label>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
