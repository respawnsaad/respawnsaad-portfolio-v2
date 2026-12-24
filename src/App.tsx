import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  ArrowUpRight, Asterisk, Briefcase, ChevronDown, Code2, Download, Mail,
  MapPin, Menu, MessageSquare, MousePointer2, Palette, SearchCheck,
  ShieldCheck, Smartphone, Cpu, Sparkles, X,
} from 'lucide-react'
import { BASE, EMAIL, FAQS, PLANS, PROJECTS, SERVICES, SKILLS } from './data'

const YEAR = 2026
const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Simulated collaborators are illustrative only — clearly labelled in the UI,
   never presented as real visitors. Person names, waypoint drift with pauses,
   notes that fade in/out, one typing indicator. Animation writes transforms
   directly to DOM refs (no React re-render per frame), pauses off-screen. */
type CursorDef = {
  name: string; color: string; note?: string; typing?: boolean
  path: [number, number][] // % waypoints inside hero stage
}
const CURSORS: CursorDef[] = [
  { name: 'Maya', color: '#c8ff3d', note: 'love this', path: [[14, 30], [22, 24], [18, 38], [12, 34]] },
  { name: 'Theo', color: '#a78bfa', note: 'ship it?', path: [[78, 22], [70, 30], [82, 34], [74, 20]] },
  { name: 'Priya', color: '#38bdf8', typing: true, path: [[72, 62], [80, 56], [76, 68], [68, 60]] },
  { name: 'Sam', color: '#f472b6', note: 'fix kerning', path: [[24, 68], [16, 60], [28, 58], [20, 72]] },
]

function CursorLayer() {
  const stageRef = useRef<HTMLDivElement>(null)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  useEffect(() => {
    if (reducedMotion()) return
    const stage = stageRef.current
    if (!stage) return
    let raf = 0; let visible = true
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0.05 })
    io.observe(stage)
    let W = stage.clientWidth, H = stage.clientHeight
    const ro = new ResizeObserver(() => { W = stage.clientWidth; H = stage.clientHeight })
    ro.observe(stage)
    const start = performance.now()
    const pos = CURSORS.map(c=>[c.path[0][0]/100*W,c.path[0][1]/100*H])
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick)
      if (!visible || document.hidden) return // full rAF rate (60fps+)
      const s = Math.max(0, (t - start) / 1000)
      CURSORS.forEach((c, i) => {
        const el = refs.current[i]; if (!el) return
        const seg = 7 // seconds per waypoint leg, eased with dwell
        const total = seg * c.path.length
        const lt = (s + i * 3.7) % total
        const idx = Math.floor(lt / seg)
        const frac = (lt % seg) / seg
        const u = Math.min(1, frac / 0.7); const eased = u * u * u * (u * (u * 6 - 15) + 10) // smootherstep, then dwell
        const [x1, y1] = c.path[idx]
        const [x2, y2] = c.path[(idx + 1) % c.path.length]
        const x = ((x1 + (x2 - x1) * eased) / 100) * W
        const y = ((y1 + (y2 - y1) * eased) / 100) * H + Math.sin(s * 1.4 + i * 1.7) * 3 // gentle float
        pos[i][0]+=(x-pos[i][0])*0.08; pos[i][1]+=(y-pos[i][1])*0.08; el.style.transform = `translate3d(${pos[i][0]}px,${pos[i][1]}px,0)`
      })
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect() }
  }, [])
  return (
    <div ref={stageRef} aria-hidden className="pointer-events-none absolute inset-0 z-40">
      {CURSORS.map((c, i) => (
        <div key={c.name} ref={(el) => { refs.current[i] = el }}
          className={`absolute left-0 top-0 will-change-transform ${i > 1 ? 'hidden sm:block' : ''}`}
          style={{ transform: `translate3d(${c.path[0][0]}vw,${c.path[0][1]}vh,0)` }}>
          <MousePointer2 size={18} style={{ color: c.color, fill: c.color }} />
          <span className="ml-4 whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold text-black" style={{ background: c.color }}>
            {c.name}
          </span>
          {c.note && (
            <span className="cursor-note ml-4 mt-1 block w-max rounded-xl rounded-tl-sm bg-paper px-2.5 py-1 text-xs font-medium text-black shadow-lg"
              style={{ animationDelay: `${i * 2.3}s` }}>{c.note}</span>
          )}
          {c.typing && (
            <span className="ml-4 mt-1 flex w-max items-center gap-1 rounded-xl rounded-tl-sm bg-paper px-2.5 py-1.5 shadow-lg">
              {[0, 1, 2].map((d) => (
                <span key={d} className="typing-dot h-1.5 w-1.5 rounded-full bg-black" style={{ animationDelay: `${d * 0.18}s` }} />
              ))}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

/* Reveal: visible by default (no-JS safe). JS arms the hidden state only
   when IntersectionObserver exists, then reveals on scroll. */
function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion() || !('IntersectionObserver' in window)) return
    el.classList.add('reveal-init')
    el.style.transitionDelay = `${delay}s`
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect() }
    }, { rootMargin: '-60px' })
    io.observe(el)
    return () => io.disconnect()
  }, [delay])
  return <div ref={ref} className={className}>{children}</div>
}

function Heading({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <Reveal className="mb-12 max-w-3xl">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">{eyebrow}</p>
      <h2 className="mt-3 font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">{title}</h2>
      {sub && <p className="mt-4 text-lg leading-relaxed text-muted">{sub}</p>}
    </Reveal>
  )
}

const NAV = [
  ['About', '#about'], ['Projects', '#projects'], ['Services', '#services'],
  ['Skills', '#skills'], ['Process', '#process'], ['Pricing', '#pricing'], ['FAQ', '#faq'],
] as const

function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const el = ref.current; if (!el) return
        const max = document.documentElement.scrollHeight - innerHeight
        el.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`
      })
    }
    addEventListener('scroll', onScroll, { passive: true }); onScroll()
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])
  return <div ref={ref} aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-lime" style={{ transform: 'scaleX(0)' }} />
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const btnRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus() }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [open])
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-ink/95">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <a href="#top" className="flex min-h-11 items-center gap-2 font-display text-lg font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-lime font-mono text-sm font-bold text-black">SR</span>
          Saad Ranjha
        </a>
        <ul className="hidden items-center gap-7 text-sm text-muted lg:flex">
          {NAV.map(([label, href]) => (
            <li key={href}><a className="inline-flex min-h-11 items-center transition hover:text-paper focus-visible:text-lime" href={href}>{label}</a></li>
          ))}
        </ul>
        <div className="flex items-center gap-3">
          <a href="#contact" className="hidden min-h-11 items-center rounded-full bg-lime px-5 text-sm font-semibold text-black transition hover:brightness-110 sm:inline-flex">
            Work with me
          </a>
          <button ref={btnRef} type="button" aria-expanded={open} aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)} className="grid h-11 w-11 place-items-center rounded-lg border border-white/15 lg:hidden">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>
      {open && (
        <ul id="mobile-menu" className="space-y-1 border-t border-white/10 px-5 py-4 lg:hidden">
          {[...NAV, ['Contact', '#contact'] as const].map(([label, href]) => (
            <li key={href}>
              <a href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center rounded-lg px-3 text-base text-paper hover:bg-white/5">{label}</a>
            </li>
          ))}
        </ul>
      )}
      <ScrollProgress />
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-16">
      <div aria-hidden className="grain pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-24 h-[30rem] w-[48rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.20),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-64 h-96 w-96 rounded-full bg-[radial-gradient(closest-side,rgba(200,255,61,0.10),transparent)]" />
      <div className="relative mx-auto flex max-w-7xl flex-col px-5 md:px-8">
        <div className="relative flex flex-col items-center justify-end pt-6 md:pt-8">
          <div aria-hidden className="outline-type pointer-events-none absolute left-1/2 top-10 z-0 flex -translate-x-1/2 select-none whitespace-nowrap font-display text-[16.5vw] font-bold leading-none tracking-tight md:top-14 md:text-[12.5vw] xl:text-[11rem]">
            {'PORTFOLIO'.split('').map((ch, i) => (
              <span key={i} className="type-letter" style={{ animationDelay: `${i * 0.22 - 3}s` }}>{ch}</span>
            ))}
            <span className="type-caret" />
          </div>

          {/* presence stack — honestly labelled simulated */}
          <div aria-hidden className="absolute right-1 top-4 z-40 flex items-center">
            {CURSORS.map((c) => (
              <span key={c.name} title={c.name}
                className="-ml-2 grid h-8 w-8 place-items-center rounded-full font-mono text-[11px] font-bold text-black ring-2 ring-ink"
                style={{ background: c.color }}>{c.name[0]}</span>
            ))}
            <span className="ml-3 font-mono text-[11px] uppercase tracking-widest text-muted">simulated canvas</span>
          </div>

          {/* selection frame around the portrait */}
          <div className="relative z-10">
            <div aria-hidden className="pointer-events-none absolute -inset-3 z-30 hidden rounded-lg border-2 border-violet sm:block">
              <span className="absolute -top-3 left-3 whitespace-nowrap rounded bg-violet-deep px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                Maya — saad-portrait.webp
              </span>
              <span className="absolute -bottom-7 right-0 whitespace-nowrap rounded bg-violet-deep px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                hero portrait
              </span>
              {['-left-1.5 -top-1.5', '-right-1.5 -top-1.5', '-bottom-1.5 -left-1.5', '-bottom-1.5 -right-1.5'].map((pos) => (
                <span key={pos} className={`absolute ${pos} h-3 w-3 rounded-[3px] border-2 border-violet bg-ink`} />
              ))}
            </div>
            <div className="hero-rise relative aspect-[1536/1743] w-[min(74vw,16.5rem)] md:w-[19rem]">
              {/* violet glow + animated ring aligned to the circle in the portrait;
                  the head pops out above the circle, shoulders fade into it */}
              <div aria-hidden className="portrait-glow pointer-events-none absolute left-0 top-[11.4%] z-0 aspect-square w-full rounded-full" />
              <div aria-hidden className="portrait-ring-circle pointer-events-none absolute left-0 top-[11.4%] z-0 aspect-square w-full scale-[1.045] rounded-full" />
              <img
                src={`${BASE}saad-portrait-720.webp`}
                srcSet={`${BASE}saad-portrait-480.webp 480w, ${BASE}saad-portrait-720.webp 720w, ${BASE}saad-portrait-900.webp 900w`}
                sizes="(min-width: 768px) 19rem, 74vw"
                width={1536} height={1743}
                alt="Muhammad Saad Ranjha, colour portrait blended into a circle"
                fetchPriority="high"
                className="hero-portrait absolute inset-0 z-10 h-full w-full object-contain"
              />
            </div>
          </div>

          <div aria-hidden className="pointer-events-none absolute right-[6%] top-[42%] z-30 hidden items-start gap-2 lg:flex">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-lime text-black"><MessageSquare size={14} /></span>
            <span className="rounded-2xl rounded-tl-sm bg-paper px-3 py-1.5 text-sm font-medium text-black">whoa, clean.</span>
          </div>

          <CursorLayer />
        </div>

        <div className="relative z-20 mt-10 pb-12 text-center">
          <p className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-lime/40 bg-lime/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest text-lime">
            <span aria-hidden className="h-2 w-2 rounded-full bg-lime" />
            Available for freelance &amp; IT roles
          </p>
          <p className="mt-5 font-mono text-xs uppercase tracking-[0.25em] text-lime">Android App Developer — Rawalpindi, Pakistan</p>
          <h1 className="mx-auto mt-4 max-w-4xl font-display text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">
            Muhammad Saad Ranjha
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            I build complete Android apps with AI tools. IT Support &amp; Gaming PC Specialist.
            Real proof, no decoration: a shipped app, 54 open-source skills, four years of front-line systems work.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="#projects" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-lime px-7 font-semibold text-black transition hover:brightness-110">
              See the proof <ArrowUpRight size={18} />
            </a>
            <a href={`mailto:${EMAIL}?subject=Project%20enquiry`} className="inline-flex min-h-12 max-w-full items-center gap-2 break-all rounded-full border border-white/25 px-6 font-semibold text-paper transition hover:border-lime hover:text-lime sm:px-7">
              <Mail size={18} className="shrink-0" /> {EMAIL}
            </a>
            <a href={`${BASE}Muhammad-Saad-Ranjha-Resume.pdf`} download className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-7 font-semibold text-paper transition hover:border-lime hover:text-lime">
              <Download size={18} /> Resume PDF
            </a>
          </div>
          <ul className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-2 font-mono text-xs uppercase tracking-widest text-muted">
            <li><span className="text-paper">1</span> app on Codester</li>
            <li><span className="text-paper">54</span> open-source skills</li>
            <li><span className="text-paper">4 yrs</span> CMH systems desk</li>
            <li><span className="text-paper">Remote</span> worldwide · Rawalpindi, PK</li>
          </ul>
        </div>
      </div>
    </section>
  )
}

function Marquee() {
  const items = ['Android Apps', 'AI Tools', 'Gaming PCs', 'IT Support', 'Open Source', 'PC Optimisation', 'Social Media']
  const row = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="flex shrink-0">
      {items.map((m) => (
        <span key={m} className="flex items-center gap-8 pr-8 font-mono text-sm uppercase tracking-widest text-muted">
          {m} <Asterisk className="text-lime" size={16} />
        </span>
      ))}
    </div>
  )
  return (
    <div className="overflow-hidden border-y border-white/10 py-4" aria-hidden>
      <div className="animate-marquee flex w-max">{row(false)}{row(true)}</div>
    </div>
  )
}

const sectionCls = 'mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-8 md:py-32'

function About() {
  return (
    <section id="about" className={sectionCls}>
      <Heading eyebrow="About" title="Built PCs since childhood. Ships apps with AI now."
        sub="Electronics, PC setups, games and AI are not a phase for me — they are the through-line. I spent four years on the reception and computer-operator desk at CMH Rawalpindi, attending 500–1,000 patients and visitors a day including enquiries, with 150–200 verified patients processed daily for doctor-visit approval, and I build complete Android apps with modern AI tools." />
      <div className="grid gap-5 md:grid-cols-3">
        {[
          { icon: Smartphone, t: 'Apps, end to end', d: 'Complete Android APKs built with Google Stitch, Antigravity, Flow, Android Studio and careful Claude prompt writing — designed, built, debugged and listed.' },
          { icon: Cpu, t: 'Hardware in my hands', d: 'Gaming PC building, setup and optimisation, sale and purchase advice, Windows and software installation, printer setup and honest troubleshooting.' },
          { icon: ShieldCheck, t: 'Real information only', d: 'No invented clients, stats or testimonials on this page. Every project below links to something you can open and check yourself.' },
        ].map((c, i) => (
          <Reveal key={c.t} delay={i * 0.08} className="h-full">
            <article className="h-full rounded-3xl border border-white/10 bg-white/[0.03] p-7 transition hover:border-lime/40">
              <c.icon className="text-lime" size={28} aria-hidden />
              <h3 className="mt-5 font-display text-2xl font-bold">{c.t}</h3>
              <p className="mt-3 leading-relaxed text-muted">{c.d}</p>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-muted">
        <span className="inline-flex items-center gap-2"><MapPin size={16} className="text-lime" /> Rawalpindi, Pakistan 46000</span>
        <span className="inline-flex items-center gap-2"><Briefcase size={16} className="text-lime" /> CMH Rawalpindi — receptionist / computer operator, 4 years</span>
        <span className="inline-flex items-center gap-2"><Sparkles size={16} className="text-lime" /> Computer Software &amp; Hardware diplomas, Grade A+</span>
      </Reveal>
    </section>
  )
}

function Projects() {
  return (
    <section id="projects" className={`${sectionCls} border-t border-white/5 bg-[radial-gradient(60rem_30rem_at_80%_0%,rgba(139,92,246,0.08),transparent)]`}>
      <Heading eyebrow="Projects" title="Proof beats decoration."
        sub="Three things you can open right now. Card visuals are labelled illustrative mockups — the links go to the real listings." />
      <div className="grid gap-5 lg:grid-cols-3">
        {PROJECTS.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08} className="h-full">
            <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent transition hover:border-violet/60">
              <img src={`${BASE}${p.img}`} alt={p.imgAlt} width={640} height={360} loading="lazy"
                className="aspect-[16/9] w-full object-cover" />
              <div className="flex flex-1 flex-col p-7">
                <div className="flex items-start justify-between">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-lime">{p.tag}</p>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted">0{i + 1}</span>
                </div>
                <h3 className="mt-2 font-display text-3xl font-bold">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{p.d}</p>
                <ul className="mt-5 space-y-2 text-sm text-paper/85">
                  {p.points.map((pt) => <li key={pt} className="flex gap-2"><span aria-hidden className="text-lime">—</span>{pt}</li>)}
                </ul>
                <a href={p.href} {...(p.href.includes('respawnsaad-portfolio-v2') ? {} : { target: '_blank', rel: 'noreferrer' })} aria-label={p.href.includes('respawnsaad-portfolio-v2') ? p.cta : `${p.cta} (opens in new tab)`}
                  className="mt-auto inline-flex min-h-11 items-center gap-2 pt-5 font-semibold text-lime after:absolute after:inset-0">
                  {p.cta}
                  <ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Services() {
  return (
    <section id="services" className={`${sectionCls} border-t border-white/5`}>
      <Heading eyebrow="Services" title="What I can do for you"
        sub="Four lanes, all of them things I actually do — not a menu copied from an agency site." />
      <div className="grid gap-5 md:grid-cols-2">
        {SERVICES.map((s, i) => (
          <Reveal key={s.t} delay={(i % 2) * 0.08} className="h-full">
            <article className={`flex h-full gap-5 rounded-3xl border p-7 transition hover:border-lime/40 ${i % 2 ? 'border-violet/25 bg-violet/[0.05]' : 'border-white/10 bg-white/[0.03]'}`}>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-lime/15 text-lime"><s.icon size={24} aria-hidden /></span>
              <div>
                <h3 className="font-display text-2xl font-bold">{s.t}</h3>
                <p className="mt-2 leading-relaxed text-muted">{s.d}</p>
                <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(s.t + ' enquiry')}`}
                  className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold text-lime">
                  Ask about this <ArrowUpRight size={16} />
                </a>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Skills() {
  return (
    <section id="skills" className={`${sectionCls} border-t border-white/5 bg-[radial-gradient(50rem_26rem_at_10%_20%,rgba(200,255,61,0.05),transparent)]`}>
      <Heading eyebrow="Skills" title="Grouped honestly. No percentage bars."
        sub="If it is listed here, I have done it with my own hands. Networking is not listed, because it is not my skill — and I would rather tell you that now." />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SKILLS.map(([group, items], i) => (
          <Reveal key={group} delay={i * 0.06} className="h-full">
            <div className="h-full rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-lime">{group}</h3>
              <ul className="mt-5 flex flex-wrap gap-2">
                {items.map((s) => (
                  <li key={s} className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-sm text-paper/90">{s}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Process() {
  const steps = [
    ['01', 'Understand', 'You explain the problem in plain words. I ask until the goal, budget and deadline are crystal clear — no jargon wall.'],
    ['02', 'Plan & quote', 'A written scope and an honest price before work starts. If I am not the right person, I say so at this step, not after.'],
    ['03', 'Build & show', 'I build in visible stages and show real progress — a working app build, a tuned PC, a draft short — never just promises.'],
    ['04', 'Deliver & support', 'Final delivery with setup help and a clear handover, so you can actually use what you paid for.'],
  ]
  return (
    <section id="process" className={`${sectionCls} border-t border-white/5`}>
      <Heading eyebrow="Process" title="Four steps. No surprises." />
      <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {steps.map(([n, t, d], i) => (
          <Reveal key={n} delay={i * 0.07} className="h-full">
            <li className="h-full rounded-3xl border border-white/10 bg-white/[0.03] p-7">
              <span className="outline-num font-display text-5xl font-bold">{n}</span>
              <h3 className="mt-5 font-display text-2xl font-bold">{t}</h3>
              <p className="mt-2 leading-relaxed text-muted">{d}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  )
}

function Proof() {
  const items = [
    { icon: SearchCheck, t: 'Checkable, not claimed', d: 'ChargeGuard is listed publicly on Codester. The 54 skills live on GitHub with an honest audit. Open them before you ever message me.' },
    { icon: Briefcase, t: 'Four years, real desk', d: 'CMH Rawalpindi reception and computer-operator work: hospital systems and appointments: 500–1,000 patients and visitors attended daily including enquiries, 150–200 verified doctor-visit approvals a day, handled calmly.' },
    { icon: Palette, t: 'Design with restraint', d: 'This page is the sample: dark editorial type, one accent colour doing the talking, motion that respects reduced-motion settings.' },
  ]
  return (
    <section aria-label="Proof" className={`${sectionCls} border-t border-white/5`}>
      <Heading eyebrow="Proof" title="Why trust this page?"
        sub="There is no testimonials section here, because I will not invent one. This is what stands instead." />
      <div className="grid gap-5 md:grid-cols-3">
        {items.map((c, i) => (
          <Reveal key={c.t} delay={i * 0.08} className="h-full">
            <article className="h-full rounded-3xl border border-lime/25 bg-lime/[0.04] p-7">
              <c.icon className="text-lime" size={26} aria-hidden />
              <h3 className="mt-4 font-display text-xl font-bold">{c.t}</h3>
              <p className="mt-2 leading-relaxed text-muted">{c.d}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section id="pricing" className={`${sectionCls} border-t border-white/5 bg-[radial-gradient(55rem_28rem_at_50%_0%,rgba(200,255,61,0.06),transparent)]`}>
      <Heading eyebrow="Pricing" title="Fixed packages for content. Honest quotes for the rest."
        sub="Short-form and social packages have fixed prices below. Android apps, PC work and IT support depend on scope — message me and you get a written quote before anything starts." />
      <div className="grid items-stretch gap-5 lg:grid-cols-3">
        {PLANS.map((p, i) => (
          <Reveal key={p.name} delay={i * 0.08} className="h-full">
            <article className={`flex h-full flex-col rounded-3xl border p-7 ${p.featured ? 'border-lime bg-lime/[0.06] shadow-[0_0_60px_rgba(200,255,61,0.12)]' : 'border-white/10 bg-white/[0.03]'}`}>
              {p.featured && <span className="mb-4 w-max rounded-full bg-lime px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-black">Most complete</span>}
              <h3 className="font-display text-2xl font-bold">{p.name}</h3>
              <p className="mt-4"><span className="font-display text-5xl font-bold">{p.usd}</span> <span className="text-muted">{p.per}</span></p>
              <p className="mt-1 font-mono text-sm text-muted">Pakistan: {p.pkr} {p.per}</p>
              <ul className="mb-8 mt-6 space-y-2.5 text-[15px] text-paper/90">
                {p.features.map((f) => <li key={f} className="flex gap-2"><span aria-hidden className="text-lime">✓</span>{f}</li>)}
              </ul>
              <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(p.name + ' package')}`}
                className={`mt-auto inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold transition ${p.featured ? 'bg-lime text-black hover:brightness-110' : 'border border-white/25 hover:border-lime hover:text-lime'}`}>
                Start with {p.name}
              </a>
            </article>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-6 rounded-3xl border border-violet/40 bg-violet/[0.07] p-7 md:flex md:items-center md:justify-between md:gap-8">
        <div>
          <h3 className="font-display text-2xl font-bold">Android app, gaming PC or IT support?</h3>
          <p className="mt-2 max-w-2xl text-muted">Scope decides the price, so I quote it in writing after understanding your project. No hourly surprises, no invented rate card.</p>
        </div>
        <a href={`mailto:${EMAIL}?subject=Project%20quote%20request`} className="mt-5 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-paper px-6 font-semibold text-black transition hover:bg-lime md:mt-0">
          Request a quote <ArrowUpRight size={18} />
        </a>
      </Reveal>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className={`${sectionCls} border-t border-white/5`}>
      <Heading eyebrow="FAQ" title="Straight answers" />
      <div className="mx-auto max-w-3xl divide-y divide-white/10 rounded-3xl border border-white/10 bg-white/[0.02] px-6">
        {FAQS.map(([q, a]) => (
          <details key={q} className="faq group py-2">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-display text-lg font-semibold marker:hidden focus-visible:text-lime [&::-webkit-details-marker]:hidden">
              {q}
              <ChevronDown size={20} aria-hidden className="shrink-0 text-lime transition group-open:rotate-180" />
            </summary>
            <div className="faq-body"><div className="faq-inner">
              <p className="pb-4 leading-relaxed text-muted">{a}</p>
            </div></div>
          </details>
        ))}
      </div>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden border-t border-white/5">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-80 w-[42rem] max-w-none -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(139,92,246,0.20),transparent)]" />
      <div className="relative mx-auto max-w-7xl px-5 py-24 text-center md:px-8 md:py-32">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Contact</p>
          <h2 className="mx-auto mt-4 max-w-3xl font-display text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">
            Have an app idea, a slow PC, or a channel to grow?
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted">
            One email is enough to start. Tell me the problem in plain words — I reply with honest next steps and a written quote.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-lime">
            <span aria-hidden className="h-2 w-2 rounded-full bg-lime" /> Available for freelance &amp; IT roles
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${EMAIL}?subject=Project%20enquiry`} className="inline-flex min-h-12 max-w-full items-center gap-2 break-all rounded-full bg-lime px-6 font-semibold text-black transition hover:brightness-110 sm:px-7">
              <Mail size={18} className="shrink-0" /> {EMAIL}
            </a>
            <a href={`${BASE}Muhammad-Saad-Ranjha-Resume.pdf`} download
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-7 font-semibold transition hover:border-lime hover:text-lime">
              <Download size={18} /> Resume PDF
            </a>
            <a href="https://www.linkedin.com/in/respawnsaad/" target="_blank" rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-7 font-semibold transition hover:border-lime hover:text-lime">
              <Briefcase size={18} /> LinkedIn
            </a>
            <a href="https://github.com/respawnsaad" target="_blank" rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-7 font-semibold transition hover:border-lime hover:text-lime">
              <Code2 size={18} /> GitHub
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-10 text-sm text-muted md:flex-row md:px-8">
        <p><span className="font-display font-bold text-paper">Muhammad Saad Ranjha</span> — Rawalpindi, Pakistan 46000</p>
        <p className="font-mono text-xs uppercase tracking-widest">Android Apps · Gaming PCs · IT Support</p>
        <p>© {YEAR} Saad Ranjha. Built with React &amp; Tailwind.</p>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-ink font-body text-paper antialiased">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:font-semibold focus:text-black">
        Skip to main content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <Marquee />
        <About />
        <Projects />
        <Services />
        <Skills />
        <Process />
        <Proof />
        <Pricing />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}
