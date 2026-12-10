// Generates showcase data for every HeroUI component from the docs shipped
// inside node_modules/@heroui/react/docs/components (always the installed version).
//
//   node scripts/extract-heroui-docs.mjs
//
// Output: src/primitives/generated/<slug>/<nn>-<example>.tsx  (verbatim example code)
//         src/primitives/generated/registry.json                (metadata, API tables)
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { patchExample } from './heroui-doc-patches.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const pkgDir = dirname(require.resolve('@heroui/react/package.json'))
const docsDir = join(pkgDir, 'docs', 'components')
const outDir = join(root, 'src', 'primitives', 'generated')
const version = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8')).version

// Category of each component, following HeroUI's own component index.
const CATEGORY = {
  Buttons: ['button', 'button-group', 'close-button', 'toggle-button', 'toggle-button-group'],
  Forms: ['checkbox', 'checkbox-group', 'description', 'error-message', 'field-error', 'fieldset', 'form', 'input', 'input-group', 'input-otp', 'label', 'number-field', 'radio-group', 'search-field', 'text-area', 'text-field'],
  'Date & Time': ['calendar', 'date-field', 'date-picker', 'date-range-picker', 'range-calendar', 'time-field'],
  Navigation: ['accordion', 'breadcrumbs', 'disclosure', 'disclosure-group', 'link', 'pagination', 'tabs'],
  Overlays: ['alert-dialog', 'drawer', 'modal', 'popover', 'sheet', 'toast', 'tooltip'],
  Collections: ['dropdown', 'list-box', 'tag-group'],
  Controls: ['slider', 'switch'],
  Feedback: ['alert', 'meter', 'progress-bar', 'progress-circle', 'skeleton', 'spinner'],
  Layout: ['card', 'separator', 'surface', 'toolbar'],
  Media: ['avatar', 'avatar-group'],
  Pickers: ['autocomplete', 'combo-box', 'select'],
  Typography: ['kbd', 'typography'],
  'Data Display': ['badge', 'chip', 'table'],
  Utilities: ['scroll-shadow'],
  Colors: ['color-area', 'color-field', 'color-picker', 'color-slider', 'color-swatch', 'color-swatch-picker'],
}
const categoryOf = Object.fromEntries(Object.entries(CATEGORY).flatMap(([c, list]) => list.map((s) => [s, c])))

// Examples that only work inside other frameworks or need packages outside the kit.
const SKIP_IMPORTS = [/from ["']next\//, /from ["']m3-ripple["']/]

const kebab = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function sections(md, level) {
  const marker = '#'.repeat(level) + ' '
  const out = []
  let cur = null
  let inFence = false
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) inFence = !inFence
    if (!inFence && line.startsWith(marker)) {
      cur = { title: line.slice(marker.length).replace(/\s*\[!toc\]\s*$/, '').trim(), body: [] }
      out.push(cur)
    } else if (cur) cur.body.push(line)
  }
  return out.map((s) => ({ title: s.title, body: s.body.join('\n') }))
}

function codeBlocks(text, lang = 'tsx') {
  const re = new RegExp('```' + lang + '[^\\n]*\\n([\\s\\S]*?)```', 'g')
  return [...text.matchAll(re)].map((m) => m[1])
}

function exportName(code) {
  let m = code.match(/export\s+default\s+function\s+(\w+)/)
  if (m) return { name: m[1], isDefault: true }
  m = code.match(/export\s+function\s+(\w+)/) || code.match(/export\s+const\s+(\w+)\s*=/)
  return m ? { name: m[1], isDefault: false } : null
}

function parseTables(text) {
  // API Reference: "### Name" followed by a markdown table.
  return sections(text, 3)
    .map((s) => {
      const rows = s.body
        .split('\n')
        .filter((l) => l.trim().startsWith('|'))
        .map((l) =>
          l
            .trim()
            .replace(/^\||\|$/g, '')
            .split(/(?<!\\)\|/)
            .map((c) => c.trim().replace(/\\\|/g, '|')),
        )
      if (rows.length < 2) return null
      const [head, , ...body] = rows
      const intro = s.body.split('\n').filter((l) => l.trim() && !l.trim().startsWith('|')).join(' ').trim()
      return { name: s.title, intro, head, rows: body }
    })
    .filter(Boolean)
}

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

const registry = []
let exampleCount = 0
let skipped = 0

for (const file of readdirSync(docsDir).filter((f) => f.endsWith('.md')).sort()) {
  const slug = file.replace(/\.md$/, '')
  const md = readFileSync(join(docsDir, file), 'utf8')
  const title = md.match(/^# (.+)$/m)?.[1].trim() ?? slug
  const description = md.match(/^> (.+)$/m)?.[1].trim() ?? ''
  const meta = Object.fromEntries(
    [...md.matchAll(/^- (Docs|Source|Styles|React Aria): (.+)$/gm)].map((m) => [m[1], m[2].replace(/`/g, '').trim()]),
  )
  const top = sections(md, 2)
  const get = (t) => top.find((s) => s.title === t)?.body ?? ''

  const groups = [
    { label: 'Usage', items: [{ title: 'Usage', body: get('Usage') }] },
    { label: 'Examples', items: [...sections(get('Examples'), 3), ...sections(get('Advanced Examples'), 3)] },
    { label: 'Customization', items: sections(get('Customization'), 3) },
  ]

  const examples = []
  const dir = join(outDir, slug)
  mkdirSync(dir, { recursive: true })
  for (const g of groups) {
    for (const item of g.items) {
      codeBlocks(item.body).forEach((code, i) => {
        const exp = exportName(code)
        if (!exp) return
        // Fragments without imports are illustrations, not runnable examples.
        if (!/^import /m.test(code)) {
          skipped++
          return
        }
        if (SKIP_IMPORTS.some((re) => re.test(code))) {
          skipped++
          return
        }
        const n = String(examples.length + 1).padStart(2, '0')
        const fname = `${n}-${kebab(item.title) || 'example'}${i ? `-${i + 1}` : ''}.tsx`
        writeFileSync(join(dir, fname), patchExample(code.replace(/^["']use client["'];?\s*\n/, '')))
        examples.push({
          id: fname.replace(/\.tsx$/, ''),
          group: g.label,
          title: item.title,
          file: `${slug}/${fname}`,
          exportName: exp.name,
          isDefault: exp.isDefault,
        })
      })
    }
  }
  exampleCount += examples.length

  registry.push({
    slug,
    title,
    description,
    category: categoryOf[slug] ?? 'Other',
    docsUrl: meta.Docs,
    sourceUrl: meta.Source,
    stylesPath: meta.Styles,
    ariaUrl: meta['React Aria'],
    anatomy: codeBlocks(get('Anatomy'))[0] ?? null,
    accessibility: get('Accessibility').trim() || null,
    api: parseTables(get('API Reference')),
    examples,
  })
}

writeFileSync(
  join(outDir, 'registry.json'),
  JSON.stringify({ heroui: version, generatedFrom: 'node_modules/@heroui/react/docs/components', components: registry }, null, 1),
)
console.log(`HeroUI ${version}: ${registry.length} components, ${exampleCount} examples written, ${skipped} skipped (framework-only imports or fragments)`)
