import { Clock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { formatWibClock } from '../lib/format'

/** The current WIB time, ticking every second, for the header. */
export function WibClock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
      <Clock className="size-4" aria-hidden="true" />
      <span aria-label="Waktu Indonesia Barat">
        {formatWibClock(now)} <span className="text-xs">WIB</span>
      </span>
    </span>
  )
}
