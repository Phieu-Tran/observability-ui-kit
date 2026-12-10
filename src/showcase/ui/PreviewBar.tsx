import { Surface, ToggleButton, ToggleButtonGroup } from '@heroui/react'

export const WIDTHS = [
  { id: 'full', label: 'Full', value: '100%' },
  { id: '1440', label: '1440', value: '1440px' },
  { id: '768', label: '768', value: '768px' },
  { id: '375', label: '375', value: '375px' },
] as const

export const widthValue = (id: string) => WIDTHS.find((w) => w.id === id)?.value ?? '100%'

/** Languages the preview can switch to: the kit ships English and Vietnamese words (src/composites/_i18n). */
export const LOCALES = [
  { id: 'en-US', label: 'EN', name: 'English' },
  { id: 'vi-VN', label: 'VI', name: 'Tiếng Việt' },
] as const

export function PreviewBar({
  width,
  setWidth,
  dir,
  setDir,
  locale,
  setLocale,
  note,
}: {
  width: string
  setWidth: (w: string) => void
  dir: 'ltr' | 'rtl'
  setDir: (d: 'ltr' | 'rtl') => void
  locale: string
  setLocale: (l: string) => void
  note: string
}) {
  return (
    <Surface variant="secondary" className="flex flex-wrap items-center gap-4 rounded-2xl p-4">
      <span className="text-sm font-medium">Preview</span>
      <ToggleButtonGroup aria-label="Preview width" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[width]} onSelectionChange={(k) => setWidth(String([...k][0] ?? 'full'))}>
        {WIDTHS.map((w, i) => (
          <ToggleButton key={w.id} id={w.id}>
            {i > 0 && <ToggleButtonGroup.Separator />}
            {w.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <ToggleButtonGroup aria-label="Text direction" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[dir]} onSelectionChange={(k) => setDir(([...k][0] as 'ltr' | 'rtl') ?? 'ltr')}>
        <ToggleButton id="ltr">LTR</ToggleButton>
        <ToggleButton id="rtl">
          <ToggleButtonGroup.Separator />
          RTL
        </ToggleButton>
      </ToggleButtonGroup>
      <ToggleButtonGroup aria-label="Language" size="sm" selectionMode="single" disallowEmptySelection selectedKeys={[locale]} onSelectionChange={(k) => setLocale(String([...k][0] ?? 'en-US'))}>
        {LOCALES.map((l, i) => (
          <ToggleButton key={l.id} id={l.id} aria-label={l.name}>
            {i > 0 && <ToggleButtonGroup.Separator />}
            {l.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      <span className="text-sm text-muted">{note}</span>
    </Surface>
  )
}
