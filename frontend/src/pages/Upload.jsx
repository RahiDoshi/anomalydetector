import { useState, useRef }    from 'react'
import { useNavigate }          from 'react-router-dom'
import { uploadPDF, runPrediction } from '../lib/api'
import { useAuth }              from '../App'
import UploadDropzone           from '../components/UploadDropzone'
import PasswordModal            from '../components/PasswordModal'
import toast                    from 'react-hot-toast'

const MAX_WIDTH = { maxWidth:1200, margin:'0 auto', paddingTop:'2rem' }

const STEPS = ['Upload', 'Parse', 'Analyse', 'Done']

export default function Upload() {
  const { user }  = useAuth()
  const navigate  = useNavigate()

  const [file,        setFile]        = useState(null)
  const [loading,     setLoading]     = useState(false)
  const [step,        setStep]        = useState(0)   // 0-3
  const [showPwModal, setShowPwModal] = useState(false)

  const userId = user?.id || 'demo-user'

  const doUpload = async (selectedFile, password = null) => {
    setLoading(true)
    setStep(1)

    try {
      toast.loading('Uploading and parsing PDF…', { id: 'upload' })
      const uploadRes = await uploadPDF(selectedFile, { password, userId })

      if (uploadRes.needs_password) {
        toast.dismiss('upload')
        setLoading(false)
        setStep(0)
        setShowPwModal(true)
        return
      }

      toast.success(`Parsed ${uploadRes.transaction_count} transactions`, { id: 'upload' })
      setStep(2)

      toast.loading('Running Isolation Forest…', { id: 'predict' })
      await runPrediction(uploadRes.upload_id)
      toast.success('Anomaly detection complete!', { id: 'predict' })
      setStep(3)

      setTimeout(() => navigate(`/results/${uploadRes.upload_id}`), 800)

    } catch (err) {
      console.error(err)
      const msg = err.response?.data?.detail || err.message || 'Upload failed'
      toast.error(msg, { id: 'upload' })
      setLoading(false)
      setStep(0)
    }
  }

  const handleFile = (f) => {
    setFile(f)
    doUpload(f)
  }

  const handlePasswordSubmit = async (password) => {
    setShowPwModal(false)
    await doUpload(file, password)
  }

  return (
    <div className="page-container" style={MAX_WIDTH}>
      {/* ── Dynamic Hero Block ───────────────────────── */}
      <div className="glass fade-up hero-block" style={{
        marginBottom: '2.5rem',
        background: 'linear-gradient(135deg, rgba(45,212,191,0.06) 0%, rgba(139,92,246,0.05) 100%)',
        position: 'relative',
        overflow: 'hidden',
        border: 'none',
        boxShadow: 'none'
      }}>
        <div style={{ position: 'absolute', top: -100, right: -100, width: 300, height: 300, background: 'var(--accent)', filter: 'blur(120px)', opacity: 0.15, borderRadius: '50%' }}></div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ margin:0, fontSize:'2.2rem', fontWeight:800, letterSpacing:'-0.03em', color: 'var(--text-1)' }}>
            Submit Statement
          </h1>
          <p style={{ margin:'8px 0 0', color:'var(--text-2)', fontSize:'1rem', fontWeight: 500 }}>
            Upload any bank's credit card PDF. The system will extract your transactions and search for anomalies automatically.
          </p>
        </div>
      </div>

      <div className="upload-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)', gap: '3rem', alignItems: 'start' }}>
        
        {/* Left Col: Upload Mechanics */}
        <div className="fade-up" style={{ animationDelay: '0.1s' }}>
          
          {/* Progress steps */}
          <div style={{ display:'flex', gap:0, marginBottom:'2.5rem', position: 'relative' }}>
            {STEPS.map((s, i) => (
              <div key={s} style={{ display:'flex', alignItems:'center', flex:1 }}>
                <div style={{ flex:1, position: 'relative', zIndex: 2 }}>
                  <div style={{
                    width:36, height:36, borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center',
                    background: i <= step ? 'var(--accent-gradient)' : 'var(--input-bg)',
                    color:      i <= step ? '#fff' : 'var(--text-3)',
                    border:     i <= step ? 'none' : '1px solid var(--border)',
                    fontWeight: 700, fontSize:'0.9rem',
                    transition: 'all 0.4s ease',
                    boxShadow:  i === step && loading ? '0 0 20px rgba(45,212,191,0.5)' : 'none',
                  }}>
                    {i < step ? '✓' : i + 1}
                  </div>
                  <p className="step-text" style={{ margin:'8px 0 0', fontSize:'0.8rem', color: i <= step ? 'var(--text-1)' : 'var(--text-3)', fontWeight: i === step ? 700 : 500 }}>
                    {s}
                  </p>
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ flex:2, height:3, background: i < step ? 'var(--accent-gradient)' : 'var(--border)', transition:'background 0.4s', margin:'0 8px -20px' }} />
                )}
              </div>
            ))}
          </div>

          <UploadDropzone onFile={handleFile} loading={loading} />
        </div>

        {/* Right Col: Value Props */}
        <div className="fade-up" style={{ display:'grid', gridTemplateColumns:'1fr', gap:16, animationDelay: '0.2s' }}>
          {[
            ['🏦', 'Bank Agnostic Format', 'Automatically detects and maps columns from HDFC, ICICI, SBI, Axis, and Citi PDF statements.'],
            ['🔒', 'Client-Side Unlock', 'AES-256 encrypted PDFs are supported. Your passwords never leave your session trace.'],
            ['🤖', 'Unsupervised Detection', 'Isolation Forest AI flags unusual spending patterns dynamically without prior training data.'],
            ['📊', 'Immediate Visualization', 'Receive an interactive anomaly breakdown table, risk scatterplot, and full risk rating instantaneously.'],
          ].map(([icon, title, desc]) => (
            <div key={title} className="glass glass-hover" style={{ padding:'1.5rem', display: 'flex', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--input-bg)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', flexShrink: 0 }}>
                {icon}
              </div>
              <div>
                <p style={{ margin:'0 0 6px', fontWeight:700, fontSize:'0.95rem', color: 'var(--text-1)' }}>{title}</p>
                <p style={{ margin:0, fontSize:'0.85rem', color:'var(--text-2)', lineHeight: 1.5 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>

      </div>

      {showPwModal && (
        <PasswordModal
          filename={file?.name}
          onSubmit={handlePasswordSubmit}
          onCancel={() => { setShowPwModal(false); setFile(null); setStep(0) }}
        />
      )}
      
      <style>{`
        .page-container { padding-left: 1.5rem; padding-right: 1.5rem; }
        .hero-block { padding: 3rem; }
        @media (max-width: 900px) {
          .upload-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 768px) {
          .page-container { padding-left: 1rem; padding-right: 1rem; }
          .hero-block { padding: 1.5rem; }
          .step-text { font-size: 0.65rem !important; }
        }
      `}</style>
    </div>
  )
}
