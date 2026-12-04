import { useState } from 'react'
import { fireConfetti } from './confetti'

const CANDLES = 5

export function Cake() {
  const [lit, setLit] = useState<boolean[]>(() => Array(CANDLES).fill(true))
  const remaining = lit.filter(Boolean).length
  const done = remaining === 0

  const blow = (i: number, e: React.MouseEvent) => {
    if (!lit[i]) return
    const next = lit.map((l, j) => (j === i ? false : l))
    setLit(next)
    if (next.every((l) => !l)) {
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
      fireConfetti(r.left + r.width / 2, r.top, 180)
      setTimeout(() => fireConfetti(window.innerWidth * 0.2, window.innerHeight * 0.7, 90), 250)
      setTimeout(() => fireConfetti(window.innerWidth * 0.8, window.innerHeight * 0.7, 90), 450)
    }
  }

  return (
    <div className="space-y-3 text-center">
      <p className="text-left text-emerald-600">$ ./cake --light-candles</p>

      <div className="flex justify-center gap-4 pt-2 sm:gap-6">
        {lit.map((on, i) => (
          <button
            key={i}
            type="button"
            onClick={(e) => blow(i, e)}
            aria-label={on ? `Blow out candle ${i + 1}` : `Candle ${i + 1} is out`}
            className="group flex cursor-pointer flex-col items-center"
          >
            <span
              className={`block h-6 text-xl transition-all duration-500 ${
                on ? 'animate-pulse text-amber-300 group-hover:scale-125' : 'translate-y-2 scale-50 text-emerald-900 opacity-60'
              }`}
            >
              {on ? '🔥' : '·'}
            </span>
            <span className="h-8 w-2 rounded-sm bg-rose-300/90" />
          </button>
        ))}
      </div>

      <pre className="mx-auto w-fit select-none text-xs leading-tight text-amber-200 sm:text-sm">
        {`  ___________________
 /___________________\\
 |  H A P P Y  B-DAY |
 |___________________|
/_____________________\\
\\_____________________/`}
      </pre>

      <p className={`min-h-6 text-sm ${done ? 'text-emerald-300' : 'text-emerald-600'}`}>
        {done
          ? '✓ all candles out. wish accepted. deploying to the universe...'
          : `${remaining} candle${remaining === 1 ? '' : 's'} left, tap them to blow them out and make a wish`}
      </p>

      {done && (
        <button
          type="button"
          onClick={() => setLit(Array(CANDLES).fill(true))}
          className="rounded-full border border-emerald-700 px-3 py-1 text-xs text-emerald-400 transition-colors hover:border-emerald-400 hover:text-emerald-200"
        >
          relight &amp; go again
        </button>
      )}
    </div>
  )
}
