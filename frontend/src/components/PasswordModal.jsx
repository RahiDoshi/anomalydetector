import { useState } from 'react'

export default function PasswordModal({ filename, onSubmit, onCancel }) {
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!password.trim()) return
    setLoading(true)
    await onSubmit(password.trim())
    setLoading(false)
  }

  return (
    <div style={{
      position:'fixed', inset:0, zIndex:100,
      background:'rgba(0,0,0,0.7)',
      backdropFilter:'blur(8px)',
      display:'flex', alignItems:'center', justifyContent:'center',
      padding:'1rem',
    }}>
      <div className="glass fade-up" style={{ maxWidth:440, width:'100%', padding:'2rem' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:'1.5rem' }}>
          <div style={{ fontSize:'2rem' }}>🔒</div>
          <div>
            <h2 style={{ margin:0, fontSize:'1.1rem', fontWeight:700, color:'var(--text-1)' }}>
              Password Protected PDF
            </h2>
            <p style={{ margin:0, fontSize:'0.82rem', color:'var(--text-3)' }}>
              {filename}
            </p>
          </div>
        </div>

        <p style={{ color:'var(--text-2)', fontSize:'0.88rem', margin:'0 0 1.5rem' }}>
          This statement is encrypted. Enter your PDF password to continue.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            className="input"
            type="password"
            placeholder="Enter PDF password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoFocus
            style={{ marginBottom:'1rem' }}
          />
          <div style={{ display:'flex', gap:10 }}>
            <button type="submit" className="btn-primary" style={{ flex:1 }} disabled={loading || !password.trim()}>
              {loading ? 'Unlocking…' : 'Unlock & Process'}
            </button>
            <button type="button" className="btn-ghost" onClick={onCancel}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
