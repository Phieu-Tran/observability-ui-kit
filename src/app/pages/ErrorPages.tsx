import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Link } from '@heroui/react'
import { Result } from '../../composites/result/component'

function Frame({ children }: { children: ReactNode }) {
  return <main className="flex min-h-screen items-center justify-center bg-background p-6">{children}</main>
}

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <Frame>
      <Result status="404" description="The page you are looking for was moved or never existed." actions={<><Button onPress={() => history.back()} variant="secondary">Go back</Button><Button onPress={() => navigate('/')}>Dashboard</Button></>} />
    </Frame>
  )
}

export function ServerErrorPage() {
  return (
    <Frame>
      <Result status="500" description="Something broke on our side. The on-call engineer has been paged." actions={<Button onPress={() => location.reload()}>Try again</Button>} />
    </Frame>
  )
}

export function MaintenancePage() {
  return (
    <Frame>
      <Result status="warning" title="Scheduled maintenance" description="Acme Console is being upgraded. We will be back by 04:00 UTC. Your monitors keep running." actions={<Link href="/status">See status page</Link>} />
    </Frame>
  )
}
