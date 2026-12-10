import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

// Merges per-component results into the file the showcase "Quality" tab reads.
export default function collect() {
  const dir = 'e2e/.results'
  if (!existsSync(dir)) return
  const target = 'src/showcase/quality.json'
  const merged = JSON.parse(readFileSync(target, 'utf8'))
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    merged[f.replace(/\.json$/, '').replace('__', ':').replace(/~/g, '/').replace(/%3F/g, '?')] = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'))
  }
  // Sorted keys, no run timestamps: the file only changes when a result does.
  for (const v of Object.values(merged) as Record<string, unknown>[]) delete v.checkedAt
  const sorted = Object.fromEntries(Object.keys(merged).sort().map((k) => [k, merged[k]]))
  writeFileSync(target, JSON.stringify(sorted, null, 1) + '\n')
}
