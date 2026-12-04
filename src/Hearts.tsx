import { useEffect, useState } from 'react'

interface Heart {
  id: number
  x: number
  y: number
  dx: number
  symbol: string
}

const SYMBOLS = ['♥', '♡', '❤', '✝']

export function Hearts() {
  const [hearts, setHearts] = useState<Heart[]>([])

  useEffect(() => {
    let next = 0
    const onClick = (e: MouseEvent) => {
      const batch = Array.from({ length: 6 }, (_, i) => ({
        id: next++,
        x: e.clientX,
        y: e.clientY,
        dx: (Math.random() - 0.5) * 120,
        symbol: SYMBOLS[(next + i) % SYMBOLS.length],
      }))
      setHearts((h) => [...h, ...batch])
      setTimeout(() => {
        const ids = new Set(batch.map((b) => b.id))
        setHearts((h) => h.filter((x) => !ids.has(x.id)))
      }, 1400)
    }
    window.addEventListener('click', onClick)
    return () => window.removeEventListener('click', onClick)
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="absolute text-2xl text-rose-400"
          style={{
            left: h.x,
            top: h.y,
            ['--dx' as string]: `${h.dx}px`,
            animation: 'heart-float 1.4s ease-out forwards',
          }}
        >
          {h.symbol}
        </span>
      ))}
    </div>
  )
}
