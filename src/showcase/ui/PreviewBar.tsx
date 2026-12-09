import { Surface, ToggleButton, ToggleButtonGroup } from '@heroui/react'

export const WIDTHS = [
  { id: 'full', label: 'Full', value: '100%' },
  { id: '1440', label: '1440', value: '1440px' },
  { id: '768', label: '768', value: '768px' },
  { id: '375', label: '375', value: '375px' },
] as const

export const widthValue = (id: string) => WIDTHS.find((w) => w.id === id)?.value ?? '100%'

export function PreviewBar({ width, setWidth, dir, setDir, note }: { width: string; setWidth: (w: string) => void; dir: 'ltr' | 'rtl'; setDir: (d: 'ltr' | 'rtl') => void; note: string }) {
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
      <span className="text-sm text-muted">{note}</span>
    </Surface>
  )
}
