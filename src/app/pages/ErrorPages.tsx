import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Link, toast } from '@heroui/react'
import { TrialBanner } from '../../blocks/notice-banners/component'
import { PricingTable } from '../../blocks/pricing-table/component'
import { Result } from '../../composites/result/component'
import { plans } from '../data/workspace'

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

/** Shown instead of the app when the trial is over: data is kept, plans are one step away. */
export function TrialEndedPage() {
  const navigate = useNavigate()
  const [billing, setBilling] = useState<'monthly' | 'yearly'>('yearly')
  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <h1 className="sr-only">Trial ended</h1>
      <TrialBanner
        state="ended"
        className="max-w-6xl"
        onChoosePlan={() => document.getElementById('trial-plans')?.scrollIntoView({ behavior: 'smooth' })}
        onExport={() => toast('Export started: we email you a link when it is ready')}
      >
        <div id="trial-plans">
          <PricingTable plans={plans.filter((p) => p.monthly > 0)} billing={billing} onBillingChange={setBilling} heading="Pick a plan to continue" onChoose={(id) => navigate(`/checkout?plan=${id}&yearly=${billing === 'yearly'}`)} />
        </div>
      </TrialBanner>
    </main>
  )
}
