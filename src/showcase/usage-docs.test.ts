import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// The usage guide (.claude/skills/ui-kit) is generated from the code. It must be current, and every
// component needs a hand-written "when to use" note, or readers cannot decide what to pick.
describe('usage guide', () => {
  it('is up to date with the components (npm run usage:build)', () => {
    expect(() => execFileSync(process.execPath, ['scripts/build-usage.mjs', '--check'], { stdio: 'pipe' })).not.toThrow()
  })
})

// kit:add copies a block with every kit folder it needs; a dry run shows the plan without writing.
describe('kit:add', () => {
  it('resolves a block to all the kit folders it imports', () => {
    const dir = mkdtempSync(join(tmpdir(), 'kit-add-'))
    try {
      writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 't', dependencies: { react: '*', '@heroui/react': '*' } }))
      const out = execFileSync(process.execPath, ['scripts/kit-add.mjs', 'stats-row', '--to', dir, '--dry-run'], { encoding: 'utf8' })
      for (const folder of ['blocks/stats-row', 'composites/shape', 'composites/sparkline', 'composites/trending', 'composites/_chart']) expect(out).toContain(folder)
      expect(out).toContain('npm i')
      expect(out).toContain('recharts@')
      expect(out).not.toContain('doc.tsx')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

// registry.json (shadcn) and plugin/ (Claude Code) are generated too: they must match the code and the skill.
describe('distribution', () => {
  it('registry.json is up to date (npm run registry:build)', () => {
    expect(() => execFileSync(process.execPath, ['scripts/build-registry.mjs', '--check'], { stdio: 'pipe' })).not.toThrow()
  })
  it('the plugin carries the current skill (npm run plugin:build)', () => {
    expect(() => execFileSync(process.execPath, ['scripts/build-plugin.mjs', '--check'], { stdio: 'pipe' })).not.toThrow()
  })
})
