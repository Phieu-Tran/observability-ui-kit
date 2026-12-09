import { Fragment, type ReactNode } from 'react'
import { Kbd, Link } from '@heroui/react'

/** Inline markdown used in the HeroUI docs: `code`, **bold**, [links](url) and <kbd>. */
export function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = []
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)|<kbd>([^<]+)<\/kbd>/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    if (m[1] !== undefined) parts.push(<code key={i++} className="rounded bg-default px-1 py-0.5 font-mono text-[0.85em]">{m[1]}</code>)
    else if (m[2] !== undefined) parts.push(<strong key={i++}>{m[2]}</strong>)
    else if (m[3] !== undefined) {
      const href = m[4].startsWith('./') ? `https://heroui.com/docs/react/components/${m[4].slice(2).replace(/\.mdx?$/, '')}` : m[4]
      parts.push(
        <Link key={i++} href={href} target="_blank" rel="noreferrer">
          {m[3]}
        </Link>,
      )
    } else if (m[5] !== undefined) parts.push(<Kbd key={i++}>{m[5]}</Kbd>)
    last = re.lastIndex
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts.map((p, k) => <Fragment key={k}>{p}</Fragment>)}</>
}

/** Block markdown: paragraphs, bullet lists and ### sub-headings. Enough for the docs' prose sections. */
export function Markdown({ source }: { source: string }) {
  const blocks = source.replace(/```[\s\S]*?```/g, '').split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
  return (
    <div className="flex flex-col gap-3 text-sm leading-6">
      {blocks.map((b, i) => {
        if (b.startsWith('### ')) return <h4 key={i} className="font-semibold">{b.slice(4)}</h4>
        const lines = b.split('\n')
        if (lines.every((l) => /^\s*[-*] /.test(l))) {
          return (
            <ul key={i} className="ms-5 list-disc space-y-1">
              {lines.map((l, j) => (
                <li key={j}>
                  <Inline text={l.replace(/^\s*[-*] /, '')} />
                </li>
              ))}
            </ul>
          )
        }
        if (b.startsWith('|')) return null
        return (
          <p key={i}>
            <Inline text={lines.join(' ')} />
          </p>
        )
      })}
    </div>
  )
}
