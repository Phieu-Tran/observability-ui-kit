import { useState } from 'react'
import { CalendarDate, Time } from '@internationalized/date'
import { Button, Calendar, DateField, DatePicker, FieldError, Form, Input, Label, ListBox, Modal, Select, Switch, TextField, toast, type Key } from '@heroui/react'
import { TimePicker } from '../../composites/time-picker/component'
import type { CalEvent } from '../data/workspace'

const KINDS: { id: CalEvent['kind']; label: string }[] = [
  { id: 'meeting', label: 'Meeting' },
  { id: 'deploy', label: 'Release' },
  { id: 'oncall', label: 'On-call' },
  { id: 'holiday', label: 'Holiday' },
]

const hhmm = (t: Time) => t.toString().slice(0, 5)
const parse = (s: string | undefined, fallback: Time) => (s ? new Time(Number(s.slice(0, 2)), Number(s.slice(3, 5))) : fallback)

/** "New event" form: title, date, all-day switch, start/end times (end stays after start), kind. Opened from a picked slot, it starts filled in. */
export function NewEventModal({
  isOpen,
  onOpenChange,
  defaultDate,
  defaultStart,
  defaultEnd,
  defaultAllDay = false,
  onCreate,
}: {
  isOpen: boolean
  onOpenChange: (o: boolean) => void
  defaultDate: CalendarDate
  /** HH:MM */
  defaultStart?: string
  defaultEnd?: string
  defaultAllDay?: boolean
  onCreate: (e: CalEvent) => void
}) {
  const [date, setDate] = useState<CalendarDate | null>(defaultDate)
  const [allDay, setAllDay] = useState(defaultAllDay)
  const [start, setStart] = useState<Time | null>(parse(defaultStart, new Time(10, 0)))
  const [end, setEnd] = useState<Time | null>(parse(defaultEnd, new Time(10, 30)))
  const [kind, setKind] = useState<Key | null>('meeting')
  const endInvalid = Boolean(!allDay && start && end && end.compare(start) <= 0)

  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-md">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>New event</Modal.Heading>
            </Modal.Header>
            <Form
              className="flex flex-col"
              onSubmit={(e) => {
                e.preventDefault()
                if (!date || endInvalid) return
                const title = String(new FormData(e.currentTarget).get('title'))
                onCreate({ id: `ev${Date.now()}`, title, date: date.toString(), time: allDay || !start ? undefined : hhmm(start), end: allDay || !end ? undefined : hhmm(end), kind: kind as CalEvent['kind'] })
                toast.success(`“${title}” added on ${date.toString()}`)
                onOpenChange(false)
              }}
            >
              <Modal.Body className="flex flex-col gap-4">
                <TextField name="title" isRequired autoFocus>
                  <Label>Title</Label>
                  <Input placeholder="Sprint review" />
                  <FieldError />
                </TextField>
                <div className="grid grid-cols-2 gap-3">
                  <DatePicker value={date} onChange={setDate} isRequired>
                    <Label>Date</Label>
                    <DateField.Group>
                      <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
                      <DateField.Suffix>
                        <DatePicker.Trigger>
                          <DatePicker.TriggerIndicator />
                        </DatePicker.Trigger>
                      </DateField.Suffix>
                    </DateField.Group>
                    <DatePicker.Popover>
                      <Calendar aria-label="Event date">
                        <Calendar.Header>
                          <Calendar.YearPickerTrigger>
                            <Calendar.YearPickerTriggerHeading />
                            <Calendar.YearPickerTriggerIndicator />
                          </Calendar.YearPickerTrigger>
                          <Calendar.NavButton slot="previous" />
                          <Calendar.NavButton slot="next" />
                        </Calendar.Header>
                        <Calendar.Grid>
                          <Calendar.GridHeader>{(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}</Calendar.GridHeader>
                          <Calendar.GridBody>{(d) => <Calendar.Cell date={d} />}</Calendar.GridBody>
                        </Calendar.Grid>
                      </Calendar>
                    </DatePicker.Popover>
                  </DatePicker>
                  <Select value={kind} onChange={setKind}>
                    <Label>Kind</Label>
                    <Select.Trigger>
                      <Select.Value />
                      <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                      <ListBox>
                        {KINDS.map((k) => (
                          <ListBox.Item key={k.id} id={k.id} textValue={k.label}>
                            {k.label}
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                        ))}
                      </ListBox>
                    </Select.Popover>
                  </Select>
                </div>
                <Switch isSelected={allDay} onChange={setAllDay}>
                  <Switch.Content>
                    <Switch.Control>
                      <Switch.Thumb />
                    </Switch.Control>
                    All day
                  </Switch.Content>
                </Switch>
                {!allDay && (
                  <div className="grid grid-cols-2 gap-3">
                    <TimePicker
                      label="Starts"
                      value={start}
                      onChange={(t) => {
                        // Keep the length of the event when the start moves.
                        if (t && start && end) {
                          const len = end.hour * 60 + end.minute - (start.hour * 60 + start.minute)
                          const m = Math.min(23 * 60 + 59, t.hour * 60 + t.minute + Math.max(len, 15))
                          setEnd(new Time(Math.floor(m / 60), m % 60))
                        }
                        setStart(t)
                      }}
                      minuteStep={15}
                      isRequired
                      presets={[
                        { label: '09:00', value: new Time(9, 0) },
                        { label: '13:30', value: new Time(13, 30) },
                        { label: '16:00', value: new Time(16, 0) },
                      ]}
                    />
                    <TimePicker label="Ends" value={end} onChange={setEnd} minuteStep={15} isRequired minValue={start ?? undefined} isInvalid={endInvalid} errorMessage="Ends after it starts" />
                  </div>
                )}
              </Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="secondary">
                  Cancel
                </Button>
                <Button type="submit" isDisabled={endInvalid}>
                  Add event
                </Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}
