import { Link, useNavigate, useLocation } from 'react-router-dom'
import { auth, isDemoMode } from '../lib/supabase'
import { useAuth, useTheme } from '../App'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const loc      = useLocation()

  const handleSignOut = async () => {
    await auth.signOut()
    toast.success('Signed out')
    navigate('/login')
  }

  const isActive = (path) => loc.pathname === path

  return (
    <nav style={{
      background:     'var(--bg-card)',
      backdropFilter: 'var(--glass-blur)',
      borderBottom:   '1px solid var(--border)',
      padding:        '0 1.5rem',
      position:       'sticky',
      top:            0,
      zIndex:         50,
      boxShadow:      '0 4px 20px rgba(0,0,0,0.05)',
      transition:     'background 0.4s ease, border-color 0.4s ease'
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', height: 70, gap: 16 }}>
        {/* Logo */}
        <Link to="/dashboard" style={{ display:'flex', alignItems:'center', gap:12, textDecoration:'none', marginRight:24 }}>
          <img src="/logo.png" alt="AnomalyGuard Logo" style={{ width: 36, height: 36, objectFit: 'contain' }} />
          <span className="logo-text" style={{ fontWeight:800, fontSize:'1.15rem', color:'var(--text-1)', letterSpacing:'-0.03em' }}>
            AnomalyGuard
          </span>
        </Link>

        {/* Nav links */}
        <div style={{ display:'flex', gap:8, flex:1 }}>
          {[[ '/dashboard', 'Dashboard'], ['/upload', 'Upload']].map(([path, label]) => (
            <Link key={path} to={path} className="nav-link" style={{
              padding:      '8px 16px',
              borderRadius: 12,
              textDecoration: 'none',
              fontSize:     '0.9rem',
              fontWeight:   600,
              color:        isActive(path) ? 'var(--accent)' : 'var(--text-2)',
              background:   isActive(path) ? 'rgba(99,102,241,0.1)' : 'transparent',
              transition:   'all 0.2s',
            }}>
              {label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div className="right-nav" style={{ display:'flex', alignItems:'center', gap:16 }}>
          <button onClick={toggleTheme} className="btn-ghost" style={{ padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', width: 38, height: 38 }}>
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          
          {isDemoMode && (
            <span className="demo-badge" style={{ fontSize:'0.72rem', padding:'4px 12px', borderRadius:999, background:'rgba(245,158,11,0.1)', color:'#f59e0b', border:'1px solid rgba(245,158,11,0.2)', fontWeight:700 }}>
              DEMO
            </span>
          )}
          <span style={{ fontSize:'0.85rem', color:'var(--text-3)', fontWeight: 500, display: 'none' }} className="user-email">
            {user?.email}
          </span>
          <button onClick={handleSignOut} className="btn-primary sign-out-btn" style={{ padding:'8px 18px', fontSize:'0.85rem' }}>
            Sign out
          </button>
        </div>
      </div>
      <style>{`
        /* Responsive adjustments */
        @media (max-width: 768px) {
          nav { padding: 0 1rem !important; }
          .nav-link { padding: 6px 12px !important; font-size: 0.85rem !important; }
        }
        @media (max-width: 600px) {
          .logo-text { display: none !important; }
          .right-nav { gap: 8px !important; }
          .sign-out-btn { padding: 6px 12px !important; font-size: 0.75rem !important; }
          .nav-link { font-size: 0.8rem !important; padding: 6px 10px !important; }
        }
        @media (max-width: 400px) {
          .demo-badge { display: none !important; } /* Hide DEMO on extremely small screens */
        }
      `}</style>
    </nav>
  )
}
