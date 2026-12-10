import { Button, Checkbox, FieldError, Form, Input, Label, Link, TextField, toast } from '@heroui/react'
import { Envelope, LogoGithub } from '@gravity-ui/icons'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'
import type { BlockDoc } from '../types'
import { AuthLayout, SocialSignIn } from './component'

const Brand = () => (
  <>
    <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-sm text-accent-foreground" aria-hidden>
      A
    </span>
    Acme Console
  </>
)

const SignInForm = () => (
  <Form
    className="flex flex-col gap-4"
    onSubmit={(e) => {
      e.preventDefault()
      toast.success('Signed in (demo)')
    }}
  >
    <TextField name="email" type="email" isRequired defaultValue="mai.tran@acme.io">
      <Label>Email</Label>
      <Input autoComplete="email" />
      <FieldError />
    </TextField>
    <TextField name="password" type="password" isRequired>
      <div className="flex items-center justify-between">
        <Label>Password</Label>
        <Link href="#forgot" className="text-xs">
          Forgot?
        </Link>
      </div>
      <Input autoComplete="current-password" />
      <FieldError />
    </TextField>
    <Checkbox name="remember" defaultSelected>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
        Keep me signed in for 30 days
      </Checkbox.Content>
    </Checkbox>
    <Button type="submit" fullWidth>
      Sign in
    </Button>
  </Form>
)

const frame = 'overflow-hidden rounded-2xl border border-separator'

export const doc: BlockDoc = {
  slug: 'auth-layout',
  name: 'AuthLayout',
  group: 'Forms',
  description: 'The frame of sign-in, sign-up, password reset and verification pages: brand and a corner control, the form in a centered card with the page heading, a footer link, and an optional cover half with a quote or product shot. SocialSignIn adds single sign-on buttons with an "or" divider.',
  covers: ['Tabler sign-in, sign-up, forgot password', 'Tailwind Plus sign-in and registration', 'Sign in (cover) / Sign in (illustration)'],
  builtFrom: ['Card', 'Link', 'Button', 'Separator'],
  props: [
    {
      component: 'AuthLayout',
      rows: [
        { name: 'brand / brandHref', type: 'ReactNode / string', default: 'brandHref: "/"', description: 'Top left, links home.' },
        { name: 'title / subtitle', type: 'string / ReactNode', description: 'The page `h1` and one line under it.' },
        { name: 'children', type: 'ReactNode', description: 'The form.' },
        { name: 'footer / corner', type: 'ReactNode', description: 'Link under the card; theme switch top right.' },
        { name: 'aside / asideLabel', type: 'ReactNode / string', description: 'Cover half on large screens; centered card alone without it.' },
        { name: 'as / fullHeight', type: '"main" | "div" / boolean', default: '"main" / true', description: 'It is the page: the main landmark, full viewport height. Use "div" and false when embedding it.' },
      ],
    },
    {
      component: 'SocialSignIn',
      rows: [
        { name: 'providers', type: '{ id; label; icon? }[]', description: 'Two per row.' },
        { name: 'onSelect / dividerText', type: '(id) => void / string', default: 'dividerText: "or"', description: 'Start the provider flow.' },
      ],
    },
  ],
  a11y: ['The title is the page `h1`; the cover half is a named `aside` and hidden below 1024px.', 'Keep autocomplete attributes on email and password fields so password managers work.'],
  demos: [
    {
      title: 'Cover half with a quote',
      Demo: () => (
        <AuthLayout
          as="div"
          fullHeight={false}
          className={frame}
          brand={<Brand />}
          brandHref="#"
          corner={<ThemeSwitcher variant="toggle" />}
          title="Sign in"
          subtitle="Welcome back to Acme Console."
          footer={
            <>
              No account? <Link href="#sign-up">Create one</Link>
            </>
          }
          aside={
            <>
              <p className="max-w-md text-3xl leading-tight font-semibold">“We cut time-to-acknowledge from 18 to 4 minutes.”</p>
              <p className="text-sm opacity-90">Linh Pham, SRE lead at Globex</p>
            </>
          }
        >
          <SocialSignIn
            providers={[
              { id: 'github', label: 'GitHub', icon: <LogoGithub /> },
              { id: 'email', label: 'Email link', icon: <Envelope /> },
            ]}
            onSelect={(id) => void toast(`Continue with ${id}`)}
          />
          <SignInForm />
        </AuthLayout>
      ),
    },
    {
      title: 'Centered, no cover',
      Demo: () => (
        <AuthLayout as="div" fullHeight={false} className={frame} brand={<Brand />} brandHref="#" title="Reset your password" subtitle="We email you a link that works for 30 minutes." footer={<Link href="#sign-in">Back to sign in</Link>}>
          <Form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              toast('Link sent (demo)')
            }}
          >
            <TextField name="email" type="email" isRequired>
              <Label>Email</Label>
              <Input autoComplete="email" />
              <FieldError />
            </TextField>
            <Button type="submit" fullWidth>
              Send reset link
            </Button>
          </Form>
        </AuthLayout>
      ),
    },
  ],
}
