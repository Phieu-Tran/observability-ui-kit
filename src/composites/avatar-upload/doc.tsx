import { useState } from 'react'
import { toast } from '@heroui/react'
import type { CompositeDoc } from '../types'
import { artwork } from '../_demo/art'
import { AvatarUpload, ImageCropper, INITIAL_CROP, type CropState } from './component'

const SAMPLE = artwork(2, 800, 520)

function Profile() {
  const [url, setUrl] = useState<string | undefined>()
  return (
    <AvatarUpload
      label="Profile photo"
      description="JPG, PNG or GIF, up to 10 MB. Saved as a 256 × 256 square."
      value={url}
      fallback="MT"
      onChange={(_blob, u) => {
        if (url) URL.revokeObjectURL(url)
        setUrl(u)
        toast.success('Photo updated')
      }}
      onRemove={() => setUrl(undefined)}
      onError={(m) => toast.danger(m)}
    />
  )
}

function Cover() {
  const [crop, setCrop] = useState<CropState>(INITIAL_CROP)
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <ImageCropper src={SAMPLE} aspect={16 / 9} shape="rect" value={crop} onChange={setCrop} height={260} />
      <code className="text-xs text-muted">
        zoom {crop.zoom.toFixed(2)} · x {crop.x.toFixed(2)} · y {crop.y.toFixed(2)} · {crop.rotation}°
      </code>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'avatar-upload',
  name: 'AvatarUpload / ImageCropper',
  group: 'Inputs & feedback',
  description:
    'Pick a picture, crop it in a dialog and save a square: the profile-photo flow every app has. `ImageCropper` alone crops covers and thumbnails at any aspect; `cropImage()` turns a crop into a Blob. Drag, arrow keys, wheel, slider and + / − move and zoom; R rotates.',
  covers: ['AntD Upload with ImgCrop', 'react-easy-crop', 'Mantine Avatar + Dropzone', 'profile photo settings'],
  builtFrom: ['Avatar', 'Button', 'Modal', 'Slider', 'Label'],
  props: [
    {
      component: 'AvatarUpload',
      rows: [
        { name: 'value', type: 'string', description: 'Current picture URL.' },
        { name: 'onChange', type: '(blob, url) => void', description: 'The cropped square, and an object URL to show at once (upload the blob).' },
        { name: 'onRemove', type: '() => void', description: 'Shows Remove when there is a picture.' },
        { name: 'fallback', type: 'ReactNode', description: 'Initials or an icon without a picture.' },
        { name: 'label / description', type: 'ReactNode', description: 'Text beside the avatar.' },
        { name: 'outputSize', type: 'number', default: '256', description: 'Side of the saved square, in px.' },
        { name: 'maxSize', type: 'number', default: '10 MB', description: 'Largest file accepted before cropping.' },
        { name: 'shape', type: '"circle" | "rect"', default: '"circle"', description: 'Avatar and crop mask shape.' },
        { name: 'onError', type: '(message) => void', description: 'Not an image, too big, or the export failed.' },
      ],
    },
    {
      component: 'ImageCropper',
      rows: [
        { name: 'src', type: 'string', description: 'Object URL of a picked file, or a CORS-enabled URL.' },
        { name: 'value / defaultValue / onChange', type: 'CropState', description: '{ zoom, x, y, rotation }; x and y in frame widths and heights.' },
        { name: 'aspect', type: 'number', default: '1', description: 'Width / height of the result.' },
        { name: 'shape', type: '"circle" | "rect"', default: '"circle"', description: 'Mask shape.' },
        { name: 'maxZoom / height', type: 'number', default: '4 / 300', description: 'Zoom limit and editing area height.' },
        { name: 'cropImage(src, crop, { aspect, width, type, quality })', type: 'Promise<Blob>', description: 'Renders the crop on a canvas.' },
      ],
    },
  ],
  a11y: [
    'The crop area is a focusable group: arrows move the picture (Shift for bigger steps), + and − zoom, R rotates; the instructions are its description.',
    'Zoom is a labelled slider; zoom and rotate buttons have names.',
    'The dialog traps focus and returns it to the Change button.',
  ],
  demos: [
    { title: 'Profile photo', description: 'Pick any picture from your computer.', Demo: Profile },
    { title: '16 : 9 cover crop', Demo: Cover },
  ],
}
