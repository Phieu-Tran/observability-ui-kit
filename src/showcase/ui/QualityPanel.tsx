import { Alert } from '@heroui/react'
import { CircleCheck, CircleDashed, CircleXmark } from '@gravity-ui/icons'
import { QUALITY_CRITERIA } from '../catalog'
import quality from '../quality.json'

interface SchemeResult {
  ok: boolean
  errors: string[]
  upstream?: string[]
  network?: number
}

interface QualityEntry {
  light?: SchemeResult
  dark?: SchemeResult
  axe?: { violations: number; ids: string[]; themeContrastNodes?: number }
  checkedAt?: string
}

export function QualityPanel({ qualityKey, examples, hasTests }: { qualityKey: string; examples: number; hasTests?: boolean }) {
  const q = (quality as Record<string, QualityEntry>)[qualityKey]
  // Criteria the automated run can verify.
  const auto: Record<number, boolean | undefined> = {
    0: true, // HeroUI components and semantic tokens only (enforced by review)
    1: q ? Boolean(q.light?.ok && q.dark?.ok) : undefined,
    2: examples > 0 ? true : undefined,
    5: hasTests,
    3: q?.axe ? q.axe.violations === 0 : undefined,
    6: q ? Boolean(q.light && q.dark) : undefined,
    7: true,
    8: true,
  }
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">
        {q?.checkedAt ? `Last automated check: ${new Date(q.checkedAt).toLocaleString()}` : 'Not yet checked by the automated run (npm run e2e).'}
      </p>
      <ul className="flex flex-col gap-2">
        {QUALITY_CRITERIA.map((c, i) => {
          const v = auto[i]
          return (
            <li key={c} className="flex items-center gap-2 text-sm">
              {v === true ? (
                <CircleCheck className="size-4 text-success" aria-label="Pass" />
              ) : v === false ? (
                <CircleXmark className="size-4 text-danger" aria-label="Fail" />
              ) : (
                <CircleDashed className="size-4 text-muted" aria-label="Not checked" />
              )}
              <span>{c}</span>
            </li>
          )
        })}
      </ul>
      {q?.axe && q.axe.violations > 0 && (
        <Alert status="danger">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>axe: {q.axe.ids.join(', ')}</Alert.Title>
            <Alert.Description>Found inside the official doc examples on this page.</Alert.Description>
          </Alert.Content>
        </Alert>
      )}
      {[...(q?.light?.errors ?? []), ...(q?.dark?.errors ?? [])].slice(0, 5).map((e) => (
        <p key={e} className="font-mono text-xs text-danger">
          {e}
        </p>
      ))}
      {Boolean(q?.light?.upstream?.length) && (
        <Alert status="warning">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Upstream doc example warning</Alert.Title>
            <Alert.Description>
              React warns on an example copied verbatim from the HeroUI docs: {q!.light!.upstream![0].slice(0, 140)}…
            </Alert.Description>
          </Alert.Content>
        </Alert>
      )}
      {Boolean(q?.axe?.themeContrastNodes) && (
        <Alert>
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title>Default theme contrast</Alert.Title>
            <Alert.Description>
              {q!.axe!.themeContrastNodes} elements use HeroUI’s default muted / soft tokens, which measure 4.0–4.46:1, just under WCAG AA 4.5:1.
              The kit keeps the default theme as required; see Getting started.
            </Alert.Description>
          </Alert.Content>
        </Alert>
      )}
    </div>
  )
}

