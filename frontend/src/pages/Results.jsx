import { useState, useEffect } from 'react'
import { useParams, Link }     from 'react-router-dom'
import { runPrediction }       from '../lib/api'
import TransactionTable        from '../components/TransactionTable'
import StatsCard               from '../components/StatsCard'
import AnomalyChart            from '../components/AnomalyChart'
import RiskCard                from '../components/RiskCard'
import toast                   from 'react-hot-toast'

const MAX_WIDTH = { maxWidth:1200, margin:'0 auto', paddingTop:'2rem' }

export default function Results() {
  const { uploadId }     = useParams()
  const [data, setData]  = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!uploadId) return
    runPrediction(uploadId)
      .then(setData)
      .catch(err => {
        console.error(err)
        const msg = err.response?.data?.detail || 'Failed to load results'
        toast.error(msg)
      })
      .finally(() => setLoading(false))
  }, [uploadId])

  const transactions = data?.transactions || []
  const normalCount  = transactions.filter(t => !t.is_anomaly).length
  const anomalyCount = data?.anomaly_count || 0

  return (
    <div className="page-container" style={MAX_WIDTH}>
      
      {/* ── Dynamic Hero Block ───────────────────────── */}
      <div className="glass fade-up hero-block" style={{
        marginBottom: '2.5rem',
        background: 'linear-gradient(135deg, rgba(81,140,248,0.06) 0%, rgba(56,189,248,0.05) 100%)',
        position: 'relative',
        overflow: 'hidden',
        border: 'none',
        boxShadow: 'none'
      }}>
        <div style={{ position: 'absolute', top: -100, right: -100, width: 300, height: 300, background: 'var(--accent)', filter: 'blur(120px)', opacity: 0.15, borderRadius: '50%' }}></div>
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
              <Link to="/dashboard" style={{ color:'var(--text-3)', textDecoration:'none', fontSize:'0.85rem', fontWeight: 600 }}>← Back to Dashboard</Link>
            </div>
            <h1 style={{ margin:0, fontSize:'2.2rem', fontWeight:800, letterSpacing:'-0.03em', color: 'var(--text-1)' }}>
              Analysis Results
            </h1>
            <p style={{ margin:'8px 0 0', color:'var(--text-2)', fontSize:'1rem', fontWeight: 500 }}>
              Upload ID: <span style={{ fontFamily:'monospace', color:'var(--text-3)' }}>{uploadId}</span>
            </p>
          </div>
          <Link to="/upload" className="btn-ghost" style={{ textDecoration:'none', padding: '0.8rem 1.8rem', fontSize: '1rem', fontWeight: 600 }}>
            + New Upload
          </Link>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign:'center', padding:'6rem 0', color:'var(--text-3)' }}>
          <div className="spinner" style={{ width:48, height:48, borderRadius:'50%', border:'4px solid rgba(239,68,68,0.1)', borderTopColor:'var(--danger)', margin:'0 auto 20px' }} />
          <p style={{ fontWeight: 600, letterSpacing: '0.02em' }}>Running AI detection layer…</p>
        </div>
      ) : !data ? (
        <div className="glass fade-up" style={{ textAlign:'center', padding:'6rem', color:'var(--text-3)' }}>
          <p style={{ fontSize:'3rem', marginBottom:16 }}>❌</p>
          <p style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-1)' }}>No results found for this upload.</p>
          <Link to="/upload" className="btn-primary" style={{ textDecoration:'none', display:'inline-block', marginTop:24 }}>
            Try another upload
          </Link>
        </div>
      ) : (
        <>
          {/* Anomaly callout */}
          {anomalyCount > 0 && (
            <div className="fade-up" style={{ animationDelay: '0.1s', marginBottom: '2rem', padding:'1.5rem 2rem', borderRadius: 16, background:'rgba(239,68,68,0.06)', border:'1px solid rgba(239,68,68,0.15)', display:'flex', alignItems:'center', gap:16, boxShadow: 'var(--shadow-sm)', backdropFilter: 'var(--glass-blur)' }}>
              <span style={{ fontSize:'2rem' }}>⚠️</span>
              <div>
                <p style={{ margin:0, fontWeight:800, fontSize: '1.2rem', color:'var(--danger)', letterSpacing: '-0.02em' }}>
                  {anomalyCount} suspicious transaction{anomalyCount > 1 ? 's' : ''} detected
                </p>
                <p style={{ margin:'4px 0 0', fontSize:'0.95rem', color:'var(--danger)', opacity: 0.8, fontWeight: 500 }}>
                  Highlighted in red below. Review carefully and contact your bank if necessary.
                </p>
              </div>
            </div>
          )}

          {/* Summary row */}
          <div className="fade-up" style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:24, marginBottom:24, animationDelay: '0.2s' }}>
            <StatsCard label="Total Records" value={data.total}         icon="💳" accent="rgba(99,102,241,0.12)" />
            <StatsCard label="Normal"             value={normalCount}        icon="✅" accent="rgba(16,185,129,0.12)" />
            <StatsCard label="Anomalies"          value={anomalyCount}       icon="⚠️" accent="rgba(239,68,68,0.12)" />
            <StatsCard
              label="Anomaly Rate"
              value={`${data.anomaly_pct}%`}
              icon="📊"
              accent="rgba(245,158,11,0.12)"
              sub={anomalyCount === 0 ? 'All clear!' : 'Requires review'}
            />
          </div>

          {/* Chart + Risk */}
          <div className="fade-up viz-row" style={{ display:'grid', gap:24, marginBottom:32, animationDelay: '0.3s' }}>
            <AnomalyChart normalCount={normalCount} anomalyCount={anomalyCount} />
            <RiskCard anomalyPct={data.anomaly_pct} anomalyCount={anomalyCount} total={data.total} />
          </div>

          {/* Transaction table */}
          <div className="fade-up" style={{ animationDelay: '0.4s' }}>
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Transaction Ledger</h2>
            </div>
            <TransactionTable transactions={transactions} uploadId={uploadId} />
          </div>
        </>
      )}
      <style>{`
        .page-container { padding-left: 1.5rem; padding-right: 1.5rem; }
        .hero-block { padding: 3rem; }
        .viz-row { grid-template-columns: 1fr 1fr; }
        @media (max-width: 768px) {
          .page-container { padding-left: 1rem; padding-right: 1rem; }
          .hero-block { padding: 1.5rem; }
          .viz-row { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
