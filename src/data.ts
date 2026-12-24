import {
  BatteryCharging, Blocks, Clapperboard, Cpu, MonitorSmartphone,
  Smartphone, Wrench, type LucideIcon,
} from 'lucide-react'

export const EMAIL = 'respawnsaad@gmail.com'
export const BASE = import.meta.env.BASE_URL

export type Project = {
  icon: LucideIcon; tag: string; title: string; d: string
  points: string[]; href: string; cta: string; img: string; imgAlt: string
}

export const PROJECTS: Project[] = [
  {
    icon: BatteryCharging, tag: 'Android app — live listing', title: 'ChargeGuard',
    d: 'A battery-health Android app, built complete with AI tools and listed for sale on Codester. The proof that the app workflow ships, not just demos.',
    points: ['Battery health monitoring', 'Built and debugged end to end', 'Public Codester listing'],
    href: 'https://www.codester.com/items/68283/chargeguard-battery-health-android-app', cta: 'Open on Codester',
    img: 'projects/chargeguard.svg', imgAlt: 'Illustrative mockup of the ChargeGuard battery-health app interface',
  },
  {
    icon: Blocks, tag: 'Open source — GitHub', title: '54 AI Agent Skills',
    d: 'An open-source pack of 54 agent skills under the respawnsaad account — researched, written, audited honestly and maintained in public.',
    points: ['54 skills, MIT licensed', 'Honest audit grades, no premium claims', '4 PRs merged in external repos'],
    href: 'https://github.com/respawnsaad/respawnsaad-skills', cta: 'Open on GitHub',
    img: 'projects/skills.svg', imgAlt: 'Illustrative mockup of the respawnsaad-skills GitHub repository',
  },
  {
    icon: MonitorSmartphone, tag: 'This site — design engineering', title: 'This Portfolio',
    d: 'The page you are reading: React 19, Vite, TypeScript and Tailwind v4, with a Figma-style simulated-cursor hero, outline typography and scroll reveals.',
    points: ['Simulated-cursor hero layer', 'Reduced-motion safe', 'Responsive, keyboard friendly'],
    href: 'https://respawnsaad.github.io/respawnsaad-portfolio-v2/', cta: 'Current live portfolio',
    img: 'projects/portfolio.jpg', imgAlt: 'Current portfolio hero: colour circle portrait with head pop-out, animated PORTFOLIO type and simulated cursors',
  },
]

export const SERVICES = [
  { icon: Smartphone, t: 'Android App Development', d: 'A complete, working APK for your idea — screens, logic, debugging and listing-ready packaging, built with AI tools and checked by a human.' },
  { icon: Cpu, t: 'Gaming PC Setup & Optimisation', d: 'Build advice, parts selection, Windows and driver setup, performance tuning and honest buy / do-not-buy guidance for your budget.' },
  { icon: Wrench, t: 'IT Support & Troubleshooting', d: 'Software installation, bug debugging, printer setup and sharing, router and Wi-Fi setup, and patient step-by-step fixing.' },
  { icon: Clapperboard, t: 'Short-Form Content & Social', d: 'Shorts editing with CapCut and Premiere Pro, thumbnails in Photoshop, captions, scheduling and complete social media management.' },
]

export const SKILLS: [string, string[]][] = [
  ['Build', ['Android APK development', 'Google Stitch', 'Antigravity', 'Android Studio', 'Claude prompt writing', 'Flow']],
  ['PC & IT', ['Gaming PC building', 'PC optimisation', 'Sale / purchase advice', 'Software installation', 'Debugging', 'Printer & Wi-Fi setup']],
  ['Create', ['Photoshop', 'Premiere Pro', 'CapCut', 'Video editing', 'Thumbnails', 'Social media management']],
  ['Operate', ['IT support desk', 'Excel & data entry', 'Email handling', 'Typing 50–60 wpm', 'Patient / customer systems']],
]

/* Fixed packages approved by Saad (9 Nov 2026) — short-form/social only.
   App, PC and IT work is quoted per project; no invented prices. */
export const PLANS = [
  {
    name: 'Shorts Sprint', usd: '$99', pkr: 'Rs 15,000', per: 'one-time', featured: false,
    features: ['4 edited shorts', 'Hooks, captions & pacing', 'Single short: $30 / Rs 4,000', 'Fast turnaround'],
  },
  {
    name: 'Growth', usd: '$349', pkr: 'Rs 45,000', per: 'per month', featured: true,
    features: ['2 platforms managed', '12 posts incl. 8 shorts', 'Captions & scheduling', 'Comment replies', 'Monthly report'],
  },
  {
    name: 'Shorts Monthly', usd: '$199', pkr: 'Rs 25,000', per: 'per month', featured: false,
    features: ['8 edited shorts', 'Editing only', 'Captions included', 'Consistent monthly output'],
  },
]

export const FAQS: [string, string][] = [
  ['Do you really build complete Android apps with AI tools?', 'Yes. ChargeGuard, listed on Codester, is the public proof. I use Google Stitch, Antigravity, Flow, Android Studio and structured Claude prompts, then debug and package the APK myself.'],
  ['Where are you based, and do you work remotely?', 'Rawalpindi, Pakistan (46000). App, content and social work is remote-friendly worldwide. PC building and hands-on IT support are local or guided remotely where practical.'],
  ['What does an Android app cost?', 'It depends on screens, features and integrations, so I give a written quote after a short scoping chat. Content packages have fixed prices in the Pricing section.'],
  ['Can you fix or optimise my gaming PC?', 'Yes — setup, Windows and drivers, performance tuning, troubleshooting and honest upgrade or purchase advice for your budget. If a part is not worth buying, I will tell you.'],
  ['How do we start?', 'Email respawnsaad@gmail.com with what you need. I reply with questions if needed, then a written scope and price. Work starts only after you approve both.'],
  ['Why is there no testimonials section?', 'Because I do not have client testimonials I can honestly publish yet, and inventing them would be lying. The Projects section links to real, checkable work instead.'],
]
