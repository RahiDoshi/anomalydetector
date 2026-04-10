import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'

export default function UploadDropzone({ onFile, loading }) {
  const onDrop = useCallback((accepted) => {
    if (accepted.length > 0) onFile(accepted[0])
  }, [onFile])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
    disabled: loading,
  })

  const borderColor = isDragReject  ? 'var(--danger)'
    : isDragActive ? 'var(--accent)'
    : 'var(--border)'

  const bgColor = isDragReject  ? 'rgba(239,68,68,0.05)'
    : isDragActive ? 'rgba(99,102,241,0.08)'
    : 'var(--bg-card)'

  return (
    <div
      {...getRootProps()}
      style={{
        border: `2px dashed ${borderColor}`,
        borderRadius: 20,
        background: bgColor,
        padding: '3.5rem 2rem',
        textAlign: 'center',
        cursor: loading ? 'not-allowed' : 'pointer',
        transition: 'all 0.25s',
        outline: 'none',
        backdropFilter: 'var(--glass-blur)',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <input {...getInputProps()} />

      {loading ? (
        <div>
          <div className="spinner" style={{ width:48, height:48, borderRadius:'50%', border:'4px solid rgba(99,102,241,0.1)', borderTopColor:'var(--accent)', margin:'0 auto 16px' }} />
          <p style={{ color:'var(--text-2)', margin:0, fontWeight: 500 }}>Processing your statement…</p>
        </div>
      ) : (
        <div>
          <div style={{ fontSize:'3rem', marginBottom:16 }}>
            {isDragReject ? '❌' : isDragActive ? '📂' : '📄'}
          </div>
          <p style={{ fontWeight:600, fontSize:'1rem', color:'var(--text-1)', margin:'0 0 8px' }}>
            {isDragActive ? 'Drop your PDF here!' : 'Drag & drop your statement PDF'}
          </p>
          <p style={{ color:'var(--text-3)', fontSize:'0.85rem', margin:'0 0 20px' }}>
            {isDragReject ? 'Only PDF files are accepted' : 'or click to browse — any bank, any format'}
          </p>
          {!isDragActive && (
            <span className="btn-primary" style={{ display:'inline-block', pointerEvents:'none' }}>
              Browse PDF
            </span>
          )}
        </div>
      )}
    </div>
  )
}
