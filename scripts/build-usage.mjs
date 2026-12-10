#!/usr/bin/env node
// Builds the kit's usage reference from the source, so the guide cannot drift from the code:
//   .claude/skills/ui-kit/references/components.md   (layer 2: when to use, when not, deps, which blocks and pages use it)
//   .claude/skills/ui-kit/references/blocks.md       (layer 3: the same for blocks)
//   llms.txt                                          (a compact map for AI tools)
// Judgement (use / avoid / alternative) is hand-written in scripts/usage-notes.json and scripts/block-notes.json.
// Run: npm run usage:build   ·   Check only (CI / tests): npm run usage:check
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
const check = process.argv.includes('--check')
const read = (p) => readFileSync(join(ROOT, p), 'utf8')
const dirs = (p) => (existsSync(join(ROOT, p)) ? readdirSync(join(ROOT, p), { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('_')).map((d) => d.name) : [])
const walk = (p) =>
  readdirSync(join(ROOT, p), { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(p, d.name)) : /\.tsx?$/.test(d.name) && !/\.test\./.test(d.name) ? [join(p, d.name).replace(/\\/g, '/')] : []))

const pick = (src, key) => src.match(new RegExp(`${key}:\\s*'((?:[^'\\\\]|\\\\.)*)'`))?.[1]?.replace(/\\'/g, "'")
const pickList = (src, key) => [...(src.match(new RegExp(`${key}:\\s*\\[([^\\]]*)\\]`))?.[1] ?? '').matchAll(/'((?:[^'\\\\]|\\\\.)*)'/g)].map((m) => m[1])

const withDoc = (list) => list.filter((i) => existsSync(join(ROOT, i.dir, 'doc.tsx')))
const components = withDoc([
  ...dirs('src/composites').map((slug) => ({ slug, dir: `src/composites/${slug}` })),
  ...dirs('src/domains').flatMap((d) => dirs(`src/domains/${d}`).map((slug) => ({ slug, dir: `src/domains/${d}/${slug}` }))),
])
const blocks = withDoc(dirs('src/blocks').map((slug) => ({ slug, dir: `src/blocks/${slug}` })))

// Routes: App.tsx maps page components to paths.
const app = read('src/App.tsx')
const pageFile = Object.fromEntries([...app.matchAll(/import \{([^}]+)\} from '\.\/(app\/pages\/[^']+)'/g)].flatMap((m) => m[1].split(',').map((n) => [n.trim(), `src/${m[2]}.tsx`])))
const routesOf = {}
for (const m of app.matchAll(/<Route path="([^"]+)" element=\{<(\w+)/g)) (routesOf[pageFile[m[2]]] ??= []).push(m[1])

// Import graph over the app and the blocks (block components only, not their demos).
const files = [...walk('src/app'), ...blocks.map((b) => `${b.dir}/component.tsx`)].map((f) => ({ f, src: read(f) }))
const needle = (f) => (f.endsWith('/component.tsx') ? `${f.replace(/^src\//, '').replace(/\.tsx$/, '')}'` : `/${f.split('/').pop().replace(/\.tsx?$/, '')}'`)
const importers = (f) => files.filter((a) => a.f !== f && a.src.includes(needle(f))).map((a) => a.f)
const isPage = (f) => f.includes('/app/pages/')

/** Pages that use a component or block, directly or through layouts, app helpers and blocks; and the blocks on the way. */
function usage(file) {
  const seen = new Set()
  const pages = new Set()
  const viaBlocks = new Set()
  let frontier = importers(file)
  for (let depth = 0; depth < 4 && frontier.length; depth++) {
    const next = []
    for (const f of frontier) {
      if (seen.has(f)) continue
      seen.add(f)
      if (isPage(f)) pages.add(f)
      else {
        if (f.startsWith('src/blocks/')) viaBlocks.add(f.split('/')[2])
        next.push(...importers(f))
      }
    }
    frontier = next
  }
  return { pages: [...pages].sort().map((p) => ({ file: p, routes: routesOf[p] ?? [] })), viaBlocks: [...viaBlocks].sort() }
}

const npmDeps = (src) => [...new Set([...src.matchAll(/from '([^.'][^']*)'/g)].map((m) => m[1]).filter((d) => !d.startsWith('react') && d !== '@heroui/react'))]
const kitDeps = (src) => [...new Set([...src.matchAll(/from '(\.\.?\/[^']+)'/g)].map((m) => m[1].replace(/^(\.\.\/)+/, '').replace(/\/component$/, '')))]

const problems = []
function describe(items, notesFile) {
  const notes = JSON.parse(read(notesFile))
  for (const slug of Object.keys(notes)) if (slug !== '_' && !items.some((i) => i.slug === slug)) problems.push(`${slug}: in ${notesFile} but no folder with a doc.tsx`)
  return items.map((item) => {
    // Only the exported doc object, not demo data above it that may also have name: or covers: keys.
    const docAll = read(`${item.dir}/doc.tsx`)
    const doc = docAll.slice(docAll.indexOf('export const doc'))
    const comp = read(`${item.dir}/component.tsx`)
    const n = notes[item.slug]
    if (!n) problems.push(`${item.slug}: no entry in ${notesFile}`)
    return {
      ...item,
      name: pick(doc, 'name') ?? item.slug,
      group: pick(doc, 'group') ?? '',
      description: pick(doc, 'description') ?? '',
      covers: pickList(doc, 'covers'),
      builtFrom: pickList(doc, 'builtFrom'),
      npm: npmDeps(comp),
      kit: kitDeps(comp),
      use: usage(`${item.dir}/component.tsx`),
      note: n ?? {},
    }
  })
}

const compRows = describe(components, 'scripts/usage-notes.json')
const blockRows = describe(blocks, 'scripts/block-notes.json')
const blockName = Object.fromEntries(blockRows.map((b) => [b.slug, b.name]))

const pagesLine = (pages) => {
  if (!pages.length) return 'not yet (see the demos in doc.tsx)'
  const shown = pages.slice(0, 6).map((u) => `\`${u.file}\`${u.routes.length ? ` (${u.routes.join(', ')})` : ''}`)
  return shown.join(', ') + (pages.length > 6 ? `, and ${pages.length - 6} more pages` : '')
}

const entry = (r, kind) =>
  [
    `### ${r.name}`,
    '',
    `\`${r.dir}/component.tsx\` · import from \`@/${r.dir.replace(/^src\//, '')}/component\``,
    '',
    r.description,
    '',
    `- **Use when:** ${r.note.use ?? '—'}`,
    r.note.avoid ? `- **Don't use when:** ${r.note.avoid}` : null,
    r.note.alternative ? `- **Instead / related:** ${r.note.alternative}` : null,
    r.covers.length ? `- **Replaces:** ${r.covers.join(', ')}` : null,
    `- **Built from:** ${r.builtFrom.join(', ')}`,
    `- **Needs:** ${[...r.npm.map((d) => `\`${d}\``), ...r.kit.map((d) => `kit \`${d}\``)].join(', ') || 'only HeroUI'}`,
    kind === 'component' && r.use.viaBlocks.length ? `- **Used by blocks:** ${r.use.viaBlocks.map((s) => blockName[s] ?? s).join(', ')}` : null,
    `- **Used in the app:** ${pagesLine(r.use.pages)}`,
    '',
  ].filter((l) => l !== null)

/** Short contents list: GitHub-style anchors for each group, names inline. Long reference files need one. */
const anchor = (t) => t.toLowerCase().replace(/[^a-z0-9 -]/g, '').trim().replace(/\s+/g, '-')
const contents = (rows, groups) => [
  '## Contents',
  '',
  ...groups.filter((g) => rows.some((r) => r.group === g)).map((g) => `- [${g}](#${anchor(g)}): ${rows.filter((r) => r.group === g).map((r) => r.name).sort().join(', ')}`),
  '',
]

const section = (rows, groups, kind) =>
  groups.flatMap((g) => {
    const list = rows.filter((r) => r.group === g).sort((a, b) => a.name.localeCompare(b.name))
    return list.length ? [`## ${g}`, '', ...list.flatMap((r) => entry(r, kind))] : []
  })

const header = '<!-- Generated by scripts/build-usage.mjs from the code and the notes files in scripts/. Do not edit by hand. -->'

const componentsMd = [
  header,
  '# Component reference',
  '',
  `${compRows.length} layer-2 components. For each: what it is for, when to use it, when not (and what to use instead), what it needs, which blocks build on it, and where the demo app uses it (copy from there).`,
  '',
  ...contents(compRows, ['Layout', 'Data display', 'Charts', 'Inputs & feedback', 'Observability']),
  '## Technology map',
  '',
  'Which components a package upgrade or replacement touches (every component also uses `@heroui/react` and React). Blocks reach these packages only through components. See references/upgrade.md.',
  '',
  '| Package | Components |',
  '|---|---|',
  ...[...new Set(compRows.flatMap((r) => r.npm))].sort().map((pkg) => `| \`${pkg}\` | ${compRows.filter((r) => r.npm.includes(pkg)).map((r) => r.name).sort().join(', ')} |`),
  '',
  ...section(compRows, ['Layout', 'Data display', 'Charts', 'Inputs & feedback', 'Observability'], 'component'),
].join('\n')

const blocksMd = [
  header,
  '# Block reference',
  '',
  `${blockRows.length} layer-3 blocks: page sections composed from HeroUI and kit components. A block takes its data through props and reports actions through callbacks; it never fetches, routes or reads app state, so it can be copied into another project as is. Start a new page from the closest page in references/recipes.md, then assemble it from these. To use blocks in another project, run \`npm run kit:add -- <slug...> --to <project>\` in the kit (see references/adopt.md).`,
  '',
  ...contents(blockRows, ['Page frame', 'Data', 'Forms', 'Commerce', 'Content', 'Marketing', 'Notices']),
  ...section(blockRows, ['Page frame', 'Data', 'Forms', 'Commerce', 'Content', 'Marketing', 'Notices'], 'block'),
].join('\n')

const llms = [
  '# Observability UI Kit',
  '',
  '> A general-purpose UI kit built only from HeroUI v3 (default theme), in four layers: HeroUI primitives, kit components (composites and domain packs), blocks (page sections), templates (pages). A demo app (Acme Console) shows every piece inside a real feature.',
  '',
  '## Guides',
  '- [Skill: how to use and extend the kit](.claude/skills/ui-kit/SKILL.md)',
  '- [Choosing pieces by feature](.claude/skills/ui-kit/references/recipes.md)',
  '- [Component reference](.claude/skills/ui-kit/references/components.md) · [Block reference](.claude/skills/ui-kit/references/blocks.md)',
  '- [Bringing the kit into another project](.claude/skills/ui-kit/references/adopt.md)',
  '- [Adding or changing a component or block](.claude/skills/ui-kit/references/extend.md)',
  '- [Upgrading packages and replacing technology](.claude/skills/ui-kit/references/upgrade.md) · [Changelog](CHANGELOG.md)',
  '- [Design rules](DESIGN.md) · [Agent rules](CLAUDE.md)',
  '',
  '## Blocks',
  ...[...blockRows].sort((a, b) => a.name.localeCompare(b.name)).map((r) => `- [${r.name}](${r.dir}/component.tsx): ${r.note.use ?? r.description}`),
  '',
  '## Components',
  ...[...compRows].sort((a, b) => a.name.localeCompare(b.name)).map((r) => `- [${r.name}](${r.dir}/component.tsx): ${r.note.use ?? r.description}`),
  '',
  '## HeroUI primitives',
  '- Official docs for the installed version: node_modules/@heroui/react/docs/components/*.md',
  '',
].join('\n')

const outputs = { '.claude/skills/ui-kit/references/components.md': componentsMd, '.claude/skills/ui-kit/references/blocks.md': blocksMd, 'llms.txt': llms }
const summary = `${compRows.length} components, ${blockRows.length} blocks`
if (check) {
  for (const [p, body] of Object.entries(outputs)) if (!existsSync(join(ROOT, p)) || read(p).replace(/\r\n/g, '\n') !== body) problems.push(`${p} is out of date: run npm run usage:build`)
  if (problems.length) {
    console.error(problems.join('\n'))
    process.exit(1)
  }
  console.log(`usage docs up to date (${summary})`)
} else {
  if (problems.length) console.warn(problems.join('\n'))
  for (const [p, body] of Object.entries(outputs)) writeFileSync(join(ROOT, p), body)
  console.log(`wrote ${Object.keys(outputs).join(', ')} (${summary})`)
}
