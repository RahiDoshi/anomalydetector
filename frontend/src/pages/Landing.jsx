import { Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

// ── Animated stat counter ─────────────────────────────────────────
function StatCounter({ end, suffix = '', duration = 1800 }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true
          const startTime = performance.now()
          const animate = (now) => {
            const elapsed = now - startTime
            const progress = Math.min(elapsed / duration, 1)
            // ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3)
            setCount(Math.round(eased * end))
            if (progress < 1) requestAnimationFrame(animate)
          }
          requestAnimationFrame(animate)
        }
      },
      { threshold: 0.5 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [end, duration])

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>
}

// ── Data ──────────────────────────────────────────────────────────
const features = [
  {
    icon: '🏦',
    title: 'Bank Agnostic',
    desc: 'Upload PDFs from HDFC, ICICI, SBI, Axis, Citi and more. Column mapping is fully automatic.',
    color: 'rgba(167,139,250,0.12)',
    border: 'rgba(167,139,250,0.20)',
  },
  {
    icon: '🔒',
    title: 'Privacy First',
    desc: 'Your PDFs are never stored. Everything is parsed in-memory and discarded after analysis.',
    color: 'rgba(45,212,191,0.10)',
    border: 'rgba(45,212,191,0.20)',
  },
  {
    icon: '🤖',
    title: 'Isolation Forest AI',
    desc: 'Unsupervised ML flags unusual spending patterns with zero prior labelled data required.',
    color: 'rgba(251,146,60,0.10)',
    border: 'rgba(251,146,60,0.20)',
  },
  {
    icon: '📊',
    title: 'Instant Visualization',
    desc: 'Interactive anomaly table, risk scores, and a full visual breakdown delivered in seconds.',
    color: 'rgba(34,211,238,0.10)',
    border: 'rgba(34,211,238,0.20)',
  },
  {
    icon: '⚡',
    title: 'Lightning Fast',
    desc: 'Results in under 10 seconds. No waiting, no queues, no subscriptions, ever.',
    color: 'rgba(250,204,21,0.10)',
    border: 'rgba(250,204,21,0.20)',
  },
  {
    icon: '🌐',
    title: 'Fully Open',
    desc: 'Built on FastAPI and React with Isolation Forest. Transparent algorithms, zero black boxes.',
    color: 'rgba(52,211,153,0.10)',
    border: 'rgba(52,211,153,0.20)',
  },
]

const stats = [
  { value: 98, suffix: '%', label: 'Detection Accuracy' },
  { value: 10, suffix: 's', label: 'Avg. Analysis Time' },
  { value: 12, suffix: '+', label: 'Supported Banks' },
  { value: 0, suffix: ' PDFs stored', label: 'Data Retained' },
]

const steps = [
  {
    num: '01',
    title: 'Upload Statement',
    desc: 'Drop your credit card PDF — we support all major Indian banks including HDFC, ICICI, SBI, and Axis.',
    icon: '📄',
  },
  {
    num: '02',
    title: 'AI Analyses',
    desc: 'Our Isolation Forest model parses every transaction, builds a behavioral baseline, and scores each entry.',
    icon: '🤖',
  },
  {
    num: '03',
    title: 'Review Report',
    desc: 'Get a full risk report with every suspicious transaction highlighted, ranked, and explained.',
    icon: '🛡️',
  },
]

// ── Component ─────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg-primary)',
      color: 'var(--text-1)',
      fontFamily: "'Outfit', system-ui, sans-serif",
      overflowX: 'hidden',
    }}>

      {/* ── Sticky Navbar ────────────────────────────────────────── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(8,11,20,0.75)',
        backdropFilter: 'blur(28px)',
        WebkitBackdropFilter: 'blur(28px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '0 2rem',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', height: 68, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'var(--accent-gradient)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1rem', boxShadow: '0 4px 14px rgba(45,212,191,0.3)',
            }}>🛡️</div>
            <span style={{ fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.03em', color: 'var(--text-1)' }}>
              AnomalyGuard
            </span>
          </Link>

          {/* Nav CTAs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Link to="/login" className="btn-ghost" style={{ textDecoration: 'none', padding: '8px 20px', fontSize: '0.9rem' }}>
              Log In
            </Link>
            <Link to="/signup" className="btn-primary" style={{ textDecoration: 'none', padding: '8px 22px', fontSize: '0.9rem' }}>
              Get Started →
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section style={{ position: 'relative', overflow: 'hidden', padding: '8rem 2rem 7rem', textAlign: 'center' }}>

        {/* Ambient glow blobs */}
        <div style={{
          position: 'absolute', top: -200, left: '10%',
          width: 700, height: 700,
          background: 'rgba(167,139,250,0.12)',
          borderRadius: '50%', filter: 'blur(140px)', pointerEvents: 'none',
          animation: 'blobDrift1 12s ease-in-out infinite alternate',
        }} />
        <div style={{
          position: 'absolute', top: -100, right: '5%',
          width: 500, height: 500,
          background: 'rgba(45,212,191,0.10)',
          borderRadius: '50%', filter: 'blur(110px)', pointerEvents: 'none',
          animation: 'blobDrift2 15s ease-in-out infinite alternate',
        }} />
        <div style={{
          position: 'absolute', bottom: -100, left: '50%',
          width: 400, height: 400,
          background: 'rgba(251,146,60,0.06)',
          borderRadius: '50%', filter: 'blur(100px)', pointerEvents: 'none',
          transform: 'translateX(-50%)',
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 820, margin: '0 auto' }}>
          {/* Eyebrow badge */}
          <div className="fade-up" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 18px', borderRadius: 999,
            background: 'rgba(167,139,250,0.08)',
            border: '1px solid rgba(167,139,250,0.3)',
            fontSize: '0.78rem', fontWeight: 700, color: '#a78bfa',
            marginBottom: '2.2rem', letterSpacing: '0.06em', textTransform: 'uppercase',
          }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%',
              background: '#a78bfa', display: 'inline-block',
              boxShadow: '0 0 10px #a78bfa',
              animation: 'pulse 2s ease-in-out infinite',
            }} />
            Powered by Isolation Forest · Unsupervised AI
          </div>

          {/* Main headline */}
          <h1 className="fade-up" style={{
            fontSize: 'clamp(3rem, 8vw, 5.5rem)',
            fontWeight: 900, lineHeight: 1.02,
            letterSpacing: '-0.045em',
            margin: '0 0 1.8rem',
            animationDelay: '0.08s',
          }}>
            Detect fraud before{' '}
            <br />
            <span style={{
              background: 'linear-gradient(135deg, #a78bfa 0%, #2dd4bf 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>
              it costs you.
            </span>
          </h1>

          {/* Sub-headline */}
          <p className="fade-up" style={{
            fontSize: 'clamp(1.05rem, 2.5vw, 1.25rem)',
            color: 'var(--text-2)', lineHeight: 1.75,
            maxWidth: 620, margin: '0 auto 3rem', fontWeight: 400,
            animationDelay: '0.16s',
          }}>
            Upload any credit card PDF statement. Our AI scans every transaction
            and flags anomalies in real-time — no manual review, no data storage,
            no complexity.
          </p>

          {/* CTA row */}
          <div className="fade-up" style={{
            display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap',
            animationDelay: '0.24s',
          }}>
            <Link to="/signup" className="btn-primary" style={{
              textDecoration: 'none',
              padding: '1.05rem 2.4rem',
              fontSize: '1.08rem',
              borderRadius: 16,
              letterSpacing: '-0.01em',
              boxShadow: '0 10px 36px rgba(45,212,191,0.35)',
            }}>
              Analyse My Statement →
            </Link>
            <Link to="/login" className="btn-ghost" style={{
              textDecoration: 'none',
              padding: '1.05rem 2.4rem',
              fontSize: '1.08rem',
              borderRadius: 16,
            }}>
              Sign In
            </Link>
          </div>

          {/* Trust strip */}
          <p className="fade-up" style={{
            marginTop: '2.8rem', fontSize: '0.82rem',
            color: 'var(--text-3)', fontWeight: 500, letterSpacing: '0.01em',
            animationDelay: '0.32s',
          }}>
            🔒 No PDF storage &nbsp;·&nbsp; ⚡ Results in &lt;10 seconds &nbsp;·&nbsp; 🆓 Always free
          </p>
        </div>

        {/* ── Floating card preview ──────────────────────────────── */}
        <div className="fade-up" style={{
          marginTop: '5rem', maxWidth: 760, marginLeft: 'auto', marginRight: 'auto',
          position: 'relative', zIndex: 1,
          animationDelay: '0.42s',
        }}>
          <div style={{
            background: 'rgba(15,20,31,0.7)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 24,
            backdropFilter: 'blur(24px)',
            padding: '1.5rem 2rem',
            boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)',
          }}>
            {/* Mock window chrome */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1.5rem' }}>
              {['#ef4444','#f59e0b','#10b981'].map(c => (
                <div key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c, opacity: 0.8 }} />
              ))}
              <div style={{
                flex: 1, height: 28, borderRadius: 8,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.05)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.7rem', color: 'var(--text-3)', fontFamily: 'monospace',
              }}>
                anomalyguard.app/results/abc123
              </div>
            </div>

            {/* Mock result rows */}
            {[
              { merchant: 'Swiggy Order #8821', amount: '₹ 648', risk: 'Normal', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
              { merchant: 'International Transfer — SG', amount: '₹ 84,200', risk: 'High Risk', color: '#ef4444', bg: 'rgba(239,68,68,0.10)' },
              { merchant: 'Amazon Prime', amount: '₹ 1,499', risk: 'Normal', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
              { merchant: '3AM ATM Withdrawal ×7', amount: '₹ 56,000', risk: 'High Risk', color: '#ef4444', bg: 'rgba(239,68,68,0.10)' },
              { merchant: 'Netflix India', amount: '₹ 649', risk: 'Normal', color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
            ].map((row, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0.9rem 1rem',
                borderRadius: 12, marginBottom: 8,
                background: row.bg,
                border: `1px solid ${row.color}22`,
                transition: 'transform 0.15s',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10,
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '1rem',
                  }}>
                    {row.risk === 'High Risk' ? '⚠️' : '✅'}
                  </div>
                  <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-1)' }}>
                    {row.merchant}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-1)' }}>
                    {row.amount}
                  </span>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 800,
                    padding: '3px 10px', borderRadius: 999,
                    background: `${row.color}18`, color: row.color,
                    border: `1px solid ${row.color}30`,
                    letterSpacing: '0.04em', textTransform: 'uppercase',
                  }}>
                    {row.risk}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS BAR ────────────────────────────────────────────── */}
      <section style={{
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        padding: '3.5rem 2rem',
        background: 'rgba(255,255,255,0.01)',
      }}>
        <div style={{
          maxWidth: 960, margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 24,
          textAlign: 'center',
        }} className="stats-grid">
          {stats.map((s) => (
            <div key={s.label}>
              <div style={{
                fontSize: 'clamp(2.2rem, 5vw, 3.2rem)',
                fontWeight: 900,
                background: 'var(--accent-gradient)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                letterSpacing: '-0.04em', lineHeight: 1.05,
              }}>
                <StatCounter end={s.value} suffix={s.suffix} />
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-3)', fontWeight: 600, marginTop: 6, letterSpacing: '0.02em' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURE CARDS ────────────────────────────────────────── */}
      <section style={{ padding: '6rem 2rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <p style={{
              fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: '#a78bfa', marginBottom: '1rem',
            }}>Why AnomalyGuard</p>
            <h2 style={{
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              fontWeight: 900, letterSpacing: '-0.04em', margin: '0 0 1rem',
              lineHeight: 1.1,
            }}>
              Everything you need to stay{' '}
              <span style={{
                background: 'var(--accent-gradient)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>protected</span>
            </h2>
            <p style={{ color: 'var(--text-2)', fontSize: '1.05rem', margin: 0, maxWidth: 520, marginLeft: 'auto', marginRight: 'auto' }}>
              Enterprise-grade anomaly detection. Zero setup. Zero cost. No configuration required.
            </p>
          </div>

          <div className="feature-grid">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="glass glass-hover"
                style={{
                  padding: '2.2rem',
                  borderRadius: 22,
                  animationDelay: `${i * 0.07}s`,
                  transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.25s ease, border-color 0.25s ease',
                  cursor: 'default',
                }}
              >
                <div style={{
                  width: 56, height: 56, borderRadius: 16,
                  background: f.color,
                  border: `1px solid ${f.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.7rem', marginBottom: '1.4rem',
                  boxShadow: `0 8px 24px ${f.color}`,
                }}>
                  {f.icon}
                </div>
                <h3 style={{ margin: '0 0 10px', fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-1)', letterSpacing: '-0.01em' }}>
                  {f.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-2)', lineHeight: 1.65 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ─────────────────────────────────────────── */}
      <section style={{
        padding: '6rem 2rem',
        background: 'rgba(255,255,255,0.015)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* BG glow */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          width: 600, height: 600,
          background: 'rgba(167,139,250,0.05)',
          borderRadius: '50%', filter: 'blur(100px)',
          transform: 'translate(-50%,-50%)', pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 1000, margin: '0 auto', position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '4.5rem' }}>
            <p style={{
              fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.1em',
              textTransform: 'uppercase', color: '#2dd4bf', marginBottom: '1rem',
            }}>The Process</p>
            <h2 style={{
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              fontWeight: 900, letterSpacing: '-0.04em', margin: 0, lineHeight: 1.1,
            }}>
              How it works
            </h2>
          </div>

          <div className="steps-row">
            {steps.map((s, i) => (
              <div key={s.num} style={{ flex: 1, textAlign: 'center', position: 'relative' }}>
                {/* Connector line */}
                {i < steps.length - 1 && (
                  <div className="step-connector" style={{
                    position: 'absolute', top: 40, left: 'calc(50% + 52px)',
                    right: 'calc(-50% + 52px)',
                    height: 2,
                    background: 'linear-gradient(90deg, rgba(167,139,250,0.4), rgba(45,212,191,0.4))',
                    zIndex: 0,
                  }} />
                )}
                {/* Icon circle */}
                <div style={{
                  width: 80, height: 80, borderRadius: '50%',
                  background: 'var(--accent-gradient)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '2rem', margin: '0 auto 1.5rem',
                  boxShadow: '0 12px 32px rgba(45,212,191,0.30)',
                  position: 'relative', zIndex: 1,
                }}>
                  {s.icon}
                </div>
                <div style={{
                  display: 'inline-block', fontSize: '0.7rem', fontWeight: 900,
                  letterSpacing: '0.1em', color: '#a78bfa', marginBottom: '0.6rem',
                  textTransform: 'uppercase',
                }}>
                  Step {s.num}
                </div>
                <h3 style={{ fontWeight: 800, fontSize: '1.15rem', margin: '0 0 10px', letterSpacing: '-0.02em' }}>
                  {s.title}
                </h3>
                <p style={{ color: 'var(--text-2)', fontSize: '0.9rem', lineHeight: 1.65, margin: 0, maxWidth: 240, marginLeft: 'auto', marginRight: 'auto' }}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIAL / TRUST STRIP ────────────────────────────── */}
      <section style={{ padding: '5rem 2rem' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
          <p style={{
            fontSize: '0.78rem', fontWeight: 800, letterSpacing: '0.1em',
            textTransform: 'uppercase', color: '#f59e0b', marginBottom: '1rem',
          }}>Trusted Technology</p>
          <h2 style={{
            fontSize: 'clamp(1.7rem, 4vw, 2.5rem)',
            fontWeight: 900, letterSpacing: '-0.04em',
            margin: '0 0 3.5rem', lineHeight: 1.15,
          }}>
            Built on battle-tested open-source
          </h2>

          <div className="tech-strip">
            {[
              { label: 'FastAPI', icon: '⚡', color: '#0ea5e9' },
              { label: 'React', icon: '⚛️', color: '#61dafb' },
              { label: 'scikit-learn', icon: '🔬', color: '#f59e0b' },
              { label: 'Supabase', icon: '🗄️', color: '#3ecf8e' },
              { label: 'Python', icon: '🐍', color: '#f0db4f' },
              { label: 'PDF Parsing', icon: '📄', color: '#a78bfa' },
            ].map((t) => (
              <div key={t.label} className="tech-chip" style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '14px 22px', borderRadius: 14,
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                backdropFilter: 'var(--glass-blur)',
                transition: 'transform 0.2s, border-color 0.2s, box-shadow 0.2s',
                cursor: 'default',
              }}>
                <span style={{ fontSize: '1.3rem' }}>{t.icon}</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: t.color }}>{t.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA BANNER ─────────────────────────────────────── */}
      <section style={{
        padding: '7rem 2rem',
        textAlign: 'center',
        position: 'relative', overflow: 'hidden',
        borderTop: '1px solid var(--border)',
      }}>
        {/* Radial glow */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center top, rgba(167,139,250,0.12) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: -100, left: '50%',
          width: 500, height: 500,
          background: 'rgba(45,212,191,0.07)',
          borderRadius: '50%', filter: 'blur(100px)',
          transform: 'translateX(-50%)', pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 680, margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 18px', borderRadius: 999,
            background: 'rgba(45,212,191,0.08)',
            border: '1px solid rgba(45,212,191,0.25)',
            fontSize: '0.78rem', fontWeight: 700, color: '#2dd4bf',
            marginBottom: '2rem', letterSpacing: '0.06em', textTransform: 'uppercase',
          }}>
            ✨ Free Forever
          </div>

          <h2 style={{
            fontSize: 'clamp(2.5rem, 7vw, 4rem)',
            fontWeight: 900, letterSpacing: '-0.04em',
            lineHeight: 1.05, margin: '0 0 1.5rem',
          }}>
            Ready to secure{' '}
            <span style={{
              background: 'linear-gradient(135deg, #a78bfa 0%, #2dd4bf 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            }}>
              your finances?
            </span>
          </h2>

          <p style={{
            color: 'var(--text-2)', fontSize: '1.1rem',
            marginBottom: '3rem', lineHeight: 1.65,
          }}>
            Join AnomalyGuard today and get instant clarity over every transaction
            in your bank statement. No credit card required.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" className="btn-primary" style={{
              textDecoration: 'none',
              padding: '1.1rem 2.8rem',
              fontSize: '1.1rem',
              borderRadius: 16,
              boxShadow: '0 12px 40px rgba(45,212,191,0.40)',
              letterSpacing: '-0.01em',
            }}>
              Create Free Account →
            </Link>
            <Link to="/login" className="btn-ghost" style={{
              textDecoration: 'none',
              padding: '1.1rem 2.4rem',
              fontSize: '1.1rem',
              borderRadius: 16,
            }}>
              I already have an account
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────────── */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '2.5rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 16,
        maxWidth: 1200, margin: '0 auto',
      }} className="footer-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: 'var(--accent-gradient)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.85rem',
          }}>🛡️</div>
          <span style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-1)', letterSpacing: '-0.02em' }}>
            AnomalyGuard
          </span>
        </div>
        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-3)' }}>
          © 2025 AnomalyGuard · Built with FastAPI, React & Isolation Forest
        </p>
        <div style={{ display: 'flex', gap: 20 }}>
          <Link to="/login" style={{ fontSize: '0.82rem', color: 'var(--text-3)', textDecoration: 'none', fontWeight: 500 }}>Log In</Link>
          <Link to="/signup" style={{ fontSize: '0.82rem', color: 'var(--text-3)', textDecoration: 'none', fontWeight: 500 }}>Sign Up</Link>
        </div>
      </footer>

      {/* ── Scoped styles ─────────────────────────────────────────── */}
      <style>{`
        @keyframes blobDrift1 {
          from { transform: translate(0, 0) scale(1); }
          to   { transform: translate(60px, 40px) scale(1.12); }
        }
        @keyframes blobDrift2 {
          from { transform: translate(0, 0) scale(1); }
          to   { transform: translate(-40px, 60px) scale(1.08); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 10px #a78bfa; }
          50%       { opacity: 0.5; box-shadow: 0 0 4px #a78bfa; }
        }

        .feature-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        .steps-row {
          display: flex;
          gap: 40px;
          justify-content: center;
          align-items: flex-start;
        }
        .tech-strip {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          justify-content: center;
        }
        .tech-chip:hover {
          transform: translateY(-3px);
          border-color: rgba(167,139,250,0.3);
          box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        }
        .stats-grid { text-align: center; }

        @media (max-width: 900px) {
          .feature-grid { grid-template-columns: repeat(2, 1fr); }
          .stats-grid   { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 640px) {
          .feature-grid { grid-template-columns: 1fr; }
          .steps-row    { flex-direction: column; align-items: center; gap: 48px; }
          .step-connector { display: none !important; }
          .stats-grid   { grid-template-columns: repeat(2, 1fr) !important; }
          .footer-inner { justify-content: center; text-align: center; }
        }
      `}</style>
    </div>
  )
}
