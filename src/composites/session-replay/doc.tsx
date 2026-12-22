import type { CompositeDoc } from '../types'
import { SessionReplay, type ReplayEvent } from './component'

const SSH: ReplayEvent[] = [
  { at: 0, type: 'note', text: 'Session started by linh.pham from 27.72.9.130' },
  { at: 1, type: 'input', prompt: 'deploy@web-01:~$', text: 'systemctl status nginx' },
  { at: 1.6, type: 'output', text: '● nginx.service - A high performance web server\n     Active: failed (Result: exit-code) since 14:02:11' },
  { at: 14, type: 'input', prompt: 'deploy@web-01:~$', text: 'sudo nginx -t', tone: 'warning', reason: 'Ran as root' },
  { at: 14.8, type: 'output', text: 'nginx: [emerg] unknown directive "proxy_passs" in /etc/nginx/conf.d/app.conf:18' },
  { at: 41, type: 'input', prompt: 'deploy@web-01:~$', text: 'sudo systemctl restart nginx', tone: 'danger', reason: 'Restarted a production service' },
  { at: 42.5, type: 'output', text: 'nginx.service: active (running)' },
  { at: 47, type: 'input', prompt: 'deploy@web-01:~$', text: 'exit' },
  { at: 47.4, type: 'note', text: 'Session closed' },
]

const SQL: ReplayEvent[] = [
  { at: 0.5, type: 'input', prompt: 'shop=>', text: "SELECT id, status FROM orders WHERE customer_id = 4821 ORDER BY id DESC LIMIT 2;" },
  { at: 0.9, type: 'output', text: '  id   | status\n-------+---------\n 90412 | paid\n 90377 | refunded\n(2 rows)' },
  { at: 9, type: 'input', prompt: 'shop=>', text: "UPDATE orders SET status = 'paid' WHERE id = 90377;", tone: 'danger', reason: 'Changed production data' },
  { at: 9.3, type: 'output', text: 'UPDATE 1' },
]

export const doc: CompositeDoc = {
  slug: 'session-replay',
  name: 'SessionReplay',
  group: 'Data display',
  description:
    'Plays back a recorded terminal or database session: the screen, a timeline with marks where something needs a look, speed up to 16×, idle time skipped, and a searchable list of commands that jumps the screen to the moment each one ran. For SSH, kubectl exec and SQL session recordings, support tools and training.',
  covers: ['Teleport / StrongDM / Boundary session recordings', 'asciinema player', 'bastion host audit'],
  builtFrom: ['Slider', 'Button', 'Dropdown', 'Switch', 'SearchField'],
  props: [
    {
      component: 'SessionReplay',
      rows: [
        { name: 'events', type: '{ at, type, text, prompt?, tone?, reason? }[]', description: 'at is seconds from the start; type is input, output or note. tone marks an input on the timeline, reason says why in words.' },
        { name: 'title', type: 'string', description: 'Names the player for screen readers.' },
        { name: 'duration', type: 'number', description: 'Seconds; default the last event.' },
        { name: 'defaultTime / autoPlay', type: 'number / boolean', description: 'Open at one command, from a link.' },
        { name: 'commands / commandsLabel', type: 'boolean / string', default: 'true / "Commands"', description: 'The list beside the screen; "Queries" for a database.' },
        { name: 'defaultSkipIdle / idleAfter', type: 'boolean / number', default: 'true / 3', description: 'Jump over pauses longer than this many seconds.' },
        { name: 'height', type: 'number', default: '420', description: 'Height of the screen in px.' },
        { name: 'onFirstPlay', type: '() => void', description: 'Write “recording viewed” to your audit log here.' },
        { name: 'actions', type: 'ReactNode', description: 'End of the control row: download, copy link.' },
      ],
    },
    {
      component: 'helpers',
      rows: [
        { name: 'stripAnsi(text)', type: 'string', description: 'Removes colour and cursor codes; the player already does this.' },
        { name: 'formatReplayTime(seconds)', type: 'string', description: '"1:05" or "1:02:05".' },
      ],
    },
  ],
  a11y: [
    'A named group: Space or K plays, ← → move 5 seconds; every control is a named button, switch or slider.',
    'The screen is a focusable region that scrolls with the keyboard; output is not announced line by line.',
    'Marks on the timeline repeat what the command list says in words.',
    'Remove passwords and tokens from the text before it reaches the browser.',
  ],
  demos: [
    { title: 'SSH session', description: 'Press Play, or a command to jump to it.', Demo: () => <SessionReplay title="SSH session on web-01" events={SSH} height={300} /> },
    { title: 'Database session', description: 'The list is headed Queries; opened at the last change.', Demo: () => <SessionReplay title="PostgreSQL session on shop" events={SQL} commandsLabel="Queries" defaultTime={9.3} height={240} /> },
  ],
}
