import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Checkbox, Description, FieldError, Form, Input, InputOTP, Label, Link, TextField, toast } from '@heroui/react'
import { LogoGithub, Envelope } from '@gravity-ui/icons'
import { AuthLayout, SocialSignIn } from '../../blocks/auth-layout/component'
import { PasswordStrength } from '../../composites/password-strength/component'
import { ThemeSwitcher } from '../../composites/theme-switcher/component'

/** Acme's auth pages: the AuthLayout block with the brand, theme switch and a customer quote. */
function AuthFrame({ title, subtitle, children, footer }: { title: string; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode }) {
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
      asideLabel="About Acme Console"
      aside={
        <>
          <p className="max-w-md text-3xl leading-tight font-semibold">“We cut time-to-acknowledge from 18 to 4 minutes.”</p>
          <p className="text-sm opacity-90">Linh Pham, SRE lead at Globex</p>
        </>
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

export function SignIn() {
  const navigate = useNavigate()
  return (
    <AuthFrame title="Sign in" subtitle="Welcome back to Acme Console." footer={<>No account? <Link href="/sign-up">Create one</Link></>}>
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
