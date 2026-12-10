import { useEffect, useState } from 'react'

/** True from the given breakpoint up (md by default): switch a layout between phone and desktop. */
export function useWide(query = '(min-width: 768px)') {
  const [wide, setWide] = useState(() => typeof window === 'undefined' || window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return wide
}
