// Demo records shared by block docs. Deterministic so screenshots and tests are stable.
const FIRST = ['Mai', 'Duc', 'Linh', 'Huy', 'An', 'Chi', 'Emma', 'Noah', 'Sofia', 'Kenji', 'Lena', 'Omar', 'Priya', 'Tom', 'Yuki', 'Ana', 'Ben', 'Ivy', 'Leo', 'Nina']
const LAST = ['Tran', 'Nguyen', 'Pham', 'Le', 'Garcia', 'Sato', 'Weber', 'Haddad', 'Shah', 'Berg']
const ROLES = ['Owner', 'Admin', 'Editor', 'Viewer'] as const
const TEAMS = ['Platform', 'Payments', 'Growth', 'Support'] as const
const STATUSES = ['active', 'active', 'active', 'invited', 'suspended'] as const

export type DemoRole = (typeof ROLES)[number]
export type DemoStatus = (typeof STATUSES)[number]

export interface DemoPerson {
  id: string
  name: string
  initials: string
  email: string
  role: DemoRole
  team: (typeof TEAMS)[number]
  status: DemoStatus
  /** Minutes since last activity. */
  lastActive: number
}

export const PEOPLE: DemoPerson[] = Array.from({ length: 42 }, (_, i) => {
  const first = FIRST[i % FIRST.length]
  const last = LAST[(i * 3 + Math.floor(i / FIRST.length)) % LAST.length]
  return {
    id: `u${i + 1}`,
    name: `${first} ${last}`,
    initials: `${first[0]}${last[0]}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}@acme.io`,
    role: i === 0 ? 'Owner' : ROLES[1 + ((i * 7) % 3)],
    team: TEAMS[(i * 5) % TEAMS.length],
    status: i === 0 ? 'active' : STATUSES[(i * 3) % STATUSES.length],
    lastActive: ((i * 37) % 600) + 2,
  }
})

export const ago = (min: number) => (min < 60 ? `${min} min ago` : min < 60 * 24 ? `${Math.round(min / 60)} h ago` : `${Math.round(min / 1440)} d ago`)
