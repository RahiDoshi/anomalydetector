import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { auth, isDemoMode, signInWithGoogle } from '../lib/supabase'
import toast from 'react-hot-toast'

export default function Signup() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [confirm,  setConfirm]  = useState('')
  const [loading,  setLoading]  = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (password !== confirm) { toast.error('Passwords do not match'); return }
    if (password.length < 6)  { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    const { error } = await auth.signUp({ email, password })
    setLoading(false)
    if (error) { toast.error(error.message); return }
    if (isDemoMode) {
      toast.success('Account created!')
      navigate('/dashboard')
    } else {
      toast.success('Check your email to confirm your account.')
      navigate('/login')
    }
  }

  const handleGoogleSignUp = async () => {
    const { error } = await signInWithGoogle()
    if (error) { toast.error(error.message) }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* ── Left Side: Branding / Visual ───────────────────────── */}
      <div style={{
        flex: 1,
        display: 'none',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '4rem',
        background: 'linear-gradient(135deg, rgba(8,11,20,1) 0%, rgba(13,17,23,0.8) 100%), url("https://images.unsplash.com/photo-1639322537231-2f206e06af84?q=80&w=2000&auto=format&fit=crop")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        position: 'relative',
      }} className="desktop-split">
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(8,11,20,0.9), rgba(8,11,20,0.4))' }}></div>
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 500 }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <img src="/logo.png" alt="AnomalyGuard Logo" style={{ width: 64, height: 64, objectFit: 'contain' }} />
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, color: '#fff', lineHeight: 1.1, marginBottom: '1.5rem', letterSpacing: '-0.03em' }}>
            Start analyzing <br/>in <span style={{ color: 'var(--accent)' }}>seconds.</span>
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-2)', lineHeight: 1.6, fontWeight: 400 }}>
            Join thousands of users utilizing unsupervised machine learning to track, secure, and understand their credit card statements.
          </p>

          <div style={{ display: 'flex', gap: 15, marginTop: '3rem' }}>
            {[
              { label: 'Bank Agnostic', icon: '🏦' },
              { label: 'Local Encryption', icon: '🔒' },
              { label: 'AI Anomaly Scoring', icon: '🤖' }
            ].map((f) => (
              <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.05)', padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)' }}>
                 <span style={{ fontSize: '1.2rem' }}>{f.icon}</span>
                 <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-1)' }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right Side: Form ───────────────────────────────────── */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        background: 'var(--bg-primary)',
        position: 'relative',
      }}>
        {isDemoMode && (
          <div style={{ position: 'absolute', top: 20, right: 20, padding: '6px 12px', borderRadius: 6, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600 }}>
            ⚡ Demo Mode Active
          </div>
        )}

        <div className="fade-up" style={{ width: '100%', maxWidth: 440, padding: '2.5rem', background: 'var(--bg-card)', borderRadius: 24, border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)', backdropFilter: 'var(--glass-blur)' }}>
          
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.02em', color: 'var(--text-1)' }}>
              Create an account
            </h2>
            <p style={{ margin: 0, color: 'var(--text-2)', fontSize: '0.95rem' }}>
              Get started with AnomalyGuard today.
            </p>
          </div>

          <button onClick={handleGoogleSignUp} className="btn-ghost" style={{ width: '100%', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: 'var(--input-bg)' }}>
            <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Sign up with Google
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1.5rem' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }}></div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>Or continue with email</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }}></div>
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>
                Email
              </label>
              <input
                className="input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>
                Password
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
                Confirm Password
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
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '2.5rem', fontSize: '0.9rem', color: 'var(--text-3)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--text-1)', textDecoration: 'none', fontWeight: 700, borderBottom: '2px solid var(--border)', paddingBottom: 2 }}>
              Sign in
            </Link>
          </p>

        </div>
      </div>

      <style>{`
        @media (min-width: 900px) {
          .desktop-split { display: flex !important; }
        }
      `}</style>
    </div>
  )
}
