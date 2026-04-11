import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getDashboard } from '../lib/api'
import { useAuth }      from '../App'
import StatsCard        from '../components/StatsCard'
import AnomalyChart     from '../components/AnomalyChart'
import RiskCard         from '../components/RiskCard'
import toast from 'react-hot-toast'

const MAX_WIDTH = { maxWidth:1200, margin:'0 auto' }

export default function Dashboard() {
  const { user }    = useAuth()
  const navigate    = useNavigate()
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)

  const userId = user?.id || 'demo-user'

  useEffect(() => {
    setLoading(true)
    getDashboard(userId)
      .then(setData)
      .catch((e) => { console.error(e); toast.error('Could not load dashboard. Is the backend running?'); })
      .finally(() => setLoading(false))
  }, [userId])

  const normal = (data?.total_transactions || 0) - (data?.anomaly_count || 0)

  return (
    <div className="page-container" style={{ ...MAX_WIDTH, paddingTop:'2rem' }}>
      
      {/* ── Dynamic Hero Block ───────────────────────── */}
      <div className="glass fade-up hero-block" style={{
        marginBottom: '2.5rem',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.05) 100%)',
        position: 'relative',
        overflow: 'hidden',
        border: 'none',
        boxShadow: 'none'
      }}>
        <div style={{ position: 'absolute', top: -100, right: -100, width: 300, height: 300, background: 'var(--accent)', filter: 'blur(120px)', opacity: 0.15, borderRadius: '50%' }}></div>
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ margin:0, fontSize:'2.2rem', fontWeight:800, letterSpacing:'-0.03em', color: 'var(--text-1)' }}>
              Overview
            </h1>
            <p style={{ margin:'8px 0 0', color:'var(--text-2)', fontSize:'1rem', fontWeight: 500 }}>
              Welcome back, <span style={{ color: 'var(--text-1)' }}>{user?.email || 'Demo User'}</span>. Here's your risk summary.
            </p>
          </div>
          <Link to="/upload" className="btn-primary" style={{ textDecoration:'none', display: 'flex', alignItems: 'center', gap: 8, padding: '0.8rem 1.8rem', fontSize: '1rem' }}>
            <span style={{ fontSize: '1.2rem' }}>+</span> New Statement
          </Link>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign:'center', padding:'6rem 0', color:'var(--text-3)' }}>
          <div className="spinner" style={{ width:48, height:48, borderRadius:'50%', border:'4px solid rgba(99,102,241,0.1)', borderTopColor:'var(--accent)', margin:'0 auto 20px' }} />
          <p style={{ fontWeight: 600, letterSpacing: '0.02em' }}>Fetching live data…</p>
        </div>
      ) : (
        <>
          {/* ── Stats Row ───────────────────────────────── */}
          <div className="fade-up" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:24, marginBottom:24, animationDelay: '0.1s' }}>
            <StatsCard label="Evaluated Sources"     value={data?.total_uploads}       icon="📂" accent="rgba(99,102,241,0.12)" />
            <StatsCard label="Total Transactions"  value={data?.total_transactions}  icon="💳" accent="rgba(16,185,129,0.12)" />
            <StatsCard label="Anomalies Flagged"   value={data?.anomaly_count}       icon="⚠️" accent="rgba(239,68,68,0.12)" />
            <StatsCard label="Risk Density"        value={`${data?.anomaly_pct || 0}%`} icon="📊" accent="rgba(245,158,11,0.12)" sub={data?.total_transactions ? `Based on ${data.total_transactions} records` : 'No data yet'} />
          </div>

          {/* ── Visualization Row ─────────────────────── */}
          <div className="fade-up viz-row" style={{ display:'grid', gap:24, marginBottom:24, animationDelay: '0.2s' }}>
            <AnomalyChart normalCount={normal} anomalyCount={data?.anomaly_count || 0} />
            <RiskCard
              anomalyPct={data?.anomaly_pct || 0}
              anomalyCount={data?.anomaly_count || 0}
              total={data?.total_transactions || 0}
            />
          </div>

          {/* ── All Uploads Table ────────────────==== */}
          <div className="glass fade-up table-card" style={{ animationDelay: '0.3s' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.5rem' }}>
              <p style={{ margin:0, fontWeight:800, fontSize:'1.1rem', letterSpacing:'-0.02em', color:'var(--text-1)' }}>
                All Uploaded Statements
              </p>
            </div>
            
            {!data?.recent_uploads?.length ? (
              <div style={{ textAlign:'center', padding:'3rem 0', background: 'var(--bg-primary)', borderRadius: 16 }}>
                <p style={{ fontSize:'2rem', marginBottom:12 }}>✨</p>
                <p style={{ margin:0, color: 'var(--text-2)', fontWeight: 500 }}>All clear! <Link to="/upload" style={{ color:'var(--accent)', textDecoration:'none', fontWeight: 600 }}>Upload a new statement</Link></p>
              </div>
            ) : (
              <div className="table-wrap">
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '16px 24px', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-2)', borderBottom: '1px solid var(--border)' }}>Filename</th>
                      <th style={{ padding: '16px 24px', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-2)', borderBottom: '1px solid var(--border)' }}>Date & Size</th>
                      <th style={{ padding: '16px 24px', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-2)', borderBottom: '1px solid var(--border)', textAlign: 'right' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent_uploads.map((u) => (
                      <tr 
                        key={u.id}
                        onClick={() => u.status === 'done' && navigate(`/results/${u.id}`)}
                        className={u.status === 'done' ? "glass-hover" : ""}
                        style={{
                          cursor: u.status === 'done' ? 'pointer' : 'default',
                          borderBottom: '1px solid var(--border)',
                          transition: 'background 0.2s, transform 0.2s',
                          background: 'transparent'
                        }}
                      >
                        <td style={{ padding: '18px 24px', fontWeight: 600, color: 'var(--text-1)' }}>
                          <span style={{ marginRight: 12 }}>📄</span>
                          {u.filename}
                        </td>
                        <td style={{ padding: '18px 24px', color: 'var(--text-2)', fontSize: '0.86rem' }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-1)' }}>{new Date(u.uploaded_at).toLocaleDateString()}</span>
                          <span style={{ margin: '0 8px', opacity: 0.5 }}>•</span>
                          {u.transaction_count} txns
                        </td>
                        <td style={{ padding: '18px 24px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 16 }}>
                            {u.anomaly_count > 0 && (
                              <span style={{ fontSize:'0.82rem', color:'var(--danger)', fontWeight:700 }}>
                                {u.anomaly_count} Anomalies
                              </span>
                            )}
                            <span className={u.status === 'done' ? 'badge badge-low' : 'badge badge-medium'} style={{ padding: '6px 14px', fontSize: '0.75rem' }}>
                              {u.status}
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
      <style>{`
        .page-container { padding-left: 1.5rem; padding-right: 1.5rem; }
        .hero-block { padding: 3rem; }
        .viz-row { grid-template-columns: 1fr 1fr; }
        .table-card { padding: 2.5rem; }
        @media (max-width: 768px) {
          .page-container { padding-left: 1rem; padding-right: 1rem; }
          .hero-block { padding: 1.5rem; }
          .viz-row { grid-template-columns: 1fr !important; }
          .table-card { padding: 1.25rem; }
        }
      `}</style>
    </div>
  )
}
