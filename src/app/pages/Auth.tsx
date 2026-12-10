import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Avatar, Button, Checkbox, Description, FieldError, Form, Input, InputOTP, Label, Link, TextField, toast } from '@heroui/react'
import { Bell, CircleCheck, Envelope, Lock, LogoGithub, Persons } from '@gravity-ui/icons'
import { AuthLayout, SocialSignIn } from '../../blocks/auth-layout/component'
import { PasswordStrength } from '../../composites/password-strength/component'
import { Shape } from '../../composites/shape/component'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'
import { users } from '../data/people'

/** Acme's auth pages: the AuthLayout block with the brand, theme switch and a customer quote. */
function AuthFrame({ title, subtitle, children, footer, aside, asideLabel = 'About Acme Console' }: { title: string; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode; aside?: ReactNode | false; asideLabel?: string }) {
  return (
    <AuthLayout
      brand={
        <>
          <span className="flex size-7 items-center justify-center rounded-lg bg-accent text-sm text-accent-foreground">A</span>
          Acme Console
        </>
      }
      corner={<ThemeSwitcher variant="toggle" />}
      title={title}
      subtitle={subtitle}
      footer={footer}
      asideLabel={asideLabel}
      aside={
        aside === false ? undefined : (aside ?? (
          <>
            <p className="max-w-md text-3xl leading-tight font-semibold">“We cut time-to-acknowledge from 18 to 4 minutes.”</p>
            <p className="text-sm opacity-90">Linh Pham, SRE lead at Globex</p>
          </>
        ))
      }
    >
      {children}
    </AuthLayout>
  )
}

function SocialButtons() {
  return (
    <SocialSignIn
      providers={[
        { id: 'github', label: 'GitHub', icon: <LogoGithub /> },
        { id: 'email', label: 'Email link', icon: <Envelope /> },
      ]}
      onSelect={(id) => toast(id === 'github' ? 'GitHub sign-in is not wired in the demo' : 'Magic link sent (demo)')}
    />
  )
}

function SignInForm() {
  const navigate = useNavigate()
  return (
    <>
      <SocialButtons />
      <Form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          navigate('/two-factor')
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
            <Link href="/forgot-password" className="text-xs">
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
    </>
  )
}

const signInFooter = (
  <>
    No account? <Link href="/sign-up">Create one</Link> · <Link href="/sign-in/magic-link">Email me a link</Link>
  </>
)

export function SignIn() {
  return (
    <AuthFrame title="Sign in" subtitle="Welcome back to Acme Console." footer={signInFooter}>
      <SignInForm />
    </AuthFrame>
  )
}

/** The illustration half: alert → incident → resolved, drawn with Shape tiles instead of an image. */
function IncidentIllustration() {
  const steps = [
    { icon: <Bell />, tone: 'danger' as const, title: 'p95 latency above 500 ms', meta: 'checkout · 02:14' },
    { icon: <Persons />, tone: 'warning' as const, title: 'Linh acknowledged', meta: '3 minutes later' },
    { icon: <CircleCheck />, tone: 'success' as const, title: 'Resolved, postmortem drafted', meta: '26 minutes total' },
  ]
  return (
    <div className="flex max-w-md flex-col gap-6">
      <ol className="flex flex-col gap-3" aria-label="An incident in Acme Console">
        {steps.map((st, i) => (
          <li key={st.title} className={`flex items-center gap-3 rounded-2xl bg-surface p-3 text-foreground shadow-lg ${i === 1 ? 'ml-8' : i === 2 ? 'ml-16' : ''}`}>
            <Shape color={st.tone} shape="circle">
              {st.icon}
            </Shape>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{st.title}</span>
              <span className="text-xs text-muted">{st.meta}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="text-2xl leading-tight font-semibold">From the first alert to the postmortem, in one place.</p>
    </div>
  )
}

/** Sign in with an illustration instead of a quote on the cover half. */
export function SignInIllustration() {
  return (
    <AuthFrame title="Sign in" subtitle="Welcome back to Acme Console." footer={signInFooter} aside={<IncidentIllustration />} asideLabel="What Acme Console does">
      <SignInForm />
    </AuthFrame>
  )
}

/** Passwordless sign in: ask for the address, then say where the link went and offer a resend after 30 s. */
export function MagicLink() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [wait, setWait] = useState(0)
  useEffect(() => {
    if (!wait) return
    const t = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(t)
  }, [wait])
  return (
    <AuthFrame
      title={sentTo ? 'Check your email' : 'Sign in with a link'}
      subtitle={sentTo ? <>We sent a sign-in link to <strong className="text-foreground">{sentTo}</strong>. It works once, for 15 minutes.</> : 'No password needed. We email you a one-time link.'}
      footer={<Link href="/sign-in">Sign in with a password</Link>}
      aside={false}
    >
      {sentTo ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3" role="status">
            <Shape color="accent" shape="circle">
              <Envelope />
            </Shape>
            <p className="text-sm">Open it on this device to land straight in your workspace.</p>
          </div>
          <Button variant="secondary" fullWidth isDisabled={wait > 0} onPress={() => {
            toast('Link sent again')
            setWait(30)
          }}>
            {wait > 0 ? `Resend in ${wait} s` : 'Resend link'}
          </Button>
          <Button variant="tertiary" fullWidth onPress={() => setSentTo(null)}>
            Use another address
          </Button>
        </div>
      ) : (
        <Form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            setSentTo(String(new FormData(e.currentTarget).get('email')))
            setWait(30)
          }}
        >
          <TextField name="email" type="email" isRequired>
            <Label>Work email</Label>
            <Input autoComplete="email" placeholder="you@company.com" />
            <FieldError />
          </TextField>
          <Button type="submit" fullWidth>
            Email me a link
          </Button>
        </Form>
      )}
    </AuthFrame>
  )
}

/** After sign-up: confirm the address with the 6-digit code we emailed. */
export function VerifyEmail() {
  const navigate = useNavigate()
  const [error, setError] = useState(false)
  return (
    <AuthFrame
      title="Verify your email"
      subtitle={<>Enter the 6-digit code we sent to <strong className="text-foreground">mai.tran@acme.io</strong>.</>}
      footer={<>Wrong address? <Link href="/sign-up">Change it</Link></>}
      aside={false}
    >
      <InputOTP
        maxLength={6}
        aria-label="Email verification code"
        isInvalid={error}
        onComplete={(v) => {
          if (v === '000000') return setError(true)
          toast.success('Email verified')
          navigate('/onboarding')
        }}
        onChange={() => setError(false)}
      >
        <InputOTP.Group>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <InputOTP.Slot key={i} index={i} />
          ))}
        </InputOTP.Group>
      </InputOTP>
      {error ? <p className="text-sm text-danger">That code is not valid or has expired.</p> : <p className="text-xs text-muted">The code expires in 10 minutes. Any 6 digits work in the demo, except 000000.</p>}
      <Button variant="secondary" fullWidth onPress={() => toast('A new code is on its way')}>
        Send a new code
      </Button>
    </AuthFrame>
  )
}

/** Lock screen: the session is still open; only the password is asked again. */
export function LockScreen() {
  const navigate = useNavigate()
  const me = users[0]
  return (
    <AuthFrame title="Your session is locked" subtitle="Locked after 15 minutes without activity." footer={<>Not you? <Link href="/sign-in">Sign in as someone else</Link></>} aside={false}>
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          <Avatar.Fallback>{me.initials}</Avatar.Fallback>
        </Avatar>
        <span className="flex min-w-0 flex-col">
          <span className="font-medium">{me.name}</span>
          <span className="truncate text-sm text-muted">{me.email}</span>
        </span>
      </div>
      <Form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          toast.success('Unlocked')
          navigate('/')
        }}
      >
        {/* Lets password managers match the saved login. */}
        <input type="hidden" name="username" autoComplete="username" value={me.email} />
        <TextField name="password" type="password" isRequired autoFocus>
          <Label>Password</Label>
          <Input autoComplete="current-password" />
          <FieldError />
        </TextField>
        <Button type="submit" fullWidth>
          <Lock />
          Unlock
        </Button>
      </Form>
    </AuthFrame>
  )
}

export function SignUp() {
  const navigate = useNavigate()
  return (
    <AuthFrame title="Create your workspace" subtitle="Free for 14 days. No card needed." footer={<>Already have an account? <Link href="/sign-in">Sign in</Link></>}>
      <SocialButtons />
      <Form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          toast.success('Workspace created')
          navigate('/')
        }}
      >
        <TextField name="name" isRequired>
          <Label>Full name</Label>
          <Input autoComplete="name" />
          <FieldError />
        </TextField>
        <TextField name="email" type="email" isRequired>
          <Label>Work email</Label>
          <Input autoComplete="email" />
          <FieldError />
        </TextField>
        <PasswordStrength isRequired />
        <Checkbox name="terms" isRequired>
          <Checkbox.Content>
            <Checkbox.Control>
              <Checkbox.Indicator />
            </Checkbox.Control>
            <span>
              I agree to the <Link href="/changelog">terms of service</Link>
            </span>
          </Checkbox.Content>
        </Checkbox>
        <Button type="submit" fullWidth>
          Create workspace
        </Button>
      </Form>
    </AuthFrame>
  )
}

export function ForgotPassword() {
  const [sent, setSent] = useState(false)
  return (
    <AuthFrame title="Reset your password" subtitle="We email you a link that works for 30 minutes." footer={<Link href="/sign-in">Back to sign in</Link>}>
      {sent ? (
        <p className="text-sm">
          Check your inbox. If an account exists for that address, the link is on its way.
        </p>
      ) : (
        <Form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            setSent(true)
          }}
        >
          <TextField name="email" type="email" isRequired>
            <Label>Email</Label>
            <Input autoComplete="email" />
            <Description>The address you sign in with.</Description>
            <FieldError />
          </TextField>
          <Button type="submit" fullWidth>
            Send reset link
          </Button>
        </Form>
      )}
    </AuthFrame>
  )
}

export function TwoFactor() {
  const navigate = useNavigate()
  const [error, setError] = useState(false)
  return (
    <AuthFrame title="Two-step verification" subtitle="Enter the 6-digit code from your authenticator app." footer={<Link href="/sign-in">Use another account</Link>}>
      <InputOTP
        maxLength={6}
        aria-label="Verification code"
        isInvalid={error}
        onComplete={(v) => {
          if (v === '000000') return setError(true)
          toast.success('Signed in')
          navigate('/')
        }}
        onChange={() => setError(false)}
      >
        <InputOTP.Group>
          {[0, 1, 2].map((i) => (
            <InputOTP.Slot key={i} index={i} />
          ))}
        </InputOTP.Group>
        <InputOTP.Separator />
        <InputOTP.Group>
          {[3, 4, 5].map((i) => (
            <InputOTP.Slot key={i} index={i} />
          ))}
        </InputOTP.Group>
      </InputOTP>
      {error ? <p className="text-sm text-danger">That code is not valid. Try again.</p> : <p className="text-xs text-muted">Any 6 digits work in the demo, except 000000.</p>}
    </AuthFrame>
  )
}
