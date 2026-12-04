import { useEffect, useMemo, useState } from 'react'
import { useInView } from './useInView'

const files = import.meta.glob('./assets/*/*.{jpg,jpeg,png,webp}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

interface Photo {
  src: string
  year: string
  name: string
}

const photos: Photo[] = Object.entries(files)
  .map(([path, src]) => {
    const parts = path.split('/')
    return { src, year: parts[2], name: parts[3] }
  })
  .sort((a, b) => a.year.localeCompare(b.year) || a.name.localeCompare(b.name))

const years = [...new Set(photos.map((p) => p.year))].sort()

function PhotoCard({ photo, index, onOpen }: { photo: Photo; index: number; onOpen: (i: number) => void }) {
  const { ref, inView } = useInView<HTMLButtonElement>()
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onOpen(index)}
      style={{ transitionDelay: `${(index % 3) * 80}ms` }}
      className={`group relative aspect-square overflow-hidden rounded-xl border border-emerald-900/70 bg-black transition-all duration-700 ease-out hover:-translate-y-1 hover:rotate-[0.5deg] hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-500/30 ${
        inView ? 'translate-y-0 scale-100 opacity-100 blur-0' : 'translate-y-8 scale-90 opacity-0 blur-md'
      }`}
    >
      <img
        src={photo.src}
        alt={`${photo.year} memory`}
        loading="lazy"
        className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
      />
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent group-hover:animate-[shine_0.9s_ease-in-out]" />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2 pb-1.5 pt-6 text-left text-xs text-emerald-300">
        {photo.year}
      </span>
    </button>
  )
}

function Lightbox({
  items,
  index,
  onClose,
  onMove,
}: {
  items: Photo[]
  index: number
  onClose: () => void
  onMove: (delta: number) => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onMove(1)
      if (e.key === 'ArrowLeft') onMove(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onMove])

  const photo = items[index]
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <img
        src={photo.src}
        alt={`${photo.year} memory`}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85vh] max-w-full animate-[photo-in_0.5s_ease-out] rounded-xl border border-emerald-700/60 object-contain shadow-2xl shadow-emerald-500/20"
      />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onMove(-1)
        }}
        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-3 py-2 text-emerald-300 hover:bg-emerald-900/60"
        aria-label="Previous photo"
      >
        ←
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onMove(1)
        }}
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 px-3 py-2 text-emerald-300 hover:bg-emerald-900/60"
        aria-label="Next photo"
      >
        →
      </button>
      <p className="absolute bottom-4 text-sm text-emerald-300">
        {photo.year} · {index + 1}/{items.length} · click outside or Esc to close
      </p>
    </div>
  )
}

export function Gallery() {
  const [year, setYear] = useState<string>('all')
  const [open, setOpen] = useState<number | null>(null)

  const items = useMemo(() => (year === 'all' ? photos : photos.filter((p) => p.year === year)), [year])

  const close = () => setOpen(null)
  const move = (delta: number) =>
    setOpen((i) => (i === null ? i : (i + delta + items.length) % items.length))

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {['all', ...years].map((y) => (
          <button
            key={y}
            type="button"
            onClick={() => setYear(y)}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              year === y
                ? 'border-emerald-400 bg-emerald-400/20 text-emerald-200'
                : 'border-emerald-900/70 text-emerald-600 hover:border-emerald-500 hover:text-emerald-300'
            }`}
          >
            {y === 'all' ? 'all years' : y}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((p, i) => (
          <PhotoCard key={p.src} photo={p} index={i} onOpen={setOpen} />
        ))}
      </div>

      {open !== null && <Lightbox items={items} index={open} onClose={close} onMove={move} />}
    </section>
  )
}
