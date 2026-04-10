import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['var(--success)', 'var(--danger)']

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)', borderRadius:12, padding:'12px 18px', fontSize:'0.85rem', color:'var(--text-1)', boxShadow: 'var(--shadow-lg)' }}>
      <b style={{ fontWeight: 800 }}>{payload[0].name}</b>: {payload[0].value} transactions
    </div>
  )
}

export default function AnomalyChart({ normalCount, anomalyCount }) {
  const data = [
    { name: 'Normal',  value: normalCount  || 0 },
    { name: 'Anomaly', value: anomalyCount || 0 },
  ]

  const total = normalCount + anomalyCount

  return (
    <div className="glass fade-up glass-hover" style={{ padding:'1.5rem', display:'flex', flexDirection:'column', minHeight: 250 }}>
      <p style={{ margin:'0 0 16px', fontWeight:700, fontSize:'0.82rem', textTransform:'uppercase', letterSpacing:'0.06em', color:'var(--text-3)' }}>
        Transaction Distribution
      </p>
      {total === 0 ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p style={{ margin:0, color:'var(--text-3)', fontWeight: 600 }}>No data yet</p>
        </div>
      ) : (
        <div style={{ flex: 1, width: '100%', minHeight: 200 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={85}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {data.map((_, i) => <Cell key={i} fill={COLORS[i]} style={{ filter: `drop-shadow(0 0 8px ${i === 0 ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'})` }} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                iconType="circle"
                iconSize={8}
                formatter={(val) => <span style={{ fontSize:'0.85rem', color:'var(--text-2)', fontWeight: 600 }}>{val}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
