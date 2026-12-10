#!/usr/bin/env node
// Writes registry.json at the repo root: the kit as a shadcn GitHub registry, one item per block and component.
//
//   npm run registry:build          write registry.json
//   npm run registry:check          fail if registry.json is stale (run by npm test)
//
// Other projects install straight from GitHub, no build or server:  npx shadcn@latest add <owner>/<repo>/<item>
// Files keep the kit's folder layout under src/ui/ (target "~/src/ui/..."), so relative imports between items work.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { KIT, LIBS, needsOf, REPO, shipped, SRC, units } from './kit-graph.mjs'

const BASE = 'src/ui'

const pkg = JSON.parse(readFileSync(join(KIT, 'package.json'), 'utf8'))
const version = (p) => (pkg.dependencies?.[p] ? `${p}@${pkg.dependencies[p]}` : p)
const notes = JSON.parse(readFileSync(join(KIT, 'scripts/usage-notes.json'), 'utf8'))
const blockNotes = JSON.parse(readFileSync(join(KIT, 'scripts/block-notes.json'), 'utf8'))

/** The one-line description from the doc (doc.tsx), else the usage note. */
function describe(u) {
  try {
    const doc = readFileSync(join(SRC, u.dir, 'doc.tsx'), 'utf8')
    // The doc object's own description (two-space indent), not one inside its demo data.
    const body = doc.slice(doc.indexOf('export const doc'))
    const m = body.match(/\n {2}description:\s*\n?\s*(['"`])((?:\\.|(?!\1)[\s\S])*)\1/)
    if (m) return m[2].replace(/\\(['"`])/g, '$1').replace(/\s+/g, ' ').trim()
  } catch {
    /* libs have no doc */
  }
  return (u.kind === 'block' ? blockNotes : notes)[u.slug]?.use ?? ''
}

const nameOf = (dir) => LIBS[dir] ?? units.find((u) => u.dir === dir)?.slug
const file = (path, type) => ({ path: `src/${path}`, type, target: `~/${BASE}/${path}` })

const libs = Object.entries(LIBS).map(([dir, name]) => ({ slug: name, dir, kind: 'lib' }))
const all = [...libs, ...units]
const names = new Set()
for (const u of all) {
  if (names.has(u.slug)) throw new Error(`Two kit folders are both called "${u.slug}"; item names must be unique.`)
  names.add(u.slug)
}

const items = [
  {
    name: 'kit-tokens',
    type: 'registry:file',
    title: 'Kit tokens',
    description: 'The 8-slot chart palette (light and dark) and chart animations, on top of the HeroUI default theme. Import src/ui/kit.css after @heroui/styles.',
    files: [{ path: 'src/styles/kit.css', type: 'registry:file', target: `~/${BASE}/kit.css` }],
  },
  ...all.map((u) => {
    const n = needsOf(u.dir)
    const deps = [...n.folders].map((f) => {
      const name = nameOf(f)
      if (!name) throw new Error(`${u.dir} imports ${f}, which is not a shippable kit folder.`)
      return `${REPO}/${name}`
    })
    const type = u.kind === 'lib' ? 'registry:lib' : u.kind === 'block' ? 'registry:block' : 'registry:component'
    return {
      name: u.slug,
      type,
      title: u.slug.replace(/(^|-)(\w)/g, (_, s, c) => `${s ? ' ' : ''}${c.toUpperCase()}`),
      description: u.kind === 'lib' ? `Shared code for kit components (${u.dir}).` : describe(u),
      dependencies: [...new Set(['@heroui/react', '@heroui/styles', ...n.npm])].sort().map(version),
      registryDependencies: [`${REPO}/kit-tokens`, ...deps.sort()],
      files: shipped(u.dir).map((f) => file(f, type === 'registry:lib' ? 'registry:lib' : 'registry:component')),
      categories: [u.kind === 'block' ? 'block' : u.kind === 'lib' ? 'lib' : u.kind.includes('(') ? u.kind.slice(11, -1) : 'component'],
    }
  }),
]

const registry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'observability-ui-kit',
  homepage: `https://github.com/${REPO}`,
  items,
}
const out = `${JSON.stringify(registry, null, 2)}\n`
const path = join(KIT, 'registry.json')

if (process.argv.includes('--check')) {
  let current = ''
  try {
    current = readFileSync(path, 'utf8')
  } catch {
    /* missing */
  }
  if (current.replace(/\r\n/g, '\n') !== out) {
    console.error('registry.json is out of date: run npm run registry:build')
    process.exit(1)
  }
  console.log(`registry.json is up to date (${items.length} items).`)
} else {
  writeFileSync(path, out)
  console.log(`Wrote registry.json: ${items.length} items (${units.filter((u) => u.kind === 'block').length} blocks, ${units.filter((u) => u.kind !== 'block').length} components, ${libs.length} libs, tokens).`)
}
