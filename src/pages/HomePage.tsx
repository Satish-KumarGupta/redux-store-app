import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '@/store'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductSlider } from '@/components/product/ProductSlider'
import { Button } from '@/components/ui/Button'

/* ─── tiny hook: fires when element enters viewport ─── */
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true) },
      { threshold }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return { ref, visible }
}

/* ─── animated counter e.g. 0 → 200 ─── */
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const { ref, visible } = useInView(0.5)
  useEffect(() => {
    if (!visible) return
    let start = 0
    const step = Math.ceil(target / 60)
    const t = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(t) }
      else setCount(start)
    }, 16)
    return () => clearInterval(t)
  }, [visible, target])
  return <span ref={ref}>{count}{suffix}</span>
}

export const HomePage: React.FC = () => {
  const products       = useAppSelector(s => s.products.items)
  const featured       = products.filter(p => p.featured)
  const { isAuthenticated } = useAppSelector(s => s.auth)
  const isDark         = useAppSelector(s => s.ui.theme) === 'dark'

  /* scroll-triggered section refs */
  const stats   = useInView()
  const grid    = useInView()
  const cta     = useInView()

  /* mouse parallax for hero blobs */
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  useEffect(() => {
    const h = (e: MouseEvent) => setMouse({ x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 })
    window.addEventListener('mousemove', h)
    return () => window.removeEventListener('mousemove', h)
  }, [])

  /* theme tokens (unchanged from your original) */
  const heroBg    = isDark ? 'bg-dark-950'  : 'bg-slate-50'
  const dotColor  = isDark ? '#1e293b'       : '#e2e8f0'
  const statsBg   = isDark ? 'border-dark-800 bg-dark-900/50' : 'border-slate-200 bg-white'
  const statsNum  = isDark ? 'text-dark-50'  : 'text-slate-900'
  const statsSub  = isDark ? 'text-dark-400' : 'text-slate-500'
  const heroTitle = isDark ? 'text-dark-50'  : 'text-slate-900'
  const heroSub   = isDark ? 'text-dark-400' : 'text-slate-500'
  const secLabel  = 'text-brand-500'
  const secTitle  = isDark ? 'text-dark-50'  : 'text-slate-900'
  const viewAll   = isDark ? 'text-dark-400 hover:text-brand-400' : 'text-slate-400 hover:text-brand-600'
  const ctaBorder = isDark ? 'from-brand-900/40 to-dark-900 border-brand-800/40' : 'from-brand-50 to-white border-brand-200'
  const ctaTitle  = isDark ? 'text-dark-50'  : 'text-slate-900'
  const ctaSub    = isDark ? 'text-dark-400' : 'text-slate-500'

  return (
    <>
      {/* ── global keyframes injected once ── */}
      <style>{`
        @keyframes fade-up   { from { opacity:0; transform:translateY(28px) } to { opacity:1; transform:translateY(0) } }
        @keyframes fade-in   { from { opacity:0 } to { opacity:1 } }
        @keyframes blob-drift{ 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(18px,-14px) scale(1.06)} }
        @keyframes shimmer   { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes ticker    { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        @keyframes scale-in  { from{opacity:0;transform:scale(0.93)} to{opacity:1;transform:scale(1)} }
        @keyframes line-grow { from{width:0} to{width:100%} }

        .anim-fade-up   { animation: fade-up  0.7s cubic-bezier(.22,1,.36,1) both }
        .anim-fade-in   { animation: fade-in  0.6s ease both }
        .anim-scale-in  { animation: scale-in 0.6s cubic-bezier(.34,1.56,.64,1) both }

        /* stagger children */
        .stagger-children > * { opacity:0; animation: fade-up 0.6s cubic-bezier(.22,1,.36,1) both }
        .stagger-children > *:nth-child(1){ animation-delay:.05s }
        .stagger-children > *:nth-child(2){ animation-delay:.15s }
        .stagger-children > *:nth-child(3){ animation-delay:.25s }
        .stagger-children > *:nth-child(4){ animation-delay:.35s }

        /* shimmer gradient text */
        .shimmer-text {
          background: linear-gradient(90deg, var(--tw-gradient-from), var(--tw-gradient-to), var(--tw-gradient-from));
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 3.5s linear infinite;
        }

        /* pulse dot */
        @keyframes ping-slow { 0%{transform:scale(1);opacity:1} 100%{transform:scale(2.2);opacity:0} }
        .ping-slow { animation: ping-slow 2s ease-out infinite }

        /* card reveal on scroll */
        .card-reveal {
          opacity: 0;
          transform: translateY(32px);
          transition: opacity 0.6s ease, transform 0.6s cubic-bezier(.22,1,.36,1);
        }
        .card-reveal.visible {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>

      <div className="min-h-screen transition-colors duration-300">

        {/* ════════════════════════════════════
            HERO
        ════════════════════════════════════ */}
        <section className={`relative overflow-hidden ${heroBg}`}>

          {/* ── animated bg blobs (parallax on mouse) ── */}
          <div className="absolute inset-0 pointer-events-none">
            <div
              className="absolute top-0 left-1/4 w-96 h-96 bg-brand-900/20 rounded-full blur-3xl"
              style={{
                animation: 'blob-drift 9s ease-in-out infinite',
                transform: `translate(${mouse.x * 30}px, ${mouse.y * 20}px)`,
                transition: 'transform 0.12s linear',
              }}
            />
            <div
              className="absolute bottom-0 right-1/4 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl"
              style={{
                animation: 'blob-drift 12s ease-in-out infinite reverse',
                transform: `translate(${mouse.x * -20}px, ${mouse.y * -15}px)`,
                transition: 'transform 0.12s linear',
              }}
            />
            {/* extra accent blob */}
            <div
              className="absolute top-1/2 left-1/2 w-48 h-48 bg-brand-500/5 rounded-full blur-2xl"
              style={{ animation: 'blob-drift 15s ease-in-out infinite 3s' }}
            />
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 1px 1px, ${dotColor} 1px, transparent 0)`,
              backgroundSize: '32px 32px',
            }} />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">

            {/* ── headline block ── */}
            <div className="max-w-xl mb-12">

              {/* badge */}
              <div
                className="inline-flex items-center gap-2 bg-brand-950/60 border border-brand-800/50
                  text-brand-400 text-xs font-mono px-3 py-1.5 rounded-full mb-6 tracking-widest uppercase
                  anim-fade-in"
                style={{ animationDelay: '0.1s' }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="ping-slow absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-60" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-400" />
                </span>
                New arrivals available
              </div>

              {/* h1 — each line staggers in */}
              <h1 className={`font-display font-black text-5xl md:text-6xl leading-[0.95] tracking-tight mb-5 ${heroTitle}`}>
                <span className="block anim-fade-up" style={{ animationDelay: '0.2s' }}>Premium</span>
                <span
                  className="block shimmer-text from-brand-400 to-brand-600 anim-fade-up"
                  style={{ animationDelay: '0.35s' }}
                >
                  Tech Gear
                </span>
                <span className="block anim-fade-up" style={{ animationDelay: '0.5s' }}>for Creators.</span>
              </h1>

              <p
                className={`font-body text-lg leading-relaxed mb-8 max-w-md anim-fade-up ${heroSub}`}
                style={{ animationDelay: '0.65s' }}
              >
                Curated hardware and accessories for developers, designers and
                anyone who demands the best from their setup.
              </p>

              <div
                className="flex flex-wrap gap-4 anim-fade-up"
                style={{ animationDelay: '0.8s' }}
              >
                <Link to="/products">
                  <Button size="lg">Browse Products</Button>
                </Link>
                {!isAuthenticated && (
                  <Link to="/auth/login">
                    <Button size="lg" variant="secondary">Sign In</Button>
                  </Link>
                )}
              </div>
            </div>

            {/* slider unchanged */}
            <div className="anim-fade-up" style={{ animationDelay: '0.9s' }}>
              <ProductSlider />
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════
            STATS  (scroll-triggered + counter)
        ════════════════════════════════════ */}
        <section
          ref={stats.ref}
          className={`border-y transition-all duration-700 ${statsBg} ${
            stats.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-3 gap-8">
              {[
                { label: 'Products',        value: 200, suffix: '+' },
                { label: 'Happy Customers', value: 12,  suffix: 'K+' },
                { label: 'Avg. Rating',     value: 4.8, suffix: '★' },
              ].map((stat, i) => (
                <div
                  key={stat.label}
                  className="text-center transition-all duration-500"
                  style={{
                    transitionDelay: stats.visible ? `${i * 120}ms` : '0ms',
                    opacity:    stats.visible ? 1 : 0,
                    transform:  stats.visible ? 'translateY(0)' : 'translateY(16px)',
                  }}
                >
                  <p className={`font-display font-black text-3xl ${statsNum}`}>
                    <Counter target={stat.value} suffix={stat.suffix} />
                  </p>
                  <p className={`font-body text-sm mt-1 ${statsSub}`}>{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════
            FEATURED GRID (scroll-triggered stagger)
        ════════════════════════════════════ */}
        <section
          ref={grid.ref}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20"
        >
          {/* section header */}
          <div
            className={`flex items-end justify-between mb-10 transition-all duration-700 ${
              grid.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            <div>
              <p className={`font-mono text-xs uppercase tracking-widest mb-2 ${secLabel}`}>Handpicked</p>
              <h2 className={`font-display font-black text-3xl md:text-4xl ${secTitle}`}>
                Featured Products
              </h2>
              {/* animated underline */}
              <div className="h-0.5 mt-2 bg-gradient-to-r from-brand-500 to-transparent rounded-full"
                style={{
                  width: grid.visible ? '100%' : '0%',
                  transition: 'width 0.8s cubic-bezier(.22,1,.36,1) 0.3s',
                }}
              />
            </div>
            <Link
              to="/products"
              className={`text-sm font-body underline underline-offset-4 transition-colors ${viewAll}`}
            >
              View all →
            </Link>
          </div>

          {/* cards — stagger via inline delay */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featured.map((p, i) => (
              <div
                key={p.id}
                className="card-reveal"
                ref={el => {
                  if (el && grid.visible) {
                    setTimeout(() => el.classList.add('visible'), i * 100)
                  }
                }}
              >
                <ProductCard product={p} />
              </div>
            ))}
          </div>
        </section>

        {/* ════════════════════════════════════
            CTA BANNER (scroll scale-in)
        ════════════════════════════════════ */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div
            ref={cta.ref}
            className={`relative overflow-hidden bg-gradient-to-br border rounded-3xl p-10 md:p-16
              text-center transition-all duration-700 ${ctaBorder} ${
              cta.visible
                ? 'opacity-100 scale-100 translate-y-0'
                : 'opacity-0 scale-95 translate-y-8'
            }`}
          >
            {/* top shimmer line */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px bg-gradient-to-r from-transparent via-brand-500 to-transparent"
              style={{
                width: cta.visible ? '256px' : '0px',
                transition: 'width 0.8s ease 0.3s',
              }}
            />

            {/* animated bg glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{ animation: 'blob-drift 10s ease-in-out infinite' }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl" />
            </div>

            <h2
              className={`font-display font-black text-3xl md:text-5xl mb-4 relative ${ctaTitle}`}
              style={{
                opacity:   cta.visible ? 1 : 0,
                transform: cta.visible ? 'translateY(0)' : 'translateY(20px)',
                transition: 'all 0.6s ease 0.2s',
              }}
            >
              Build your dream setup.
            </h2>

            <p
              className={`font-body text-base mb-8 max-w-md mx-auto relative ${ctaSub}`}
              style={{
                opacity:   cta.visible ? 1 : 0,
                transform: cta.visible ? 'translateY(0)' : 'translateY(16px)',
                transition: 'all 0.6s ease 0.35s',
              }}
            >
              Free shipping on orders over ₹5,000. No-hassle 30-day returns.
            </p>

            <div
              className="relative"
              style={{
                opacity:   cta.visible ? 1 : 0,
                transform: cta.visible ? 'translateY(0) scale(1)' : 'translateY(12px) scale(0.95)',
                transition: 'all 0.6s cubic-bezier(.34,1.56,.64,1) 0.5s',
              }}
            >
              <Link to="/products">
                <Button size="lg">Shop Now</Button>
              </Link>
            </div>
          </div>
        </section>

      </div>
    </>
  )
}