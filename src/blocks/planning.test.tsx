import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalendarDate } from '@internationalized/date'
import { describe, expect, it, vi } from 'vitest'
import { PlannerPanel } from './planner-panel/component'
import { TaskProperties } from './task-properties/component'
import { TaskRow } from './task-row/component'

describe('TaskRow', () => {
  it('keeps checking off and opening as two targets', async () => {
    const onToggle = vi.fn()
    const onOpen = vi.fn()
    render(
      <ul>
        <TaskRow task={{ id: 'T-1', title: 'Write postmortem', subtasks: { done: 2, total: 5 }, due: 'Dec 8', overdue: true }} onToggle={onToggle} onOpen={onOpen} selected draggable />
      </ul>,
    )
    await userEvent.click(screen.getByRole('checkbox', { name: 'Write postmortem' }))
    expect(onToggle).toHaveBeenCalledWith('T-1', true)
    await userEvent.click(screen.getByRole('button', { name: 'Open Write postmortem' }))
    expect(onOpen).toHaveBeenCalledWith('T-1')
    expect(screen.getByRole('listitem')).toHaveAttribute('aria-current', 'true')
    expect(screen.getByLabelText('2 of 5 subtasks')).toBeInTheDocument()
    expect(screen.getByText('Overdue · Dec 8')).toBeInTheDocument()
  })

  it('opens from anywhere on the row except the checkbox', async () => {
    const onToggle = vi.fn()
    const onOpen = vi.fn()
    render(
      <ul>
        <TaskRow task={{ id: 'T-2', title: 'Rotate keys', due: 'Dec 12' }} onToggle={onToggle} onOpen={onOpen} />
      </ul>,
    )
    await userEvent.click(screen.getByText('Dec 12'))
    expect(onOpen).toHaveBeenCalledWith('T-2')
    onOpen.mockClear()
    await userEvent.click(screen.getByRole('checkbox', { name: 'Rotate keys' }))
    expect(onToggle).toHaveBeenCalledWith('T-2', true)
    expect(onOpen).not.toHaveBeenCalled()
  })

  it('without onOpen, the title ticks like a checklist', async () => {
    const onToggle = vi.fn()
    render(
      <ul>
        <TaskRow task={{ id: 'T-3', title: 'Invite your team' }} onToggle={onToggle} />
      </ul>,
    )
    await userEvent.click(screen.getByText('Invite your team'))
    expect(onToggle).toHaveBeenCalledWith('T-3', true)
  })
})

describe('TaskProperties', () => {
  it('reports only the property that changed', async () => {
    const onChange = vi.fn()
    render(
      <TaskProperties
        value={{ status: 'todo', due: new CalendarDate(2026, 12, 11), labels: ['docs'] }}
        onChange={onChange}
        statuses={[
          { id: 'todo', label: 'To do' },
          { id: 'done', label: 'Done' },
        ]}
        labels={[
          { id: 'docs', label: 'docs' },
          { id: 'infra', label: 'infra' },
        ]}
      />,
    )
    expect(screen.getByRole('region', { name: 'Properties' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Clear date' }))
    expect(onChange).toHaveBeenLastCalledWith({ due: null })
    await userEvent.click(screen.getByRole('row', { name: 'infra' }))
    expect(onChange).toHaveBeenLastCalledWith({ labels: ['docs', 'infra'] })
    expect(screen.queryByText('Assignee')).not.toBeInTheDocument()
  })
})

describe('PlannerPanel', () => {
  const items = [
    { id: 'a', title: 'Đổi chứng chỉ staging', group: 'Overdue', overdue: true, meta: 'Due Dec 8' },
    { id: 'b', title: 'Write postmortem', group: 'This week' },
  ]

  it('schedules with a button and searches without accents', async () => {
    const onSchedule = vi.fn()
    render(<PlannerPanel items={items} onSchedule={onSchedule} searchable />)
    expect(screen.getByRole('complementary', { name: 'Plan' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Schedule Write postmortem' }))
    expect(onSchedule).toHaveBeenCalledWith('b')
    await userEvent.type(screen.getByRole('searchbox', { name: 'Find a task' }), 'doi chung')
    expect(screen.getByText('Đổi chứng chỉ staging')).toBeInTheDocument()
    expect(screen.queryByText('Write postmortem')).not.toBeInTheDocument()
  })

  it('says when there is nothing to plan', () => {
    render(<PlannerPanel items={[]} />)
    expect(screen.getByText('Nothing left to plan.')).toBeInTheDocument()
  })
})
