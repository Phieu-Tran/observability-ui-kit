// The kit as a graph of shippable folders: used by kit-add (copy into a project) and build-registry (shadcn registry).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** Where the kit lives on GitHub: registry items and the plugin point here. */
export const REPO = 'Phieu-Tran/observability-ui-kit'

export const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const SRC = join(KIT, 'src')
const dirsIn = (p) => (existsSync(join(SRC, p)) ? readdirSync(join(SRC, p), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [])

/** Shared code that components import but nobody adds on its own (folders that start with "_", except demos). */
export const LIBS = {
  'composites/_chart': 'chart-core',
  'composites/_field': 'picker-field',
  'composites/_dom': 'dom-props',
  'composites/_i18n': 'i18n',
}

/** Every addable unit, keyed by its folder under src/ (e.g. "blocks/data-table"). */
export const units = [
  ...dirsIn('blocks').filter((d) => !d.startsWith('_')).map((d) => ({ slug: d, dir: `blocks/${d}`, kind: 'block' })),
  ...dirsIn('composites').filter((d) => !d.startsWith('_')).map((d) => ({ slug: d, dir: `composites/${d}`, kind: 'component' })),
  ...dirsIn('domains').flatMap((dom) => dirsIn(`domains/${dom}`).filter((d) => !d.startsWith('_')).map((d) => ({ slug: d, dir: `domains/${dom}/${d}`, kind: `component (${dom})` }))),
].filter((u) => existsSync(join(SRC, u.dir, 'component.tsx')))

/** Files of a folder that ship: code only, never demos (doc.tsx) or tests. */
export const shipped = (dir) =>
  readdirSync(join(SRC, dir), { withFileTypes: true })
    .filter((f) => f.isFile() && /\.(tsx?|css)$/.test(f.name) && f.name !== 'doc.tsx' && !/\.test\./.test(f.name))
    .map((f) => `${dir}/${f.name}`)

const pkgOf = (spec) => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0])

/** Direct needs of one folder: other kit folders it imports, and npm packages (react itself excluded). */
export function needsOf(dir) {
  const folders = new Set()
  const npm = new Set()
  for (const file of shipped(dir)) {
    const src = readFileSync(join(SRC, file), 'utf8')
    for (const m of src.matchAll(/(?:from|import)\s+'([^']+)'/g)) {
      const spec = m[1]
      if (spec.startsWith('.')) {
        const target = posix.normalize(posix.join(posix.dirname(file), spec))
        const folder = posix.dirname(target.endsWith('.tsx') || target.endsWith('.ts') ? target : `${target}.tsx`)
        if (folder.startsWith('app') || folder.startsWith('showcase')) throw new Error(`${file} imports app code (${spec}); kit code must not.`)
        if (folder !== dir) folders.add(folder)
      } else if (!spec.startsWith('react') || spec.startsWith('react-aria')) {
        npm.add(pkgOf(spec))
      }
    }
  }
  return { folders, npm }
}

/** Every folder reachable from `dirs`, and every npm package they import. */
export function closure(dirs) {
  const folders = new Set()
  const npm = new Set()
  const queue = [...dirs]
  while (queue.length) {
    const dir = queue.shift()
    if (folders.has(dir)) continue
    folders.add(dir)
    const n = needsOf(dir)
    n.npm.forEach((p) => npm.add(p))
    n.folders.forEach((f) => !folders.has(f) && queue.push(f))
  }
  return { folders, npm }
}
