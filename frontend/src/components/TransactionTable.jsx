import { useState, useMemo } from 'react'
import { getReportUrl } from '../lib/api'

const RISK_ORDER = { high: 0, medium: 1, low: 2 }

function RiskBadge({ level }) {
  return <span className={`badge badge-${level}`}>{level}</span>
}

export default function TransactionTable({ transactions, uploadId }) {
  const [search,      setSearch]      = useState('')
  const [filter,      setFilter]      = useState('all')   // all | anomaly | normal
  const [sortField,   setSortField]   = useState('date')
  const [sortDir,     setSortDir]     = useState('asc')

  const filtered = useMemo(() => {
    let rows = transactions || []
    if (filter === 'anomaly') rows = rows.filter(r => r.is_anomaly)
    if (filter === 'normal')  rows = rows.filter(r => !r.is_anomaly)
    if (search) {
      const q = search.toLowerCase()
      rows = rows.filter(r =>
        r.description?.toLowerCase().includes(q) ||
        String(r.amount).includes(q) ||
        String(r.date).includes(q)
      )
    }
    rows = [...rows].sort((a, b) => {
      let av = a[sortField], bv = b[sortField]
      if (sortField === 'risk_level') { av = RISK_ORDER[av] ?? 3; bv = RISK_ORDER[bv] ?? 3 }
      if (sortDir === 'asc') return av > bv ? 1 : -1
      return av < bv ? 1 : -1
    })
    return rows
  }, [transactions, filter, search, sortField, sortDir])

  const handleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  const arrow = (field) => sortField === field ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''

  return (
    <div className="fade-up">
      {/* Controls */}
      <div className="table-controls" style={{ display:'flex', gap:12, flexWrap:'wrap', marginBottom:16, alignItems:'center', justifyContent: 'space-between' }}>
        <input
          className="input search-input"
          placeholder="Search items..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200, maxWidth: 280 }}
        />
        <div className="filter-buttons" style={{ display:'flex', gap:6, flexWrap: 'wrap' }}>
          {[['all','All'],['anomaly','Anomalies'],['normal','Normal']].map(([val,lbl]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              style={{
                padding:'8px 14px', borderRadius:8, fontSize:'0.85rem', fontWeight:600, cursor:'pointer',
                background: filter === val ? 'var(--accent-gradient)' : 'transparent',
                border:     filter === val ? 'none' : '1px solid var(--border)',
                color:      filter === val ? '#fff' : 'var(--text-2)',
                boxShadow:  filter === val ? '0 4px 12px rgba(45,212,191,0.2)' : 'none',
                flexGrow: 1,
                textAlign: 'center'
              }}
            >{lbl}</button>
          ))}
        </div>
        {uploadId && (
          <a
            href={getReportUrl(uploadId)}
            target="_blank"
            rel="noreferrer"
            className="btn-primary dl-btn"
            style={{ textDecoration:'none', padding:'7px 18px', fontSize:'0.85rem', whiteSpace: 'nowrap' }}
          >
            ⬇ Download
          </a>
        )}
      </div>

      <p style={{ fontSize:'0.78rem', color:'var(--text-3)', marginBottom:10 }}>
        Showing {filtered.length} of {transactions?.length || 0} transactions
      </p>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {[['date','Date'],['description','Description'],['amount','Amount'],['balance','Balance'],['risk_level','Risk'],['score','Score']].map(([f,l]) => (
                <th key={f} onClick={() => handleSort(f)} style={{ cursor:'pointer', userSelect:'none' }}>
                  {l}{arrow(f)}
                </th>
              ))}
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text-3)', padding:'2rem' }}>No transactions found</td></tr>
            )}
            {filtered.map((t, i) => (
              <tr key={t.id || i} className={t.is_anomaly ? 'anomaly-row' : ''}>
                <td style={{ whiteSpace:'nowrap', color:'var(--text-2)', fontSize:'0.82rem' }}>{t.date || '—'}</td>
                <td style={{ maxWidth:200, wordBreak: 'break-all', overflowWrap: 'anywhere' }}>
                  <span title={t.description}>{t.description?.length > 45 ? t.description.slice(0,45)+'…' : t.description || '—'}</span>
                </td>
                <td style={{ textAlign:'right', fontFamily:'monospace', fontWeight:600, color: t.amount < 0 ? '#ef4444' : '#10b981', whiteSpace:'nowrap' }}>
                  {typeof t.amount === 'number' ? t.amount.toLocaleString('en-IN', { minimumFractionDigits:2 }) : t.amount}
                </td>
                <td style={{ textAlign:'right', fontFamily:'monospace', fontSize:'0.82rem', color:'var(--text-2)', whiteSpace:'nowrap' }}>
                  {t.balance != null ? parseFloat(t.balance).toLocaleString('en-IN', { minimumFractionDigits:2 }) : '—'}
                </td>
                <td><RiskBadge level={t.risk_level || 'low'} /></td>
                <td style={{ fontFamily:'monospace', fontSize:'0.8rem', color:'var(--text-3)' }}>
                  {t.score != null ? t.score.toFixed(4) : '—'}
                </td>
                <td>
                  {t.is_anomaly
                    ? <span style={{ color:'#ef4444', fontWeight:600, fontSize:'0.8rem' }}>⚠ ANOMALY</span>
                    : <span style={{ color:'#10b981', fontSize:'0.8rem' }}>✓ Normal</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
