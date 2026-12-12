'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Button, Dropdown, Label, Slider } from '@heroui/react'
import { ArrowRotateLeftNumber5, ArrowRotateRightNumber5, ArrowsExpand, MusicNote, Pause, Play, SquareDashedText, Volume, VolumeXmark } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

export interface MediaTrack {
  src: string
  label: string
  srclang: string
  default?: boolean
}

export interface MediaPlayerProps extends DomProps {
  src: string
  /** video or audio; default from the file extension. */
  kind?: 'video' | 'audio'
  /** Names the player ("Product tour"); shown over audio. */
  title?: string
  poster?: string
  /** Captions and subtitles (WebVTT). */
  tracks?: MediaTrack[]
  autoPlay?: boolean
  loop?: boolean
  /** Start muted (needed for autoplay in browsers). */
  muted?: boolean
  onEnded?: () => void
  className?: string
}

const AUDIO = /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus)(\?|#|$)/i
export const mediaKindOf = (src: string): 'video' | 'audio' => (AUDIO.test(src) ? 'audio' : 'video')

/** "1:05" or "1:02:05". */
export function formatMediaTime(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2]

/**
 * Video and audio with the same controls in tokens: play, ±5 s, a seek bar, time, volume, speed, captions and full screen,
 * all from the keyboard (Space / K, ← →, ↑ ↓, M, C, F). For tutorials, recordings, voice notes and podcasts.
 */
export function MediaPlayer({ src, kind: kindProp, title, poster, tracks = [], autoPlay, loop, muted: mutedProp, onEnded, className, ...rest }: MediaPlayerProps) {
  const { t } = useKitI18n()
  const kind = kindProp ?? mediaKindOf(src)
  const media = useRef<HTMLVideoElement & HTMLAudioElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [muted, setMuted] = useState(Boolean(mutedProp))
  const [rate, setRate] = useState(1)
  const [captions, setCaptions] = useState(tracks.some((tr) => tr.default))
  const [error, setError] = useState(false)
  const [announce, setAnnounce] = useState('')
  const labelId = useId()

  useEffect(() => {
    const el = media.current
    if (!el) return
    el.volume = volume
    el.muted = muted
    el.playbackRate = rate
  }, [volume, muted, rate])
  useEffect(() => {
    const el = media.current
    if (!el) return
    for (const tt of Array.from(el.textTracks)) tt.mode = captions && tt === el.textTracks[Math.max(0, tracks.findIndex((x) => x.default))] ? 'showing' : 'hidden'
  }, [captions, tracks])

  const toggle = () => {
    const el = media.current
    if (!el) return
    if (el.paused) void el.play().catch(() => setError(true))
    else el.pause()
  }
  const seek = (to: number) => {
    const el = media.current
    if (!el) return
    el.currentTime = Math.max(0, Math.min(duration || el.duration || 0, to))
    setTime(el.currentTime)
  }
  const fullscreen = () => {
    const el = root.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen?.()
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    // Sliders and menus keep their own arrow keys.
    const target = e.target as HTMLElement
    if (target.closest('[role="slider"], [role="menu"], input')) return
    const k = e.key.toLowerCase()
    if (k === ' ' || k === 'k') toggle()
    else if (k === 'arrowleft' || k === 'j') seek(time - 5)
    else if (k === 'arrowright' || k === 'l') seek(time + 5)
    else if (k === 'arrowup') setVolume((v) => Math.min(1, v + 0.1))
    else if (k === 'arrowdown') setVolume((v) => Math.max(0, v - 0.1))
    else if (k === 'm') setMuted((m) => !m)
    else if (k === 'c' && tracks.length) setCaptions((c) => !c)
    else if (k === 'f' && kind === 'video') fullscreen()
    else return
    e.preventDefault()
  }

  const common = {
    ref: media,
    src,
    preload: 'metadata' as const,
    autoPlay,
    loop,
    muted,
    playsInline: true,
    onPlay: () => {
      setPlaying(true)
      setAnnounce(t('media.playing'))
    },
    onPause: () => {
      setPlaying(false)
      setAnnounce(t('media.paused'))
    },
    onTimeUpdate: () => setTime(media.current?.currentTime ?? 0),
    onLoadedMetadata: () => setDuration(media.current?.duration ?? 0),
    onDurationChange: () => setDuration(media.current?.duration ?? 0),
    onEnded,
    onError: () => setError(true),
  }

  return (
    <div
      {...rest}
      ref={root}
      role="group"
      aria-labelledby={title ? labelId : undefined}
      aria-label={title ? undefined : kind === 'video' ? t('media.video') : t('media.audio')}
      aria-keyshortcuts="Space K ArrowLeft ArrowRight ArrowUp ArrowDown M C F"
      onKeyDown={onKeyDown}
      className={`flex w-full flex-col overflow-hidden rounded-2xl border border-separator bg-surface [&:fullscreen]:rounded-none ${className ?? ''}`}
    >
      {kind === 'video' ? (
        <video {...common} poster={poster} className="aspect-video w-full cursor-pointer bg-default object-contain [:fullscreen_&]:flex-1" onClick={toggle} crossOrigin="anonymous">
          {tracks.map((tr) => (
            <track key={tr.src} kind="subtitles" src={tr.src} label={tr.label} srcLang={tr.srclang} default={tr.default} />
          ))}
        </video>
      ) : (
        <>
          <audio {...common} />
          <div className="flex items-center gap-3 px-3 pt-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-soft-foreground" aria-hidden>
              <MusicNote />
            </span>
            {title && (
              <span id={labelId} className="min-w-0 truncate text-sm font-medium">
                {title}
              </span>
            )}
          </div>
        </>
      )}
      {kind === 'video' && title && (
        <span id={labelId} className="sr-only">
          {title}
        </span>
      )}
      {error && (
        <p role="alert" className="px-3 pt-2 text-sm text-danger">
          {t('media.error')}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-1 px-2 py-2">
        <Button size="sm" variant="ghost" isIconOnly aria-label={playing ? t('media.pause') : t('media.play')} onPress={toggle} isDisabled={error}>
          {playing ? <Pause /> : <Play />}
        </Button>
        <Button size="sm" variant="ghost" isIconOnly aria-label={t('media.back5')} onPress={() => seek(time - 5)} isDisabled={error} className="max-sm:hidden">
          <ArrowRotateLeftNumber5 />
        </Button>
        <Button size="sm" variant="ghost" isIconOnly aria-label={t('media.forward5')} onPress={() => seek(time + 5)} isDisabled={error} className="max-sm:hidden">
          <ArrowRotateRightNumber5 />
        </Button>
        <Slider
          aria-label={t('media.seek')}
          className="min-w-24 flex-1 px-2"
          minValue={0}
          maxValue={Math.max(1, duration)}
          step={0.1}
          value={Math.min(time, Math.max(1, duration))}
          onChange={(v) => seek(v as number)}
          isDisabled={error || !duration}
          formatOptions={{ style: 'unit', unit: 'second', maximumFractionDigits: 0 }}
        >
          <Slider.Track>
            <Slider.Fill />
            <Slider.Thumb />
          </Slider.Track>
        </Slider>
        <span className="min-w-20 text-center text-xs text-muted tabular-nums">
          {formatMediaTime(time)} / {formatMediaTime(duration)}
        </span>
        <Button size="sm" variant="ghost" isIconOnly aria-label={muted ? t('media.unmute') : t('media.mute')} aria-pressed={muted} onPress={() => setMuted((m) => !m)}>
          {muted || volume === 0 ? <VolumeXmark /> : <Volume />}
        </Button>
        <Slider aria-label={t('media.volume')} className="w-20 max-sm:hidden" minValue={0} maxValue={1} step={0.05} value={muted ? 0 : volume} onChange={(v) => (setVolume(v as number), setMuted(false))} formatOptions={{ style: 'percent' }}>
          <Slider.Track>
            <Slider.Fill />
            <Slider.Thumb />
          </Slider.Track>
        </Slider>
        <Dropdown>
          <Button size="sm" variant="ghost" aria-label={t('media.speed', { rate: `${rate}×` })} className="min-w-12 tabular-nums">
            {rate}×
          </Button>
          <Dropdown.Popover placement="top end">
            <Dropdown.Menu aria-label={t('media.speedMenu')} selectionMode="single" selectedKeys={new Set([String(rate)])} onSelectionChange={(k) => k !== 'all' && k.size && setRate(Number([...k][0]))}>
              {RATES.map((r) => (
                <Dropdown.Item key={r} id={String(r)} textValue={`${r}×`}>
                  <Dropdown.ItemIndicator />
                  <Label>{r === 1 ? t('media.normal') : `${r}×`}</Label>
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
        {tracks.length > 0 && (
          <Button size="sm" variant={captions ? 'secondary' : 'ghost'} isIconOnly aria-label={t('media.captions')} aria-pressed={captions} onPress={() => setCaptions((c) => !c)}>
            <SquareDashedText />
          </Button>
        )}
        {kind === 'video' && (
          <Button size="sm" variant="ghost" isIconOnly aria-label={t('media.fullscreen')} onPress={fullscreen}>
            <ArrowsExpand />
          </Button>
        )}
      </div>
      <span className="sr-only" aria-live="polite">
        {announce}
      </span>
    </div>
  )
}
