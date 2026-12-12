import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CalendarDate, CalendarDateTime, Time } from '@internationalized/date'
import { describe, expect, it, vi } from 'vitest'
import { PlannerPanel } from './planner-panel/component'
import { fromRRule, nextOccurrence, presetOf, TaskProperties, toRRule } from './task-properties/component'
import { dueCountdown, TaskRow } from './task-row/component'
import { TaskList, type TaskListItem } from './task-list/component'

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

describe('kit 0.1.3: TaskRow and TaskList', () => {
  it('counts down to the deadline and colours it by urgency', () => {
    expect(dueCountdown(new Date(0 + 90 * 60_000), 0)).toMatchObject({ urgency: 'soon', overdue: false, hours: 1, minutes: 30 })
    expect(dueCountdown(new Date(0), 3 * 86_400_000)).toMatchObject({ urgency: 'overdue', overdue: true, days: 3 })
    render(
      <ul>
        <TaskRow task={{ id: 'T-1', title: 'Ship', dueAt: new Date(Date.now() + 90 * 60_000) }} countdown />
        <TaskRow task={{ id: 'T-2', title: 'Late', dueAt: new Date(Date.now() - 2 * 86_400_000 - 60_000), done: true }} countdown />
      </ul>,
    )
    const time = screen.getByText('1 h 30 min left')
    expect(time.tagName).toBe('TIME')
    expect(time).toHaveAttribute('data-urgency', 'soon')
    expect(screen.queryByText(/overdue/)).not.toBeInTheDocument()
  })

  it('deletes with a button and restores from the trash', async () => {
    const onDelete = vi.fn()
    const onRestore = vi.fn()
    const { rerender } = render(
      <ul>
        <TaskRow task={{ id: 'T-1', title: 'Old task' }} onToggle={() => {}} onDelete={onDelete} onRestore={onRestore} />
      </ul>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Delete Old task' }))
    expect(onDelete).toHaveBeenCalledWith('T-1')
    rerender(
      <ul>
        <TaskRow task={{ id: 'T-1', title: 'Old task' }} onToggle={() => {}} onRestore={onRestore} deleted />
      </ul>,
    )
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Restore Old task' }))
    expect(onRestore).toHaveBeenCalledWith('T-1')
  })

  const ITEMS: TaskListItem[] = [
    { id: 'a', title: 'Alpha' },
    { id: 'b', title: 'Bravo' },
    { id: 'c', title: 'Charlie' },
    { id: 'd', title: 'Delta', parentId: 'a' },
  ]

  it('shows subtasks under their parent and picks rows in bulk, with Shift for a range', async () => {
    const onDelete = vi.fn()
    const onToggle = vi.fn()
    render(<TaskList items={ITEMS} onToggle={onToggle} onDelete={onDelete} onRestore={() => {}} selectable />)
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Alpha', 'Delta', 'Bravo', 'Charlie'])
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select Alpha' }))
    expect(screen.getByRole('group', { name: 'Bulk actions on tasks' })).toHaveTextContent('1 selected')
    // While picking, a click on a row picks it; Shift-click picks the range.
    const user = userEvent.setup()
    await user.keyboard('{Shift>}')
    await user.click(screen.getByText('Bravo'))
    await user.keyboard('{/Shift}')
    expect(screen.getByRole('group', { name: 'Bulk actions on tasks' })).toHaveTextContent('3 selected')
    await userEvent.click(screen.getByRole('button', { name: 'Complete' }))
    expect(onToggle.mock.calls).toEqual([
      ['a', true],
      ['d', true],
      ['b', true],
    ])
  })

  it('answers keyboard shortcuts', async () => {
    const onToggle = vi.fn()
    const onOpen = vi.fn()
    const onMakeSubtask = vi.fn()
    const onDelete = vi.fn()
    const user = userEvent.setup()
    render(<TaskList items={ITEMS} onToggle={onToggle} onOpen={onOpen} onMakeSubtask={onMakeSubtask} onDelete={onDelete} selectable shortcuts />)
    const rows = screen.getAllByRole('listitem')
    expect(rows[0]).toHaveAttribute('tabindex', '0')
    rows[0].focus()
    await user.keyboard('j')
    expect(rows[1]).toHaveFocus()
    await user.keyboard('j')
    expect(rows[2]).toHaveFocus()
    await user.keyboard('e')
    expect(onToggle).toHaveBeenLastCalledWith('b', true)
    await user.keyboard('{Enter}')
    expect(onOpen).toHaveBeenLastCalledWith('b')
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}')
    expect(onMakeSubtask).toHaveBeenLastCalledWith('b', 'a')
    await user.keyboard('x')
    expect(screen.getByRole('group', { name: 'Bulk actions on tasks' })).toHaveTextContent('1 selected')
    await user.keyboard('{Delete}')
    expect(onDelete).toHaveBeenCalledWith('b')
    await user.keyboard('?')
    expect(await screen.findByRole('dialog', { name: 'Keyboard shortcuts' })).toBeInTheDocument()
  })
})

describe('kit 0.1.3: TaskProperties', () => {
  it('works out repeats', () => {
    const fri = new CalendarDate(2026, 12, 11)
    expect(nextOccurrence({ freq: 'week', weekdays: [1, 2, 3, 4, 5] }, fri).toString()).toBe('2026-12-14')
    expect(nextOccurrence({ freq: 'week', interval: 2 }, fri).toString()).toBe('2026-12-25')
    expect(nextOccurrence({ freq: 'week', interval: 2, weekdays: [1, 5] }, new CalendarDate(2026, 12, 7)).toString()).toBe('2026-12-11')
    expect(nextOccurrence({ freq: 'month' }, new CalendarDate(2027, 1, 31)).toString()).toBe('2027-02-28')
    expect(toRRule({ freq: 'week', interval: 2, weekdays: [3, 1] })).toBe('FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE')
    expect(fromRRule('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR')).toEqual({ freq: 'week', weekdays: [1, 2, 3, 4, 5] })
    expect(presetOf({ freq: 'week', weekdays: [1, 2, 3, 4, 5] })).toBe('weekdays')
    expect(fromRRule('FREQ=HOURLY')).toBeNull()
  })

  it('edits colour, repeat, reminders and planned time', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    const { rerender } = render(
      <TaskProperties
        value={{ due: new CalendarDate(2030, 1, 7), dueTime: new Time(10), repeat: { freq: 'week', interval: 2 } }}
        onChange={onChange}
        withTime
        colors={[
          { id: 'red', label: 'Red', color: 'var(--chart-4)' },
          { id: 'blue', label: 'Blue', color: 'var(--chart-1)' },
        ]}
        repeats
        planned
        reminders={[0, 15, 1440]}
      />,
    )
    await user.click(screen.getByRole('radio', { name: 'Blue' }))
    expect(onChange).toHaveBeenLastCalledWith({ color: 'blue' })
    expect(screen.getByText(/Every 2 weeks · next/)).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: 'Completion' }))
    expect(onChange).toHaveBeenLastCalledWith({ repeat: { freq: 'week', interval: 2, from: 'completion' } })

    await user.click(screen.getByRole('button', { name: /Add a reminder/ }))
    await user.click(await screen.findByRole('option', { name: '15 min before' }))
    const added = onChange.mock.lastCall?.[0].reminders[0]
    expect(added.at.toString()).toBe('2030-01-07T09:45:00')
    expect(added.before).toBe(15)

    await user.click(screen.getByRole('button', { name: 'Add time' }))
    await user.click(screen.getByRole('button', { name: 'Add' }))
    const block = onChange.mock.lastCall?.[0].planned[0]
    expect(block.date.toString()).toBe('2030-01-07')
    expect(block.end.compare(block.start)).toBeGreaterThan(0)

    rerender(<TaskProperties value={{ reminders: [{ id: 'r1', at: new CalendarDateTime(2030, 1, 7, 9, 45) }] }} onChange={onChange} reminders={[15]} />)
    expect(screen.getByText('Set a due date to remind before it.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^Remove / }))
    expect(onChange).toHaveBeenLastCalledWith({ reminders: [] })
  })
})
