import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { I18nProvider } from '@heroui/react'
import { KitI18nProvider, useKitI18n, en, vi } from './_i18n/i18n'
import { DataTable } from '../blocks/data-table/component'
import { LogViewer } from '../domains/observability/log-viewer/component'

function Probe() {
  const { t, number, time, locale } = useKitI18n()
  return (
    <p>
      {locale} | {t('table.summary', { from: 1, to: 10, total: number(1234) })} | {time(new Date(2026, 11, 10, 14, 5))}
    </p>
  )
}

const rows = Array.from({ length: 12 }, (_, i) => ({ id: `r${i}`, name: `Row ${i}` }))
const table = <DataTable aria-label="People" columns={[{ id: 'name', header: 'Name', isRowHeader: true, cell: (r: (typeof rows)[number]) => r.name }]} rows={rows} getRowId={(r) => r.id} pageSize={10} />

describe('i18n', () => {
  it('every language has every word', () => {
    expect(Object.keys(vi).sort()).toEqual(Object.keys(en).sort())
    for (const [k, v] of Object.entries(vi)) {
      // Placeholders must survive translation.
      const names = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()
      expect(names(v), k).toEqual(names(en[k as keyof typeof en]))
    }
  })

  it('speaks English outside a provider, even when the locale is Vietnamese', () => {
    render(
      <I18nProvider locale="vi-VN">
        <Probe />
      </I18nProvider>,
    )
    // Words stay English; numbers and times follow the locale.
    expect(screen.getByText(/vi-VN \| Showing 1–10 of 1\.234 \| 14:05/)).toBeInTheDocument()
  })

  it('KitI18nProvider switches words, numbers and times', () => {
    render(
      <KitI18nProvider locale="vi-VN">
        <Probe />
      </KitI18nProvider>,
    )
    expect(screen.getByText(/vi-VN \| Hiển thị 1–10 trên 1\.234 \| 14:05/)).toBeInTheDocument()
  })

  it('messages override single words and fall back for the rest', () => {
    render(
      <KitI18nProvider locale="vi-VN" messages={{ 'table.summary': '{from}–{to} / {total}' }}>
        {table}
        <LogViewer lines={[]} />
      </KitI18nProvider>,
    )
    expect(screen.getByText('1–10 / 12')).toBeInTheDocument()
    expect(screen.getByText('Chưa có dòng nào.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Trang sau' })).toBeInTheDocument()
  })

  it('components keep English by default', () => {
    render(table)
    expect(screen.getByText('Showing 1–10 of 12')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument()
  })
})
