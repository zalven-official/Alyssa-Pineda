import { useEffect, useMemo, useRef, useState } from 'react'
import { useInView } from './useInView'
import { Gallery } from './Gallery'
import { Hearts } from './Hearts'
import { Cake } from './Cake'
import { Shell } from './Shell'
import { fireConfetti } from './confetti'

const MESSAGE = 'ILY ALYSSA HAPPY BIRTHDAY GOD BLESS'

const toBinary = (text: string) =>
  [...text].map((c) => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')

const LOG = [
  ['feat', 'you make every day better'],
  ['feat', 'your laugh is the best feature in my life'],
  ['feat', 'you handle my bad jokes with grace'],
  ['fix', 'every time I was lost, you were the fix'],
  ['perf', 'my mood, up 300% since you showed up'],
  ['refactor', 'my plans, rewritten around you'],
  ['chore', 'you are the only dependency I never want to remove'],
]

const WISHES = [
  'may your year compile on the first try',
  'may every bug you hit have a one-line fix',
  'may your coffee be hot and your tests all green',
  'may the best things in life keep finding you',
]

function Terminal({ children }: { children: React.ReactNode }) {
  const { ref, inView } = useInView<HTMLDivElement>(0.2)
  return (
    <section className="flex min-h-svh snap-start items-center py-8">
      <div
        ref={ref}
        className={`w-full overflow-hidden rounded-xl border border-emerald-900/70 bg-black/60 shadow-2xl shadow-emerald-950/40 backdrop-blur transition-all duration-700 ease-out ${
          inView ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
        }`}
      >
        <div className="flex items-center gap-1.5 border-b border-emerald-900/70 px-4 py-2 text-xs text-emerald-600">
          <span className="size-2.5 rounded-full bg-rose-500/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-3">alyssa@birthday ~</span>
        </div>
        <div className="space-y-2 p-5 text-sm leading-relaxed sm:text-base">{children}</div>
      </div>
    </section>
  )
}

function Boot() {
  const full = useMemo(() => ['$ ./birthday --for alyssa', 'Loading birthday.exe... done', 'scroll down, there is more. and you can touch things.'], [])
  const [typed, setTyped] = useState(0)
  const total = full.join('\n').length
  useEffect(() => {
    if (typed >= total) return
    const id = setTimeout(() => setTyped((n) => n + 1), 35)
    return () => clearTimeout(id)
  }, [typed, total])

  let left = typed
  const shown = full.map((l) => {
    const part = l.slice(0, Math.max(0, left))
    left -= l.length + 1
    return part
  })
  const colors = ['text-emerald-600', 'text-emerald-400', 'text-amber-300']
  return (
    <>
      {shown.map((s, i) => (
        <p key={i} className={`min-h-6 ${colors[i]} ${typed < total && s && shown[i + 1] === '' ? 'cursor' : ''}`}>
          {s}
        </p>
      ))}
    </>
  )
}

function BinaryHeadline() {
  const [revealed, setRevealed] = useState(false)
  const binary = useMemo(() => toBinary(MESSAGE), [])
  return (
    <button
      type="button"
      onClick={(e) => {
        if (!revealed) {
          const r = e.currentTarget.getBoundingClientRect()
          fireConfetti(e.clientX || r.left + r.width / 2, e.clientY || r.top, 90)
        }
        setRevealed((r) => !r)
      }}
      className="block w-full cursor-pointer text-left"
    >
      <p className="text-xs uppercase tracking-widest text-emerald-600">
        click to {revealed ? 'encode' : 'decode'}
      </p>
      <p
        className={`mt-2 break-all text-2xl font-bold leading-snug transition-colors sm:text-4xl ${
          revealed ? 'text-emerald-300' : 'text-emerald-500/80'
        }`}
      >
        {revealed ? MESSAGE : binary}
      </p>
    </button>
  )
}

function Rain() {
  const drops = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        delay: `${(i * 0.7) % 6}s`,
        duration: `${8 + ((i * 13) % 7)}s`,
        char: i % 2 === 0 ? '0' : '1',
      })),
    [],
  )
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {drops.map((d) => (
        <span
          key={d.id}
          className="absolute bottom-0 text-emerald-500/30"
          style={{ left: d.left, animation: `drift ${d.duration} linear ${d.delay} infinite` }}
        >
          {d.char}
        </span>
      ))}
    </div>
  )
}

function Commit() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % WISHES.length), 3000)
    return () => clearInterval(id)
  }, [])
  return (
    <p className="text-emerald-300">
      <span className="text-emerald-600">$ git commit -m </span>
      <span>"{WISHES[i]}"</span>
      <span className="cursor" />
    </p>
  )
}

function NeuralNet() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const layers = [4, 6, 6, 3]
    let nodes: { x: number; y: number }[][] = []
    const pulses: { from: number; to: number; layer: number; t: number }[] = []
    let raf = 0

    const layout = () => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = canvas.clientWidth * dpr
      canvas.height = canvas.clientHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      nodes = layers.map((n, l) =>
        Array.from({ length: n }, (_, i) => ({
          x: ((l + 1) / (layers.length + 1)) * w,
          y: ((i + 1) / (n + 1)) * h,
        })),
      )
    }

    const tick = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      ctx.clearRect(0, 0, w, h)
      for (let l = 0; l < nodes.length - 1; l++) {
        for (const a of nodes[l]) {
          for (const b of nodes[l + 1]) {
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.12)'
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }
      if (Math.random() < 0.08) {
        const layer = Math.floor(Math.random() * (layers.length - 1))
        pulses.push({
          layer,
          from: Math.floor(Math.random() * layers[layer]),
          to: Math.floor(Math.random() * layers[layer + 1]),
          t: 0,
        })
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]
        p.t += 0.015
        if (p.t >= 1) {
          pulses.splice(i, 1)
          continue
        }
        const a = nodes[p.layer][p.from]
        const b = nodes[p.layer + 1][p.to]
        const x = a.x + (b.x - a.x) * p.t
        const y = a.y + (b.y - a.y) * p.t
        ctx.fillStyle = 'rgba(110, 231, 183, 0.9)'
        ctx.beginPath()
        ctx.arc(x, y, 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      for (const layer of nodes) {
        for (const n of layer) {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.35)'
          ctx.beginPath()
          ctx.arc(n.x, n.y, 4, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      raf = requestAnimationFrame(tick)
    }

    layout()
    window.addEventListener('resize', layout)
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', layout)
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full opacity-60" />
}

export default function App() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4">
      <NeuralNet />
      <Rain />
      <Hearts />
      <div className="relative mx-auto flex max-w-2xl flex-col">
        <Terminal>
          <Boot />
        </Terminal>

        <Terminal>
          <BinaryHeadline />
        </Terminal>

        <Terminal>
          <p className="text-emerald-600">$ git log --oneline --author="me"</p>
          {LOG.map(([type, text]) => (
            <p key={text}>
              <span className="text-amber-300">{type}</span>
              <span className="text-emerald-600">: </span>
              <span className="text-emerald-100">{text}</span>
            </p>
          ))}
        </Terminal>

        <Terminal>
          <p className="text-emerald-600">$ kubectl get pods -n alyssa</p>
          <p className="text-emerald-100">
            <span className="text-emerald-400">love-api-7d9f8c-x2k4</span> &nbsp;1/1 Running
          </p>
          <p className="text-emerald-100">
            <span className="text-emerald-400">happiness-svc-5b6c9d-m8q2</span> &nbsp;1/1 Running
          </p>
          <p className="text-emerald-600">$ python train.py --model us_forever</p>
          <p className="text-emerald-100">
            epoch 365/365 &middot; loss <span className="text-amber-300">0.0000</span> &middot; accuracy{' '}
            <span className="text-amber-300">100%</span>
          </p>
        </Terminal>

        <Terminal>
          <p className="text-emerald-600">$ open pull-request --title "Happy Birthday"</p>
          <p className="text-emerald-100">
            Reviewed by: <span className="text-emerald-400">you</span> · Status:{' '}
            <span className="text-emerald-400">approved &amp; merged</span>
          </p>
          <p className="text-emerald-100">This year I'm not shipping code. I'm shipping my heart. ♥</p>
          <Commit />
        </Terminal>

        <Terminal>
          <p className="text-emerald-600">$ ls ./memories --sort=year</p>
          <Gallery />
        </Terminal>

        <Terminal>
          <Cake />
        </Terminal>

        <Terminal>
          <p className="text-emerald-600">$ ssh alyssa@birthday</p>
          <Shell />
        </Terminal>

        <p className="py-6 text-center text-xs text-emerald-700">
          built with love, zero <span className="text-amber-300">undefined</span>
        </p>
      </div>
    </main>
  )
}
