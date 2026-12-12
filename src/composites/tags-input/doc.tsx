import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { TagsInput } from './component'

const SKILLS = ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'PostgreSQL', 'Kubernetes', 'Go', 'Python', 'GraphQL', 'Figma']

function Controlled() {
  const [tags, setTags] = useState(['React', 'TypeScript'])
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <TagsInput label="Skills" value={tags} onChange={setTags} suggestions={SKILLS} description="Enter or a comma adds a tag. Paste a list to add many." />
      <span className="text-xs text-muted">{tags.length} tags: {tags.join(', ')}</span>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'tags-input',
  name: 'TagsInput',
  group: 'Inputs & feedback',
  description:
    'A free-text list of tags: Enter or a comma adds one, Backspace removes the last, pasted lists split into tags. Optional suggestions, a fixed vocabulary, a limit, duplicates kept out and your own validation (emails, domains).',
  covers: ['Mantine TagsInput', 'AntD Select mode="tags"', 'Chakra TagInput'],
  builtFrom: ['TagGroup', 'Tag', 'Label', 'semantic tokens'],
  props: [
    {
      component: 'TagsInput',
      rows: [
        { name: 'value / defaultValue / onChange', type: 'string[]', description: 'The tags.' },
        { name: 'label / aria-label / description', type: 'ReactNode', description: 'Field label (or a hidden name) and help.' },
        { name: 'suggestions', type: 'string[]', description: 'Offered while typing; ↑ ↓ pick, Enter adds.' },
        { name: 'suggestionsOnly', type: 'boolean', default: 'false', description: 'Only tags from the list.' },
        { name: 'maxTags', type: 'number', description: 'Limit; the input disables at it.' },
        { name: 'separators', type: 'string[]', default: '[","]', description: 'Keys that end a tag besides Enter; also used to split pasted text.' },
        { name: 'validate', type: '(tag) => string | true', description: 'Return an error message to refuse a tag.' },
        { name: 'lowercase / unique', type: 'boolean', default: 'false / true', description: 'Lower-case tags; refuse duplicates (case-insensitive).' },
        { name: 'name', type: 'string', description: 'Adds a hidden input with the tags joined by commas, for plain forms.' },
        { name: 'isInvalid / errorMessage / isDisabled', type: 'boolean / ReactNode', description: 'Validation and disabled states.' },
      ],
    },
  ],
  a11y: [
    'Tags are a TagGroup: arrow keys move between them and Delete or Backspace removes the focused one.',
    'With suggestions the input is a combobox with aria-activedescendant on the open list.',
    'A refused tag shows its reason as an alert under the field.',
  ],
  demos: [
    { title: 'With suggestions', Demo: Controlled },
    {
      title: 'Emails, validated, at most 5',
      Demo: () => (
        <TagsInput
          className="max-w-md"
          label="Invite by email"
          placeholder="name@company.com"
          lowercase
          maxTags={5}
          separators={[',', ' ', ';']}
          validate={(tag) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag) ? true : `“${tag}” is not an email address.`)}
        />
      ),
    },
    {
      title: 'Fixed vocabulary',
      Demo: () => <TagsInput className="max-w-md" label="Regions" suggestions={['eu-west-1', 'eu-central-1', 'us-east-1', 'us-west-2', 'ap-southeast-1']} suggestionsOnly defaultValue={['eu-west-1']} />,
    },
  ],
}
