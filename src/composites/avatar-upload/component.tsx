'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { Avatar, Button, Label, Modal, Slider } from '@heroui/react'
import { ArrowsRotateRight as RotateIcon, Camera, MagnifierMinus, MagnifierPlus } from '@gravity-ui/icons'
import type { DomProps } from '../_dom/dom'
import { useKitI18n } from '../_i18n/i18n'

/** Where the picture sits in the frame: zoom ≥ 1, x / y move it in frame widths / heights, rotation in quarter turns. */
export interface CropState {
  zoom: number
  x: number
  y: number
  rotation: 0 | 90 | 180 | 270
}

export const INITIAL_CROP: CropState = { zoom: 1, x: 0, y: 0, rotation: 0 }

/** Natural size of an image after a rotation (90° and 270° swap the sides). */
const turned = (w: number, h: number, rotation: number) => (rotation % 180 ? [h, w] : [w, h])

/** Keeps the frame covered: the picture can never move far enough to show a gap. */
export function clampCrop(c: CropState, img: { width: number; height: number }, aspect: number): CropState {
  const [iw, ih] = turned(img.width, img.height, c.rotation)
  // Frame of width 1 and height 1/aspect; the picture covers it at zoom 1.
  const fw = 1
  const fh = 1 / aspect
  const base = Math.max(fw / iw, fh / ih)
  const dw = iw * base * c.zoom
  const dh = ih * base * c.zoom
  const mx = Math.max(0, (dw - fw) / 2)
  const my = Math.max(0, (dh - fh) / 2) / fh
  return { ...c, x: Math.max(-mx, Math.min(mx, c.x)), y: Math.max(-my, Math.min(my, c.y)) }
}

/** Loads an image (an object URL or same-origin / CORS-enabled URL). */
export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load the image'))
    img.src = src
  })
}

/** Draws the cropped picture onto a canvas and returns it as a Blob (PNG by default). */
export async function cropImage(src: string, crop: CropState, { aspect = 1, width = 512, type = 'image/png', quality = 0.92 }: { aspect?: number; width?: number; type?: string; quality?: number } = {}): Promise<Blob> {
  const img = await loadImage(src)
  const outW = Math.round(width)
  const outH = Math.round(width / aspect)
  const canvas = document.createElement('canvas')
  canvas.width = outW
  canvas.height = outH
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas is not available')
  const [iw, ih] = turned(img.naturalWidth, img.naturalHeight, crop.rotation)
  const scale = Math.max(outW / iw, outH / ih) * crop.zoom
  ctx.imageSmoothingQuality = 'high'
  ctx.translate(outW / 2 + crop.x * outW, outH / 2 + crop.y * outH)
  ctx.rotate((crop.rotation * Math.PI) / 180)
  ctx.scale(scale, scale)
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not export the image'))), type, quality))
}

export interface ImageCropperProps extends DomProps {
  /** The picture: an object URL of a picked file, or a CORS-enabled URL. */
  src: string
  value?: CropState
  defaultValue?: CropState
  onChange?: (crop: CropState) => void
  /** Width / height of the result (1 for avatars, 16 / 9 for covers). */
  aspect?: number
  /** circle: avatar mask · rect: covers and thumbnails. */
  shape?: 'circle' | 'rect'
  maxZoom?: number
  /** Height of the editing area in px. */
  height?: number
  className?: string
}

/** Crop a picture before upload: drag or use the arrow keys to move it, zoom with the slider, the wheel or + / −, rotate in quarter turns. */
export function ImageCropper({ src, value, defaultValue = INITIAL_CROP, onChange, aspect = 1, shape = 'circle', maxZoom = 4, height = 300, className, ...rest }: ImageCropperProps) {
  const { t } = useKitI18n()
  const [own, setOwn] = useState(defaultValue)
  const crop = value ?? own
  const [img, setImg] = useState<{ width: number; height: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const [boxW, setBoxW] = useState(320)
  const drag = useRef<{ x: number; y: number; start: CropState } | null>(null)
  const helpId = useId()

  useEffect(() => {
    let live = true
    setImg(null)
    loadImage(src).then((i) => live && setImg({ width: i.naturalWidth, height: i.naturalHeight }), () => live && setImg(null))
    return () => {
      live = false
    }
  }, [src])

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setBoxW(el.getBoundingClientRect().width || 320))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const set = (next: CropState) => {
    const c = img ? clampCrop(next, img, aspect) : next
    if (value === undefined) setOwn(c)
    onChange?.(c)
  }

  // The frame fills 80% of the box, keeping the aspect.
  const frameW = Math.min(boxW * 0.8, (height * 0.8) * aspect)
  const frameH = frameW / aspect
  const [iw, ih] = img ? turned(img.width, img.height, crop.rotation) : [1, 1]
  const base = img ? Math.max(frameW / iw, frameH / ih) : 1
  const scale = base * crop.zoom

  // A wheel over the picture zooms (non-passive, so the page does not scroll).
  useEffect(() => {
    const el = box.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      set({ ...crop, zoom: Math.max(1, Math.min(maxZoom, crop.zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08))) })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  })

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, y: e.clientY, start: crop }
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    set({ ...d.start, x: d.start.x + (e.clientX - d.x) / frameW, y: d.start.y + (e.clientY - d.y) / frameH })
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.1 : 0.02
    const map: Record<string, Partial<CropState>> = {
      ArrowLeft: { x: crop.x - step },
      ArrowRight: { x: crop.x + step },
      ArrowUp: { y: crop.y - step },
      ArrowDown: { y: crop.y + step },
      '+': { zoom: Math.min(maxZoom, crop.zoom + 0.1) },
      '=': { zoom: Math.min(maxZoom, crop.zoom + 0.1) },
      '-': { zoom: Math.max(1, crop.zoom - 0.1) },
    }
    if (e.key in map) {
      e.preventDefault()
      set({ ...crop, ...map[e.key] })
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault()
      set({ ...crop, rotation: (((crop.rotation + 90) % 360) as CropState['rotation']) })
    }
  }

  return (
    <div {...rest} className={`flex flex-col gap-3 ${className ?? ''}`}>
      <div
        ref={box}
        role="group"
        tabIndex={0}
        aria-label={t('crop.area')}
        aria-describedby={helpId}
        className="relative cursor-grab touch-none overflow-hidden rounded-2xl bg-default outline-none select-none focus-visible:ring-2 focus-visible:ring-focus active:cursor-grabbing"
        style={{ height }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={onKeyDown}
      >
        {img && (
          <img
            src={src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
            style={{
              width: img.width,
              height: img.height,
              transform: `translate(-50%, -50%) translate(${crop.x * frameW}px, ${crop.y * frameH}px) rotate(${crop.rotation}deg) scale(${scale})`,
              transformOrigin: 'center',
            }}
          />
        )}
        {/* The mask: everything outside the frame is dimmed. */}
        <div
          aria-hidden
          className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-overlay ${shape === 'circle' ? 'rounded-full' : 'rounded-lg'}`}
          style={{ width: frameW, height: frameH, boxShadow: '0 0 0 9999px var(--backdrop)' }}
        />
      </div>
      <p id={helpId} className="sr-only">
        {t('crop.help')}
      </p>
      <div className="flex items-center gap-2">
        <Button size="sm" variant="ghost" isIconOnly aria-label={t('crop.zoomOut')} onPress={() => set({ ...crop, zoom: Math.max(1, crop.zoom - 0.25) })}>
          <MagnifierMinus />
        </Button>
        <Slider aria-label={t('crop.zoom')} className="flex-1" minValue={1} maxValue={maxZoom} step={0.01} value={crop.zoom} onChange={(v) => set({ ...crop, zoom: v as number })} formatOptions={{ style: 'percent' }}>
          <Slider.Track>
            <Slider.Fill />
            <Slider.Thumb />
          </Slider.Track>
        </Slider>
        <Button size="sm" variant="ghost" isIconOnly aria-label={t('crop.zoomIn')} onPress={() => set({ ...crop, zoom: Math.min(maxZoom, crop.zoom + 0.25) })}>
          <MagnifierPlus />
        </Button>
        <Button size="sm" variant="ghost" isIconOnly aria-label={t('crop.rotate')} onPress={() => set({ ...crop, rotation: (((crop.rotation + 90) % 360) as CropState['rotation']) })}>
          <RotateIcon />
        </Button>
      </div>
    </div>
  )
}

export interface AvatarUploadProps extends DomProps {
  /** Current picture URL. */
  value?: string
  /** Called with the cropped picture and an object URL to show it at once (revoke it when you replace it). */
  onChange?: (blob: Blob, url: string) => void
  onRemove?: () => void
  /** Initials when there is no picture. */
  fallback?: ReactNode
  label?: ReactNode
  description?: ReactNode
  /** Side of the saved square in px. */
  outputSize?: number
  /** Biggest file accepted before cropping, in bytes (default 10 MB). */
  maxSize?: number
  shape?: 'circle' | 'rect'
  /** Called when a file is refused (not an image, too big). */
  onError?: (message: string) => void
  isDisabled?: boolean
  className?: string
}

/** Profile picture: pick a file, crop it in a dialog, save a square. The upload itself stays with you (`onChange` gets a Blob). */
export function AvatarUpload({ value, onChange, onRemove, fallback, label, description, outputSize = 256, maxSize = 10 * 1024 * 1024, shape = 'circle', onError, isDisabled, className, ...rest }: AvatarUploadProps) {
  const { t } = useKitI18n()
  const input = useRef<HTMLInputElement>(null)
  const [picked, setPicked] = useState<string | null>(null)
  const [crop, setCrop] = useState<CropState>(INITIAL_CROP)
  const [saving, setSaving] = useState(false)
  const labelId = useId()

  useEffect(() => () => void (picked && URL.revokeObjectURL(picked)), [picked])

  const close = () => setPicked(null)
  const save = async () => {
    if (!picked) return
    setSaving(true)
    try {
      const blob = await cropImage(picked, crop, { width: outputSize })
      onChange?.(blob, URL.createObjectURL(blob))
      close()
    } catch (e) {
      onError?.(e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div {...rest} className={`flex items-center gap-4 ${className ?? ''}`} role="group" aria-labelledby={label ? labelId : undefined}>
      <Avatar size="lg" className={`size-20 text-xl ${shape === 'rect' ? 'rounded-2xl' : 'rounded-full'}`}>
        {value && <Avatar.Image src={value} alt="" />}
        <Avatar.Fallback>{fallback ?? <Camera className="size-6" />}</Avatar.Fallback>
      </Avatar>
      <div className="flex flex-col gap-2">
        {label && (
          <Label id={labelId} className="text-sm font-medium">
            {label}
          </Label>
        )}
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" isDisabled={isDisabled} onPress={() => input.current?.click()}>
            {value ? t('avatar.change') : t('avatar.upload')}
          </Button>
          {value && onRemove && (
            <Button size="sm" variant="ghost" isDisabled={isDisabled} onPress={onRemove}>
              {t('avatar.remove')}
            </Button>
          )}
        </div>
        {description && <p className="text-xs text-muted">{description}</p>}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          if (!f.type.startsWith('image/')) return onError?.(t('upload.typeNotAllowed'))
          if (f.size > maxSize) return onError?.(t('upload.tooLarge', { size: `${Math.round(maxSize / 1024 / 1024)} MB` }))
          setCrop(INITIAL_CROP)
          setPicked(URL.createObjectURL(f))
        }}
      />
      <Modal>
        <Modal.Backdrop isOpen={picked !== null} onOpenChange={(o) => !o && close()}>
          <Modal.Container>
            <Modal.Dialog className="sm:max-w-md">
              <Modal.CloseTrigger />
              <Modal.Header>
                <Modal.Heading>{t('avatar.cropTitle')}</Modal.Heading>
              </Modal.Header>
              <Modal.Body>{picked && <ImageCropper src={picked} value={crop} onChange={setCrop} shape={shape} height={280} />}</Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="secondary">
                  {t('avatar.cancel')}
                </Button>
                <Button isPending={saving} onPress={save}>
                  {t('avatar.save')}
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  )
}
