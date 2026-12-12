import { useEffect, useState } from 'react'
import { Button } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { TopLoadingBar } from './component'

function Simulated() {
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    if (!loading) return
    const id = setTimeout(() => setLoading(false), 2200)
    return () => clearTimeout(id)
  }, [loading])
  return (
    <div className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-2xl border border-separator">
      <TopLoadingBar fixed={false} loading={loading} />
      <Button size="sm" isDisabled={loading} onPress={() => setLoading(true)}>
        {loading ? 'Loading…' : 'Load the page'}
      </Button>
    </div>
  )
}

function Measured() {
  const [p, setP] = useState<number | null>(null)
  useEffect(() => {
    if (p === null || p >= 100) return
    const id = setTimeout(() => setP((v) => Math.min(100, (v ?? 0) + 12)), 250)
    return () => clearTimeout(id)
  }, [p])
  return (
    <div className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-2xl border border-separator">
      <TopLoadingBar fixed={false} color="success" loading={p !== null && p < 100} progress={p ?? 0} delay={0} label="Exporting" />
      <Button size="sm" variant="secondary" onPress={() => setP(0)}>
        {p === null || p >= 100 ? 'Export' : `${p}%`}
      </Button>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'top-loading-bar',
  name: 'TopLoadingBar',
  group: 'Inputs & feedback',
  description:
    'A thin bar along the top while a page or request loads: it waits a moment (no flash on fast loads), creeps towards 90 %, then fills and fades. Give `progress` for real numbers. The demo app shows it while a page’s code downloads.',
  covers: ['NProgress', 'Mantine nprogress', 'GitHub / YouTube page loading bar'],
  builtFrom: ['semantic tokens'],
  props: [
    {
      component: 'TopLoadingBar',
      rows: [
        { name: 'loading', type: 'boolean', default: 'false', description: 'Start or finish the bar.' },
        { name: 'progress', type: 'number', description: 'Real progress 0–100 instead of the estimate.' },
        { name: 'delay', type: 'number', default: '150', description: 'ms before it shows.' },
        { name: 'height', type: 'number', default: '3', description: 'Bar height in px.' },
        { name: 'color', type: '"accent" | "success" | "warning" | "danger"', default: '"accent"', description: 'Fill colour.' },
        { name: 'fixed', type: 'boolean', default: 'true', description: 'Top of the window, or of the nearest positioned parent.' },
        { name: 'label', type: 'string', default: '"Loading page"', description: 'Name of the progress bar.' },
      ],
    },
  ],
  a11y: [
    'A progressbar with a name; it has a value only when `progress` is real, otherwise it is indeterminate.',
    'Hidden from screen readers while not shown. Reduced motion drops the width animation.',
    'Pair it with aria-busy on the region that is loading when the wait is long.',
  ],
  demos: [
    { title: 'Page load', Demo: Simulated },
    { title: 'Real progress', Demo: Measured },
  ],
}
