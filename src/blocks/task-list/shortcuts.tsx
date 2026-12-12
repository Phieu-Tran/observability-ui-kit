'use client'

import { Fragment } from 'react'
import { Kbd } from '@heroui/react'
import type { DomProps } from '../../composites/_dom/dom'
import { useKitI18n, type KitMessageKey } from '../../composites/_i18n/i18n'

type Key = string | { mod: 'command' | 'ctrl' | 'shift' | 'option'; key: string }

/** The keys TaskList answers when `shortcuts` is on (Todoist, Linear and Gmail use the same letters). */
export const TASK_SHORTCUTS: { keys: Key[][]; label: KitMessageKey }[] = [
  { keys: [['J'], ['↓']], label: 'shortcut.next' },
  { keys: [['K'], ['↑']], label: 'shortcut.previous' },
  { keys: [[{ mod: 'shift', key: 'J' }], [{ mod: 'shift', key: '↓' }]], label: 'shortcut.extend' },
  { keys: [['X'], ['Space']], label: 'shortcut.select' },
  { keys: [[{ mod: 'ctrl', key: 'A' }]], label: 'shortcut.selectAll' },
  { keys: [['Enter'], ['O']], label: 'shortcut.open' },
  { keys: [['E']], label: 'shortcut.complete' },
  { keys: [['Delete'], ['Backspace']], label: 'shortcut.delete' },
  { keys: [[{ mod: 'option', key: '→' }]], label: 'shortcut.indent' },
  { keys: [[{ mod: 'option', key: '←' }]], label: 'shortcut.outdent' },
  { keys: [[{ mod: 'ctrl', key: 'Z' }]], label: 'shortcut.undo' },
  { keys: [['Esc']], label: 'shortcut.clear' },
  { keys: [['?']], label: 'shortcut.help' },
]

export interface TaskShortcutsProps extends DomProps {
  className?: string
}

/** The TaskList keyboard shortcuts as a list of keys and what they do; put it in a dialog or a help page. */
export function TaskShortcuts({ className, ...rest }: TaskShortcutsProps) {
  const { t } = useKitI18n()
  return (
    <dl {...rest} className={['grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 text-sm', className].filter(Boolean).join(' ')}>
      {TASK_SHORTCUTS.map((s) => (
        <Fragment key={s.label}>
          <dt className="flex flex-wrap items-center gap-1">
            {s.keys.map((combo, i) => (
              <Fragment key={i}>
                {i > 0 && <span className="text-xs text-muted">/</span>}
                {combo.map((k, j) =>
                  typeof k === 'string' ? (
                    <Kbd key={j}>
                      <Kbd.Content>{k}</Kbd.Content>
                    </Kbd>
                  ) : (
                    <Kbd key={j}>
                      <Kbd.Abbr keyValue={k.mod} />
                      <Kbd.Content>{k.key}</Kbd.Content>
                    </Kbd>
                  ),
                )}
              </Fragment>
            ))}
          </dt>
          <dd className="m-0 text-muted">{t(s.label)}</dd>
        </Fragment>
      ))}
    </dl>
  )
}
