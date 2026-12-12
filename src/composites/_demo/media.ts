// Generated sample media for demos, so nothing is downloaded: a WAV tone and a short canvas recording.

/** A WAV file (16-bit mono) with a few notes, as an object URL. */
export function sampleAudioUrl(seconds = 8): string {
  if (typeof URL.createObjectURL !== 'function') return ''
  const rate = 22050
  const n = rate * seconds
  const buf = new ArrayBuffer(44 + n * 2)
  const v = new DataView(buf)
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  str(0, 'RIFF')
  v.setUint32(4, 36 + n * 2, true)
  str(8, 'WAVEfmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, rate, true)
  v.setUint32(28, rate * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  str(36, 'data')
  v.setUint32(40, n * 2, true)
  const notes = [262, 330, 392, 523, 392, 330, 294, 262]
  for (let i = 0; i < n; i++) {
    const tt = i / rate
    const note = notes[Math.floor(tt) % notes.length]
    const env = Math.min(1, (tt % 1) * 20) * Math.max(0, 1 - (tt % 1) * 1.1)
    v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * note * tt) * env * 0.3 * 32767, true)
  }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }))
}

/** Records a few seconds of an animated canvas to a WebM object URL (null where the browser cannot record). */
export async function sampleVideoUrl(seconds = 4): Promise<string | null> {
  if (typeof document === 'undefined' || typeof MediaRecorder === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 360
  const ctx = canvas.getContext('2d')
  if (!ctx || !('captureStream' in canvas)) return null
  const stream = canvas.captureStream(30)
  const rec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' })
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const done = new Promise<string>((resolve) => (rec.onstop = () => resolve(URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })))))
  const start = performance.now()
  let raf = 0
  const draw = () => {
    const tt = (performance.now() - start) / 1000
    const g = ctx.createLinearGradient(0, 0, 640, 360)
    g.addColorStop(0, '#1e3a8a')
    g.addColorStop(1, '#7c3aed')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 640, 360)
    ctx.fillStyle = '#fde68a'
    ctx.beginPath()
    ctx.arc(320 + Math.cos(tt * 2) * 180, 180 + Math.sin(tt * 3) * 90, 36, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = '600 28px Inter, system-ui, sans-serif'
    ctx.fillText(`Sample clip · ${tt.toFixed(1)} s`, 24, 48)
    raf = requestAnimationFrame(draw)
  }
  draw()
  rec.start()
  await new Promise((r) => setTimeout(r, seconds * 1000))
  rec.stop()
  cancelAnimationFrame(raf)
  return done
}

/** A one-page PDF ("Q3 report: revenue +18%") as a data URL. */
export const SAMPLE_PDF =
  'data:application/pdf;base64,JVBERi0xLjQKJcOkw7zDtsOfCjEgMCBvYmoKPDwvVHlwZS9DYXRhbG9nL1BhZ2VzIDIgMCBSPj4KZW5kb2JqCjIgMCBvYmoKPDwvVHlwZS9QYWdlcy9LaWRzWzMgMCBSXS9Db3VudCAxPj4KZW5kb2JqCjMgMCBvYmoKPDwvVHlwZS9QYWdlL1BhcmVudCAyIDAgUi9NZWRpYUJveFswIDAgNTk1IDg0Ml0vQ29udGVudHMgNCAwIFIvUmVzb3VyY2VzPDwvRm9udDw8L0YxIDUgMCBSPj4+Pj4+CmVuZG9iago0IDAgb2JqCjw8L0xlbmd0aCA1NT4+c3RyZWFtCkJUIC9GMSAyNCBUZiA3MiA3NjAgVGQgKFEzIHJlcG9ydDogcmV2ZW51ZSArMTglKSBUaiBFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwvVHlwZS9Gb250L1N1YnR5cGUvVHlwZTEvQmFzZUZvbnQvSGVsdmV0aWNhPj4KZW5kb2JqCnRyYWlsZXIKPDwvUm9vdCAxIDAgUj4+CiUlRU9G'
