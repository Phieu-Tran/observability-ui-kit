// Small fixes applied to HeroUI's documentation examples when `npm run docs:sync` copies them, so the showcase stays
// axe-clean. Each patch fixes the example, never the component, and says why. Run alone to patch the current files:
//   node scripts/heroui-doc-patches.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const PATCHES = [
  {
    why: 'Avatar images in the examples have no alt text; next to a name they are decorative (axe image-alt).',
    test: /<Avatar\.Image(?![^>]*\balt=)/g,
    replace: '<Avatar.Image alt=""',
  },
  {
    why: 'InputOTP examples show a heading but give the field no accessible name (axe label).',
    test: /<InputOTP(?=[\s\n])(?![^>]*aria-label)/g,
    replace: '<InputOTP aria-label="Verification code"',
  },
  {
    why: 'ScrollShadow examples scroll text with nothing focusable inside, so keyboard users cannot scroll them (axe scrollable-region-focusable).',
    test: /<ScrollShadow(?=[\s\n])(?![^>]*tabIndex)/g,
    replace: '<ScrollShadow tabIndex={0}',
  },
]

/** Applies every patch to one example's source. */
export function patchExample(code) {
  return PATCHES.reduce((c, p) => c.replace(p.test, p.replace), code)
}

if (process.argv[1]?.endsWith('heroui-doc-patches.mjs')) {
  const root = 'src/primitives/generated'
  let changed = 0
  for (const dir of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
    for (const f of readdirSync(join(root, dir.name)).filter((x) => x.endsWith('.tsx'))) {
      const p = join(root, dir.name, f)
      const before = readFileSync(p, 'utf8')
      const after = patchExample(before)
      if (after !== before) {
        writeFileSync(p, after)
        changed++
      }
    }
  }
  console.log(`patched ${changed} example files`)
}
