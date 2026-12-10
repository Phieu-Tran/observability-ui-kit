#!/usr/bin/env node
// Builds the Claude Code plugin in plugin/ from the repo's own skill, so there is one source of truth:
//   .claude/skills/ui-kit/**  →  plugin/skills/ui-kit/**  (with a note for projects outside the kit repo)
//
//   npm run plugin:build      write plugin/skills/ui-kit
//   npm run plugin:check      fail if it is stale (run by npm test)
//
// Install (any machine, any project):  /plugin marketplace add Phieu-Tran/observability-ui-kit
//                                      /plugin install observability-ui-kit@observability-ui-kit
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { KIT, REPO } from './kit-graph.mjs'

const FROM = join(KIT, '.claude/skills/ui-kit')
const TO = join(KIT, 'plugin/skills/ui-kit')

const NOTE = `> **Installed as a plugin.** You are probably not inside the kit repo. The kit's source, demo app and the paths named
> below (\`src/app/pages/...\`, \`src/composites/...\`) live in [${REPO}](https://github.com/${REPO}); read an example there with
> \`gh api repos/${REPO}/contents/<path> -H "Accept: application/vnd.github.raw"\` before copying it.
>
> **Add pieces to this project** with the shadcn CLI, straight from GitHub (no build, no server):
> \`npx shadcn@latest add ${REPO}/<name>\`, e.g. \`${REPO}/data-table\`. Dependencies (other kit pieces, npm packages, the
> chart tokens) come along. Files land in \`src/ui/\` keeping the kit's folders, so their relative imports work. The project
> needs React 19, Tailwind v4, \`@heroui/react\` + \`@heroui/styles\` and a \`components.json\`; then import \`src/ui/kit.css\` after
> \`@heroui/styles\` in the global CSS. The \`/observability-ui-kit:kit-add\` command does all of this. Item names = the slugs in
> references/components.md and blocks.md.
`

/** Every file of the skill, as [relative path, content]; SKILL.md gets the note after its front matter. */
function build() {
  const out = []
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name)
      if (e.isDirectory()) walk(p)
      else {
        let text = readFileSync(p, 'utf8').replace(/\r\n/g, '\n')
        const rel = relative(FROM, p).replace(/\\/g, '/')
        if (rel === 'SKILL.md') {
          const end = text.indexOf('\n---\n', 4) + 5
          text = `${text.slice(0, end)}\n${NOTE}${text.slice(end)}`
        }
        out.push([rel, text])
      }
    }
  }
  walk(FROM)
  return out.sort(([a], [b]) => a.localeCompare(b))
}

const files = build()
if (process.argv.includes('--check')) {
  const stale = files.filter(([rel, text]) => !existsSync(join(TO, rel)) || readFileSync(join(TO, rel), 'utf8').replace(/\r\n/g, '\n') !== text)
  if (stale.length) {
    console.error(`plugin/skills/ui-kit is out of date (${stale.map(([r]) => r).join(', ')}): run npm run plugin:build`)
    process.exit(1)
  }
  console.log(`plugin/skills/ui-kit is up to date (${files.length} files).`)
} else {
  rmSync(TO, { recursive: true, force: true })
  for (const [rel, text] of files) {
    mkdirSync(dirname(join(TO, rel)), { recursive: true })
    writeFileSync(join(TO, rel), text)
  }
  console.log(`Wrote plugin/skills/ui-kit (${files.length} files).`)
}
