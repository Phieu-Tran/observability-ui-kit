import { ago, pick, rng } from './seed'

export type Role = 'Owner' | 'Admin' | 'Editor' | 'Viewer'
export type UserStatus = 'active' | 'invited' | 'suspended'

export interface User {
  id: string
  name: string
  email: string
  initials: string
  role: Role
  team: string
  status: UserStatus
  lastActive: Date
  location: string
  title: string
  online: boolean
}

const FIRST = ['Mai', 'Duc', 'Linh', 'Huy', 'Thao', 'Minh', 'An', 'Bao', 'Chi', 'Dung', 'Giang', 'Hanh', 'Khoa', 'Lan', 'Nam', 'Ngoc', 'Phuong', 'Quang', 'Son', 'Trang', 'Tuan', 'Uyen', 'Vy', 'Yen', 'Emma', 'Liam', 'Noah', 'Olivia', 'Sofia', 'Lucas']
const LAST = ['Tran', 'Nguyen', 'Pham', 'Le', 'Hoang', 'Vo', 'Dang', 'Bui', 'Do', 'Ngo', 'Smith', 'Garcia', 'Muller', 'Rossi', 'Tanaka']
const TEAMS = ['Platform', 'Payments', 'Growth', 'Design', 'Support', 'Data']
const TITLES = ['Engineer', 'Senior Engineer', 'Product Manager', 'Designer', 'SRE', 'Data Analyst', 'Support Lead', 'Engineering Manager']
const CITIES = ['Ho Chi Minh City', 'Hanoi', 'Da Nang', 'Singapore', 'Berlin', 'Tokyo', 'Austin', 'London']

export const users: User[] = (() => {
  const r = rng(101)
  return Array.from({ length: 48 }, (_, i) => {
    const first = FIRST[i % FIRST.length]
    const last = pick(r, LAST)
    const name = `${first} ${last}`
    const roleRoll = r()
    return {
      id: `u${i + 1}`,
      name,
      email: `${first}.${last}`.toLowerCase().replace(/\s/g, '') + '@acme.io',
      initials: `${first[0]}${last[0]}`,
      role: i === 0 ? 'Owner' : roleRoll < 0.15 ? 'Admin' : roleRoll < 0.6 ? 'Editor' : 'Viewer',
      team: pick(r, TEAMS),
      status: i === 0 ? 'active' : r() < 0.82 ? 'active' : r() < 0.6 ? 'invited' : 'suspended',
      lastActive: ago(Math.floor(r() * 60 * 24 * 20)),
      location: pick(r, CITIES),
      title: pick(r, TITLES),
      online: r() < 0.35,
    }
  })
})()

export const me = users[0]
export const TEAM_NAMES = TEAMS

export const teams = TEAMS.map((name, i) => ({
  id: `t${i}`,
  name,
  members: users.filter((u) => u.team === name),
}))
