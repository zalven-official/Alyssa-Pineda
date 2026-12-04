import { useEffect, useRef, useState } from 'react'
import { fireConfetti } from './confetti'

type Line = { kind: 'in' | 'out' | 'ok'; text: string }

const JOKES = [
  'why do programmers prefer dark mode? because light attracts bugs.',
  "there are 10 kinds of people: those who get binary and those who don't.",
  "a SQL query walks into a bar, sees two tables and asks: 'can I join you?'",
  "I'd tell you a UDP joke, but you might not get it.",
]

const COMPLIMENTS = [
  'you are kind in ways you do not even notice.',
  'you make hard days feel lighter.',
  'your smile is the best uptime I know.',
  'you are loved, more than you know.',
]

const HELP = [
  'available commands:',
  '  love        a message just for you',
  '  wish <txt>  make a wish (I will compile it)',
  '  compliment  receive one, no refunds',
  '  hug         deploy a hug',
  '  joke        one bad dev joke',
  '  confetti    celebrate!',
  '  age         calculate something important',
  '  clear       tidy up',
  'there may be a few hidden ones too. try your luck.',
]

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

const CHIPS = ['help', 'love', 'hug', 'compliment', 'joke', 'confetti']

export function Shell() {
  const [lines, setLines] = useState<Line[]>([
    { kind: 'out', text: "welcome, alyssa. type 'help' or tap a command below." },
  ])
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const history = useRef<string[]>([])
  const cursor = useRef(-1)
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' })
  }, [lines])

  useEffect(() => {
    const t = timers.current
    return () => t.forEach(clearTimeout)
  }, [])

  const push = (...l: Line[]) => setLines((cur) => [...cur, ...l])

  const stream = (out: Line[], step = 450) => {
    setBusy(true)
    out.forEach((l, i) => {
      timers.current.push(
        window.setTimeout(() => {
          push(l)
          if (i === out.length - 1) setBusy(false)
        }, step * (i + 1)),
      )
    })
  }

  const run = (raw: string) => {
    const cmd = raw.trim()
    if (!cmd) return
    history.current.push(cmd)
    cursor.current = history.current.length
    const [name, ...rest] = cmd.toLowerCase().split(/\s+/)
    const arg = cmd.slice(name.length).trim()
    push({ kind: 'in', text: cmd })

    switch (name) {
      case 'help':
        push(...HELP.map((text) => ({ kind: 'out' as const, text })))
        break
      case 'love':
        stream([
          { kind: 'out', text: 'resolving love.api ...' },
          { kind: 'out', text: 'status 200 OK' },
          { kind: 'ok', text: 'thank you for being you, Alyssa. happy birthday. ♥' },
        ])
        break
      case 'wish':
        if (!arg) {
          push({ kind: 'out', text: 'usage: wish <what you wish for>' })
          break
        }
        stream([
          { kind: 'out', text: `compiling wish "${arg}" ...` },
          { kind: 'out', text: '0 errors, 0 warnings' },
          { kind: 'ok', text: 'wish.exe deployed to the universe. now we wait. ✨' },
        ])
        window.setTimeout(() => fireConfetti(), 1500)
        break
      case 'compliment':
        push({ kind: 'ok', text: pick(COMPLIMENTS) })
        break
      case 'hug':
        stream([
          { kind: 'out', text: 'opening connection...' },
          { kind: 'ok', text: '(っ◔◡◔)っ ♥ hug delivered. latency: 0ms. distance: irrelevant.' },
        ])
        break
      case 'joke':
        push({ kind: 'out', text: pick(JOKES) })
        break
      case 'confetti':
        fireConfetti()
        push({ kind: 'ok', text: '🎉 party mode: on' })
        break
      case 'age':
        push({ kind: 'out', text: 'NaN. you are timeless. (a year wiser, though.)' })
        break
      case 'whoami':
        push({ kind: 'ok', text: 'alyssa, the best part of my stack.' })
        break
      case 'sudo':
        push({ kind: 'out', text: 'nice try. but you already have root access to my heart.' })
        break
      case 'rm':
        push({ kind: 'out', text: 'permission denied. I am never deleting anything about us.' })
        break
      case 'ls':
        push({ kind: 'out', text: 'memories/  wishes/  inside-jokes/  you.txt' })
        break
      case 'cat':
        push({
          kind: 'ok',
          text: rest[0] === 'you.txt' ? 'brave. kind. funny. mine. (file too large to display)' : 'cat: nothing here but love. try: cat you.txt',
        })
        break
      case 'clear':
        setLines([])
        break
      case 'exit':
        push({ kind: 'out', text: "you can't leave. it's your birthday. ♥" })
        break
      default:
        push({ kind: 'out', text: `command not found: ${name}. try 'help'.` })
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const h = history.current
    if (e.key === 'ArrowUp' && h.length) {
      e.preventDefault()
      cursor.current = Math.max(0, cursor.current - 1)
      setValue(h[cursor.current])
    } else if (e.key === 'ArrowDown' && h.length) {
      e.preventDefault()
      cursor.current = Math.min(h.length, cursor.current + 1)
      setValue(h[cursor.current] ?? '')
    }
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    run(value)
    setValue('')
  }

  const tone = { in: 'text-emerald-100', out: 'text-emerald-400', ok: 'text-amber-300' } as const

  return (
    <div className="space-y-3" onClick={() => input.current?.focus({ preventScroll: true })}>
      <div ref={box} className="max-h-64 space-y-1 overflow-y-auto pr-1">
        {lines.map((l, i) => (
          <p key={i} className={`whitespace-pre-wrap break-words ${tone[l.kind]}`}>
            {l.kind === 'in' && <span className="text-emerald-600">alyssa@birthday:~$ </span>}
            {l.text}
          </p>
        ))}
      </div>

      <form onSubmit={submit} className="flex items-center gap-2">
        <span className="shrink-0 text-emerald-600">alyssa@birthday:~$</span>
        <input
          ref={input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={busy}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label="terminal input"
          placeholder="type here..."
          className="min-w-0 flex-1 bg-transparent text-emerald-100 caret-emerald-300 outline-none placeholder:text-emerald-900"
        />
      </form>

      <div className="flex flex-wrap gap-2">
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation()
              run(c)
            }}
            className="rounded-full border border-emerald-900/70 px-3 py-1 text-xs text-emerald-500 transition-colors hover:border-emerald-400 hover:text-emerald-200 disabled:opacity-40"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
