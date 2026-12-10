import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

// The usage guide (.claude/skills/ui-kit) is generated from the code. It must be current, and every
// component needs a hand-written "when to use" note, or readers cannot decide what to pick.
describe('usage guide', () => {
  it('is up to date with the components (npm run usage:build)', () => {
    expect(() => execFileSync(process.execPath, ['scripts/build-usage.mjs', '--check'], { stdio: 'pipe' })).not.toThrow()
  })
})
