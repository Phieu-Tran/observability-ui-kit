'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Button, Dropdown, Label, SearchField, Slider, Switch } from '@heroui/react'
import { ArrowRotateLeft, Pause, Play } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface ReplayEvent {
  /** Seconds from the start of the session. */
  at: number
  /** `input` is what the person ran (a command, a SQL statement); `output` is what came back; `note` is the recorder. */
  type: 'input' | 'output' | 'note'
  text: string
  /** Before an input: "deploy@web-01:~$", "billing=>". */
  prompt?: string
  /** Marks an input worth a look: a coloured mark on the timeline and the reason beside the command. */
  tone?: 'warning' | 'danger'
  /** Why it is marked, in words: "Ran as root". */
  reason?: string
}

export interface SessionReplayProps extends DomProps {
  events: ReplayEvent[]
  /** Length in seconds; default the time of the last event. */
  duration?: number
  /** Names the player: "SSH session on web-01". */
  title: string
  /** Start position in seconds (a link to one command). */
  defaultTime?: number
  autoPlay?: boolean
  /** The list of commands beside the screen (default true). */
  commands?: boolean
  /** Heading of that list; default "Commands". Say "Queries" for a database. */
  commandsLabel?: string
  /** Jump over pauses longer than `idleAfter` (default on). The person can switch it off. */
  defaultSkipIdle?: boolean
  /** Seconds without output that count as idle; default 3. */
  idleAfter?: number
  /** Height of the screen in px; default 420. */
  height?: number
  /** Playback started for the first time: write "recording viewed" to the audit log here. */
  onFirstPlay?: () => void
  /** Rendered at the end of the control row: download, copy link. */
  actions?: ReactNode
  className?: string
}

export const REPLAY_SPEEDS = [1, 2, 4, 8, 16]

/** Terminal recordings carry colour and cursor codes; the player shows plain text in theme colours. */
// eslint-disable-next-line no-control-regex
export const stripAnsi = (s: string) => s.replace(/\u001b\[[0-9;?]*[ -/]*[@-~]|\u001b\][^\u0007]*(?:\u0007|\u001b\\)|\r/g, '')

/** "1:05" or "1:02:05". */
export function formatReplayTime(s: number) {
  const v = Math.max(0, Math.floor(Number.isFinite(s) ? s : 0))
  const h = Math.floor(v / 3600)
  const m = Math.floor((v % 3600) / 60)
  const sec = String(v % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

/** Where playback is after `dt` seconds at `time`: skips a pause longer than `idleAfter` once it has lasted a second. */
export function advanceReplay(time: number, dt: number, times: number[], duration: number, idleAfter: number | null) {
  let next = time + dt
  if (idleAfter !== null) {
    const after = times.find((t) => t > time) ?? duration
    const before = times.findLast((t) => t <= time) ?? 0
    if (after - before > idleAfter && next - before > 1 && next < after - 0.5) next = after - 0.5
  }
  return Math.min(duration, next)
}

/**
 * Plays back a recorded terminal or database session (Teleport, StrongDM, Boundary, asciinema): the screen, a timeline
 * with marks where something needs a look, speed up to 16×, skipping idle time, and a searchable list of commands that
 * jumps the screen to the moment each one ran.
 */
export function SessionReplay({
  events,
  duration: durationProp,
  title,
  defaultTime = 0,
  autoPlay,
  commands = true,
  commandsLabel,
  defaultSkipIdle = true,
  idleAfter = 3,
  height = 420,
  onFirstPlay,
  actions,
  className,
  ...rest
}: SessionReplayProps) {
  const { t } = useKitI18n()
  const sorted = useMemo(() => [...events].sort((a, b) => a.at - b.at), [events])
  const times = useMemo(() => sorted.map((e) => e.at), [sorted])
  const duration = Math.max(1, durationProp ?? times.at(-1) ?? 1)
  const [time, setTime] = useState(Math.min(defaultTime, duration))
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [skipIdle, setSkipIdle] = useState(defaultSkipIdle)
  const [query, setQuery] = useState('')
  const played = useRef(false)
  const [touched, setTouched] = useState(false)
  const screen = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const listId = useId()

  const start = useCallback(() => {
    if (!played.current) {
      played.current = true
      onFirstPlay?.()
    }
    setTouched(true)
    setTime((v) => (v >= duration ? 0 : v))
    setPlaying(true)
  }, [duration, onFirstPlay])

  const auto = useRef(autoPlay)
  useEffect(() => {
    if (!auto.current) return
    auto.current = false
    start()
  }, [start])

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      const dt = ((now - last) / 1000) * speed
      last = now
      setTime((v) => advanceReplay(v, dt, times, duration, skipIdle ? idleAfter : null))
    }, 100)
    return () => clearInterval(id)
  }, [playing, speed, skipIdle, idleAfter, times, duration])
  const ended = time >= duration
  // Playback stops by itself at the end; Play then starts over.
  if (playing && ended) setPlaying(false)

  const shown = useMemo(() => sorted.filter((e) => e.at <= time), [sorted, time])
  const count = shown.length
  useEffect(() => {
    const el = screen.current
    if (el) el.scrollTop = el.scrollHeight
  }, [count])

  const inputs = useMemo(() => sorted.map((e, i) => ({ ...e, i })).filter((e) => e.type === 'input'), [sorted])
  const marks = inputs.filter((e) => e.tone)
  const q = query.trim().toLowerCase()
  const listed = q ? inputs.filter((e) => e.text.toLowerCase().includes(q)) : inputs
  const current = inputs.findLast((e) => e.at <= time)?.i
  // Keep the current command in view by scrolling the list only, never the page.
  useEffect(() => {
    const ol = list.current
    const li = ol?.querySelector('[aria-current="step"]')?.closest('li')
    if (!ol || !li) return
    const a = ol.getBoundingClientRect()
    const b = li.getBoundingClientRect()
    if (b.top < a.top) ol.scrollTop -= a.top - b.top
    else if (b.bottom > a.bottom) ol.scrollTop += b.bottom - a.bottom + 8
  }, [current])
  const seek = (to: number) => setTime(Math.max(0, Math.min(duration, to)))

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Sliders, fields, buttons and menus keep their own keys.
    if ((e.target as HTMLElement).closest('[role="slider"], [role="menu"], input, button')) return
    if (e.key === ' ' || e.key.toLowerCase() === 'k') (playing ? () => setPlaying(false) : start)()
    else if (e.key === 'ArrowLeft') seek(time - 5)
    else if (e.key === 'ArrowRight') seek(time + 5)
    else return
    e.preventDefault()
  }

  return (
    <div {...rest} role="group" aria-label={title} onKeyDown={onKeyDown} className={`@container flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-separator bg-surface ${className ?? ''}`}>
      <div className="flex min-w-0 flex-col @3xl:flex-row">
        <div
          ref={screen}
          role="region"
          aria-label={t('replay.screen')}
          tabIndex={0}
          style={{ height }}
          className="min-w-0 flex-1 overflow-auto bg-surface-secondary p-4 font-mono text-xs leading-5 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
        >
          {count === 0 && <p className="text-muted">{t('replay.start')}</p>}
          {shown.map((e, i) =>
            e.type === 'input' ? (
              <p key={i} className="break-words whitespace-pre-wrap">
                {e.prompt && <span className="text-muted">{e.prompt} </span>}
                <span className="font-semibold">{stripAnsi(e.text)}</span>
              </p>
            ) : (
              <pre key={i} className={`w-max min-w-full font-mono ${e.type === 'note' ? 'text-muted italic' : ''}`}>
                {stripAnsi(e.text)}
              </pre>
            ),
          )}
          {!ended && <span className="inline-block h-4 w-2 translate-y-0.5 bg-foreground" aria-hidden />}
        </div>
        {commands && (
          <section aria-labelledby={listId} className="flex min-h-0 flex-col border-separator max-@3xl:border-t @3xl:w-80 @3xl:shrink-0 @3xl:border-s" style={{ maxHeight: height }}>
            <div className="flex flex-col gap-2 p-3 pb-2">
              <h3 id={listId} className="flex items-center justify-between text-sm font-medium">
                {commandsLabel ?? t('replay.commands')}
                <span className="text-xs font-normal text-muted tabular-nums">{listed.length}</span>
              </h3>
              <SearchField aria-label={t('replay.search')} value={query} onChange={setQuery}>
                <SearchField.Group>
                  <SearchField.SearchIcon />
                  <SearchField.Input placeholder={t('replay.search')} />
                  <SearchField.ClearButton />
                </SearchField.Group>
              </SearchField>
            </div>
            {listed.length === 0 ? (
              <p className="p-3 text-sm text-muted">{t('replay.none')}</p>
            ) : (
              <ol ref={list} className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-2 pt-0">
                {listed.map((e) => (
                  <li key={e.i}>
                    <Button
                      variant="ghost"
                      onPress={() => seek(e.at)}
                      aria-current={e.i === current ? 'step' : undefined}
                      className={`h-auto w-full items-start justify-start gap-2 rounded-lg px-2 py-1.5 text-start text-xs font-normal whitespace-normal ${e.i === current ? 'bg-accent-soft text-accent-soft-foreground' : ''}`}
                    >
                      <span className={`w-10 shrink-0 tabular-nums ${e.i === current ? '' : 'text-muted'}`}>{formatReplayTime(e.at)}</span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="line-clamp-3 font-mono [overflow-wrap:anywhere]">{stripAnsi(e.text)}</span>
                        {e.tone && (
                          <span className="flex items-center gap-1.5">
                            <span className={`size-1.5 shrink-0 rounded-full ${e.tone === 'danger' ? 'bg-danger' : 'bg-warning'}`} aria-hidden />
                            {e.reason ?? t('replay.marked')}
                          </span>
                        )}
                      </span>
                    </Button>
                  </li>
                ))}
              </ol>
            )}
          </section>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-separator px-2 py-2">
        <Button size="sm" variant="ghost" isIconOnly aria-label={playing ? t('media.pause') : t('media.play')} onPress={() => (playing ? setPlaying(false) : start())}>
          {playing ? <Pause /> : <Play />}
        </Button>
        <Button size="sm" variant="ghost" isIconOnly aria-label={t('replay.restart')} onPress={() => seek(0)}>
          <ArrowRotateLeft />
        </Button>
        <div className="relative min-w-40 flex-1 px-2">
          <Slider
            aria-label={t('media.seek')}
            minValue={0}
            maxValue={duration}
            step={0.1}
            value={time}
            onChange={(v) => seek(v as number)}
            formatOptions={{ style: 'unit', unit: 'second', maximumFractionDigits: 0 }}
          >
            <Slider.Track>
              <Slider.Fill />
              <Slider.Thumb />
            </Slider.Track>
          </Slider>
          {/* Decorative: each mark is also a command in the list, with its reason in words. */}
          <span className="pointer-events-none absolute inset-x-2 -bottom-1.5 h-1.5" aria-hidden>
            {marks.map((e) => (
              <span key={e.i} className={`absolute h-1.5 w-1 -translate-x-1/2 rounded-full rtl:translate-x-1/2 ${e.tone === 'danger' ? 'bg-danger' : 'bg-warning'}`} style={{ insetInlineStart: `${(e.at / duration) * 100}%` }} />
            ))}
          </span>
        </div>
        <span className="min-w-20 text-center text-xs text-muted tabular-nums">
          {formatReplayTime(time)} / {formatReplayTime(duration)}
        </span>
        <Dropdown>
          <Button size="sm" variant="ghost" aria-label={t('media.speed', { rate: `${speed}×` })} className="min-w-12 tabular-nums">
            {speed}×
          </Button>
          <Dropdown.Popover placement="top end">
            <Dropdown.Menu aria-label={t('media.speedMenu')} selectionMode="single" selectedKeys={new Set([String(speed)])} onSelectionChange={(k) => k !== 'all' && k.size && setSpeed(Number([...k][0]))}>
              {REPLAY_SPEEDS.map((r) => (
                <Dropdown.Item key={r} id={String(r)} textValue={`${r}×`}>
                  <Dropdown.ItemIndicator />
                  <Label>{r}×</Label>
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
        <Switch size="sm" isSelected={skipIdle} onChange={setSkipIdle}>
          <Switch.Content>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
            {t('replay.skipIdle')}
          </Switch.Content>
        </Switch>
        {actions}
      </div>
      <span className="sr-only" aria-live="polite">
        {playing ? t('media.playing') : touched ? t('media.paused') : ''}
      </span>
    </div>
  )
}
