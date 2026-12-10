import { Button, Link } from '@heroui/react'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'
import type { BlockDoc } from '../types'
import { Navbar } from './component'

const Logo = () => (
  <>
    <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-foreground" aria-hidden>
      A
    </span>
    Acme
  </>
)

const LINKS = [
  { href: '#product', label: 'Product' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#docs', label: 'Docs' },
  { href: '#changelog', label: 'Changelog' },
]

export const doc: BlockDoc = {
  slug: 'navbar',
  name: 'Navbar',
  group: 'Page frame',
  description: 'Top bar for public pages: brand, primary links with the current page marked, and actions. On phones the links fold into a menu button.',
  covers: ['Tailwind Plus navbars', 'Tabler navbar', 'AntD Layout.Header'],
  builtFrom: ['Link', 'Button'],
  props: [
    {
      component: 'Navbar',
      rows: [
        { name: 'brand', type: 'ReactNode', description: 'Logo and name; links to `brandHref`.' },
        { name: 'brandHref', type: 'string', default: '"/"', description: 'Where the brand goes.' },
        { name: 'links', type: '{ label: string; href: string }[]', description: 'Primary destinations; keep to 3–6.' },
        { name: 'current', type: 'string', description: 'href of the shown page; marked `aria-current="page"`.' },
        { name: 'actions', type: 'ReactNode', description: 'Theme switch, sign in, main call to action. Always visible.' },
        { name: 'skipTo', type: 'string', description: 'Id of `main`; adds a skip link that appears on focus.' },
        { name: 'sticky', type: 'boolean', default: 'true', description: 'Stays at the top with a blurred background.' },
      ],
    },
  ],
  a11y: [
    'Links sit in a named `nav` landmark; the current page has `aria-current="page"`.',
    'The phone menu button reports `aria-expanded` and controls the menu by id; choosing a link closes it.',
    'With `skipTo`, the first Tab stop is a "Skip to content" link.',
  ],
  demos: [
    {
      title: 'Marketing site',
      Demo: () => (
        <Navbar
          sticky={false}
          brand={<Logo />}
          brandHref="#"
          links={LINKS}
          current="#pricing"
          actions={
            <>
              <ThemeSwitcher variant="toggle" />
              <Link href="#sign-in" className="hidden px-2 text-sm sm:inline">
                Sign in
              </Link>
              <Button size="sm">Start free</Button>
            </>
          }
        />
      ),
    },
    {
      title: 'Brand and one action',
      description: 'Docs or a status page: no links, so no phone menu either.',
      Demo: () => <Navbar sticky={false} brand={<Logo />} brandHref="#" links={[]} actions={<Button size="sm" variant="secondary">Subscribe to updates</Button>} />,
    },
  ],
}
