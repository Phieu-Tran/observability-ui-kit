#!/usr/bin/env node
// Copies kit blocks and components into another project, with every kit folder they need.
//
//   npm run kit:add -- data-table stats-row --to ../my-app
//   npm run kit:add -- --list
//
// Options:
//   --to <dir>     target project (required unless --list)
//   --base <dir>   folder inside the target, default src/ui  → src/ui/blocks, src/ui/composites, src/ui/domains
//   --dry-run      show what would happen, write nothing
//   --force        overwrite files that already exist (otherwise they are kept and reported)
//   --list         list every block and component that can be added
//
// It never runs npm: it prints the install command for the packages the copied files import,
// writes <base>/kit.css (chart palette and animations) and <base>/KIT.md (what was copied, from which kit commit).
import { execSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, posix, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const flag = (name) => args.includes(name)
const opt = (name, fallback) => {
  const i = args.indexOf(name)
  return i >= 0 ? args[i + 1] : fallback
}
const names = args.filter((a, i) => !a.startsWith('--') && !['--to', '--base'].includes(args[i - 1]))

const SRC = join(KIT, 'src')
const dirsIn = (p) => (existsSync(join(SRC, p)) ? readdirSync(join(SRC, p), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [])

// Every addable unit, keyed by its folder under src/ (e.g. "blocks/data-table").
const units = [
  ...dirsIn('blocks').filter((d) => !d.startsWith('_')).map((d) => ({ slug: d, dir: `blocks/${d}`, kind: 'block' })),
  ...dirsIn('composites').filter((d) => !d.startsWith('_')).map((d) => ({ slug: d, dir: `composites/${d}`, kind: 'component' })),
  ...dirsIn('domains').flatMap((dom) => dirsIn(`domains/${dom}`).filter((d) => !d.startsWith('_')).map((d) => ({ slug: d, dir: `domains/${dom}/${d}`, kind: `component (${dom})` }))),
].filter((u) => existsSync(join(SRC, u.dir, 'component.tsx')))

if (flag('--list') || (!names.length && !flag('--help'))) {
  for (const kind of ['block', 'component']) {
    console.log(`\n${kind === 'block' ? 'Blocks' : 'Components'}:`)
    console.log(units.filter((u) => u.kind.startsWith(kind)).map((u) => `  ${u.slug}${u.kind.includes('(') ? ` ${u.kind.slice(10)}` : ''}`).join('\n'))
  }
  console.log('\nUsage: npm run kit:add -- <slug...> --to <project> [--base src/ui] [--dry-run] [--force]')
  process.exit(names.length || flag('--list') ? 0 : 1)
}

const to = opt('--to')
if (!to) {
  console.error('Missing --to <project folder>.')
  process.exit(1)
}
const TARGET = resolve(to)
const BASE = opt('--base', 'src/ui')
const dry = flag('--dry-run')
const force = flag('--force')
if (!existsSync(join(TARGET, 'package.json'))) {
  console.error(`${TARGET} has no package.json: point --to at the root of the target project.`)
  process.exit(1)
}

const find = (name) => {
  const hits = units.filter((u) => u.slug === name || u.dir === name || u.dir === name.replace(/^src\//, ''))
  if (hits.length === 1) return hits[0]
  if (!hits.length) throw new Error(`Unknown block or component "${name}". Run npm run kit:add -- --list.`)
  throw new Error(`"${name}" is ambiguous: ${hits.map((h) => h.dir).join(', ')}. Use the folder, e.g. ${hits[0].dir}.`)
}

// Files of a folder that ship: code only, never demos (doc.tsx) or tests.
const shipped = (dir) =>
  readdirSync(join(SRC, dir), { withFileTypes: true })
    .filter((f) => f.isFile() && /\.(tsx?|css)$/.test(f.name) && f.name !== 'doc.tsx' && !/\.test\./.test(f.name))
    .map((f) => `${dir}/${f.name}`)

// Walk relative imports from the requested folders to every kit folder they need.
const folders = new Set()
const npm = new Set()
const queue = names.map((n) => {
  try {
    return find(n).dir
  } catch (e) {
    console.error(e.message)
    process.exit(1)
  }
})
while (queue.length) {
  const dir = queue.shift()
  if (folders.has(dir)) continue
  folders.add(dir)
  for (const file of shipped(dir)) {
    const src = readFileSync(join(SRC, file), 'utf8')
    for (const m of src.matchAll(/(?:from|import)\s+'([^']+)'/g)) {
      const spec = m[1]
      if (spec.startsWith('.')) {
        const target = posix.normalize(posix.join(posix.dirname(file), spec))
        const folder = posix.dirname(target.endsWith('.tsx') || target.endsWith('.ts') ? target : `${target}.tsx`)
        if (folder.startsWith('app') || folder.startsWith('showcase')) throw new Error(`${file} imports app code (${spec}); kit code must not.`)
        if (!folders.has(folder)) queue.push(folder)
      } else if (!spec.startsWith('react') || spec.startsWith('react-aria')) {
        npm.add(spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0])
      }
    }
  }
}

const files = [...folders].sort().flatMap(shipped)
const kitPkg = JSON.parse(readFileSync(join(KIT, 'package.json'), 'utf8'))
const targetPkg = JSON.parse(readFileSync(join(TARGET, 'package.json'), 'utf8'))
const have = { ...targetPkg.dependencies, ...targetPkg.devDependencies }
npm.add('@heroui/react').add('@heroui/styles')
const missing = [...npm].sort().filter((p) => !have[p]).map((p) => (kitPkg.dependencies?.[p] ? `${p}@${kitPkg.dependencies[p]}` : p))

let written = 0
const kept = []
for (const f of files) {
  const out = join(TARGET, BASE, f)
  if (existsSync(out) && !force) {
    kept.push(relative(TARGET, out))
    continue
  }
  if (!dry) {
    mkdirSync(dirname(out), { recursive: true })
    copyFileSync(join(SRC, f), out)
  }
  written++
}

// Tokens the kit adds to the HeroUI theme: the chart palette and its animations.
const css = readFileSync(join(SRC, 'styles/globals.css'), 'utf8')
const tokens = css.slice(css.indexOf('/*\n * Categorical chart palette'))
let commit = 'unknown'
try {
  commit = execSync('git rev-parse --short HEAD', { cwd: KIT }).toString().trim()
} catch {
  /* not a git checkout */
}
const manifestPath = join(TARGET, BASE, 'KIT.md')
const previous = existsSync(manifestPath) ? readFileSync(manifestPath, 'utf8').match(/^- `[^`]+`$/gm) ?? [] : []
const all = [...new Set([...previous.map((l) => l.slice(3, -1)), ...folders])].sort()
const manifest = `# Kit files in this project

Copied from the HeroUI UI Kit (\`${KIT}\`), commit \`${commit}\`, on ${new Date().toISOString().slice(0, 10)}.
These are your files now: change them freely. To take kit fixes later, diff the kit folders between \`${commit}\` and a newer commit
(\`git diff ${commit}..HEAD -- src/<folder>\` in the kit) and apply what you want. Its CHANGELOG.md says what changed.

Folders:
${all.map((f) => `- \`${f}\``).join('\n')}
`
if (!dry) {
  mkdirSync(join(TARGET, BASE), { recursive: true })
  writeFileSync(join(TARGET, BASE, 'kit.css'), `/* Kit tokens on top of the HeroUI default theme. Import after @heroui/styles. */\n${tokens}`)
  writeFileSync(manifestPath, manifest)
}

const rel = (p) => posix.join(...relative(TARGET, p).split(/[\\/]/))
console.log(`${dry ? 'Would copy' : 'Copied'} ${written} file(s) from ${folders.size} kit folder(s) into ${rel(join(TARGET, BASE))}/:`)
for (const f of [...folders].sort()) console.log(`  ${f}`)
if (kept.length) console.log(`\nKept ${kept.length} existing file(s) (use --force to overwrite):\n  ${kept.join('\n  ')}`)
console.log('\nNext steps in the target project:')
if (missing.length) console.log(`  1. npm i ${missing.join(' ')}`)
else console.log('  1. Packages: all already installed.')
const base = BASE.replace(/\\/g, '/')
console.log(`  2. In your global CSS, after @import "tailwindcss"; and @import "@heroui/styles";, import ${base}/kit.css (e.g. @import "./ui/kit.css"; from src/index.css).`)
console.log('  3. Import what you asked for (paths from the project root; adjust to your file or alias):')
for (const n of names) {
  const u = find(n)
  const exported = [...readFileSync(join(SRC, u.dir, 'component.tsx'), 'utf8').matchAll(/^export function (\w+)/gm)].map((m) => m[1])
  console.log(`     import { ${exported.join(', ')} } from '${posix.join(base, u.dir, 'component')}'`)
}
console.log('  4. Copy usage from the kit demo app: see "Used in the app" in .claude/skills/ui-kit/references/blocks.md and components.md.')
