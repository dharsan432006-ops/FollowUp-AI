import { useState } from 'react'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { useToast } from '../../store/useToast'

type Role = 'admin' | 'member'

interface OrgInviteFormProps {
  onInvite?: (email: string, role: Role) => Promise<void>
}

export function OrgInviteForm({ onInvite }: OrgInviteFormProps) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('member')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const { addToast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError('Valid email is required')
      return
    }
    setError('')
    setSending(true)
    try {
      if (onInvite) {
        await onInvite(email.trim(), role)
      } else {
        await new Promise(resolve => setTimeout(resolve, 800))
      }
      addToast(`Invitation sent to ${email}`, 'success')
      setEmail('')
      setRole('member')
      setSent(true)
      setTimeout(() => setSent(false), 3000)
    } catch {
      addToast('Failed to send invitation', 'error')
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="sm:col-span-2">
          <Input
            label="Email address"
            type="email"
            placeholder="colleague@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[#1C1917] dark:text-[#FAFAF9]">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="px-3 py-2 rounded-lg border border-[#E7E5E4] dark:border-[#292524] bg-white dark:bg-[#1C1917] text-sm text-[#1C1917] dark:text-[#FAFAF9] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={sending || !email.trim()}>
          {sending ? 'Sending...' : sent ? 'Sent!' : 'Send Invite'}
        </Button>
        {sent && (
          <span className="text-xs text-[#16A34A]">Invitation sent successfully</span>
        )}
      </div>
    </form>
  )
}
