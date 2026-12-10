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
  writeFileSync(target, JSON.stringify(merged, null, 1) + '\n')
}
