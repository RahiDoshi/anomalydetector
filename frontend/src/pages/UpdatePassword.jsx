import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../lib/supabase'
import toast from 'react-hot-toast'

export default function UpdatePassword() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm]   = useState('')
  const [loading, setLoading]   = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is actually authenticated (they should be if they clicked the magic link)
    const checkSession = async () => {
      const { data } = await auth.getUser()
      if (!data?.user) {
        toast.error('Invalid or expired password reset link')
        navigate('/login')
      }
    }
    checkSession()
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) {
      toast.error('Passwords do not match')
      return
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    const { error } = await auth.updateUser({ password })
    setLoading(false)

    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Password successfully updated!')
      navigate('/dashboard')
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="fade-up" style={{ width: '100%', maxWidth: 440, padding: '2.5rem', background: 'var(--bg-card)', borderRadius: 24, border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)', backdropFilter: 'var(--glass-blur)' }}>
        
        <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', margin: '0 auto 1.2rem' }}>
            🔒
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.02em', color: 'var(--text-1)' }}>
            Reset Password
          </h2>
          <p style={{ margin: 0, color: 'var(--text-2)', fontSize: '0.95rem' }}>
            Please enter your new password below.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>
              New Password
            </label>
            <input
              className="input"
              type="password"
              placeholder="6+ characters"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          
          <div style={{ marginBottom: '2.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>
              Confirm New Password
            </label>
            <input
              className="input"
              type="password"
              placeholder="Repeat password"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', letterSpacing: '0.02em' }} disabled={loading}>
            {loading ? 'Updating Password…' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}
