import { useEffect, useMemo, useState } from 'react'
import { Spinner } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { sampleAudioUrl, sampleVideoUrl } from '../_demo/media'
import { MediaPlayer } from './component'

function AudioDemo() {
  const src = useMemo(() => sampleAudioUrl(), [])
  if (!src) return <p className="text-sm text-muted">Audio needs a browser.</p>
  return <MediaPlayer src={src} kind="audio" title="Voice note · Mai Tran" className="max-w-lg" />
}

function VideoDemo() {
  const [src, setSrc] = useState<string | null | undefined>(undefined)
  useEffect(() => {
    let live = true
    sampleVideoUrl().then((u) => live && setSrc(u))
    return () => {
      live = false
    }
  }, [])
  if (src === undefined)
    return (
      <div className="flex items-center gap-2 text-sm text-muted">
        <Spinner size="sm" aria-label="Recording a sample clip" /> Recording a 4-second sample clip…
      </div>
    )
  if (src === null) return <p className="text-sm text-muted">This browser cannot record a sample clip.</p>
  return <MediaPlayer src={src} kind="video" title="Product tour" className="max-w-2xl" />
}

export const doc: CompositeDoc = {
  slug: 'media-player',
  name: 'MediaPlayer',
  group: 'Data display',
  description: 'Video and audio with one set of controls in theme tokens: play, ±5 s, a seek bar, time, volume, speed, captions and full screen. Everything works from the keyboard (Space / K, ← →, ↑ ↓, M, C, F). For tutorials, call recordings, voice notes and podcasts.',
  covers: ['Vidstack / Plyr controls', 'Mantine-style media cards', 'voice-note players in chat apps'],
  builtFrom: ['Button', 'Slider', 'Dropdown', 'Label'],
  props: [
    {
      component: 'MediaPlayer',
      rows: [
        { name: 'src', type: 'string', description: 'The file; video or audio is guessed from the extension.' },
        { name: 'kind', type: '"video" | "audio"', description: 'Say it when the URL has no extension.' },
        { name: 'title', type: 'string', description: 'Names the player; shown over audio.' },
        { name: 'poster / tracks', type: 'string / { src, label, srclang, default? }[]', description: 'Video poster; WebVTT captions with a Captions toggle.' },
        { name: 'autoPlay / loop / muted', type: 'boolean', description: 'Browsers only autoplay muted media.' },
        { name: 'onEnded', type: '() => void', description: 'Playback finished.' },
        { name: 'formatMediaTime(seconds) / mediaKindOf(src)', type: 'helpers', description: '"1:05" and video / audio from a URL.' },
      ],
    },
  ],
  a11y: ['A named group with aria-keyshortcuts; every control is a named button or slider, play / pause is announced.', 'Captions come from <track> files; offer them for speech.', 'Sliders keep their own arrow keys; the shortcuts work anywhere else in the player.'],
  demos: [
    { title: 'Voice note', description: 'A tone generated in the browser.', Demo: AudioDemo },
    { title: 'Video', description: 'A clip recorded from a canvas when the page opens.', Demo: VideoDemo },
  ],
}
