export default function StatsCard({ label, value, sub, icon }) {
  return (
    <div className="glass glass-hover fade-up" style={{ padding: '1.5rem', position: 'relative', overflow: 'hidden' }}>
      {/* Glow blob */}
      <div style={{
        position:'absolute', top:-30, right:-30,
        width:100, height:100, borderRadius:'50%',
        background: 'var(--accent-gradient)',
        filter:'blur(40px)', pointerEvents:'none',
        opacity: 0.15
      }} />

      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', position:'relative' }}>
        <div>
          <p style={{ margin:0, fontSize:'0.82rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em', color:'var(--text-3)' }}>
            {label}
          </p>
          <p style={{ margin:'8px 0 4px', fontSize:'2.2rem', fontWeight:800, color:'var(--text-1)', letterSpacing:'-0.03em' }}>
            {value ?? '—'}
          </p>
          {sub && <p style={{ margin:0, fontSize:'0.85rem', color:'var(--text-2)', fontWeight: 500 }}>{sub}</p>}
        </div>
        {icon && (
          <div style={{ fontSize:'1.8rem', opacity:0.8, filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.1))' }}>{icon}</div>
        )}
      </div>
    </div>
  )
}
