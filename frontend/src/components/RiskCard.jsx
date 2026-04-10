export default function RiskCard({ anomalyPct, anomalyCount, total }) {
  const pct = anomalyPct || 0
  const risk = pct > 20 ? 'HIGH' : pct > 8 ? 'MEDIUM' : 'LOW'
  const riskColor = risk === 'HIGH' ? 'var(--danger)' : risk === 'MEDIUM' ? 'var(--warning)' : 'var(--success)'
  const riskBg    = risk === 'HIGH' ? 'rgba(239,68,68,0.06)' : risk === 'MEDIUM' ? 'rgba(245,158,11,0.06)' : 'rgba(16,185,129,0.06)'

  return (
    <div className="glass fade-up glass-hover" style={{ padding:'1.5rem', background: riskBg, border: `1px solid ${riskColor}30` }}>
      <p style={{ margin:'0 0 12px', fontSize:'0.82rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', color:'var(--text-3)' }}>
        Overall Risk Level
      </p>

      <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:16 }}>
        <div style={{ fontSize:'2.5rem', filter: `drop-shadow(0 4px 12px ${riskColor}40)` }}>
          {risk === 'HIGH' ? '🔴' : risk === 'MEDIUM' ? '🟡' : '🟢'}
        </div>
        <div>
          <p style={{ margin:0, fontSize:'2.2rem', fontWeight:800, color: riskColor, letterSpacing: '-0.03em' }}>{risk}</p>
          <p style={{ margin:0, fontSize:'0.85rem', color:'var(--text-2)', fontWeight: 500 }}>
            {anomalyCount} anomal{anomalyCount === 1 ? 'y' : 'ies'} of {total} transactions
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ background:'var(--border)', borderRadius:999, height:8 }}>
        <div style={{
          height:8, borderRadius:999,
          width: `${Math.min(pct, 100)}%`,
          background: riskColor,
          transition: 'width 0.8s ease',
          boxShadow: `0 0 12px ${riskColor}80`,
        }} />
      </div>
      <p style={{ margin:'8px 0 0', fontSize:'0.85rem', color:'var(--text-3)', fontWeight: 600 }}>
        {pct.toFixed(1)}% anomaly rate
      </p>
    </div>
  )
}
