'use client'

import type { HTMLAttributes } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'

const stack = tv({
  base: 'flex',
  variants: {
    direction: { row: 'flex-row', column: 'flex-col' },
    gap: { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-8' },
    align: { start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch', baseline: 'items-baseline' },
    justify: { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between', around: 'justify-around' },
    wrap: { true: 'flex-wrap' },
  },
  defaultVariants: { direction: 'column', gap: 'md', align: 'stretch', justify: 'start' },
})

export type StackProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof stack>

/** Flex container with a spacing scale (AntD Flex / Space). */
export function Stack({ direction, gap, align, justify, wrap, className, ...rest }: StackProps) {
  return <div className={stack({ direction, gap, align, justify, wrap, className })} {...rest} />
}

const COLS = {
  1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4', 6: 'grid-cols-6', 12: 'grid-cols-12',
} as const
const SM = { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4', 6: 'sm:grid-cols-6', 12: 'sm:grid-cols-12' } as const
const MD = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4', 6: 'md:grid-cols-6', 12: 'md:grid-cols-12' } as const
const LG = { 1: 'lg:grid-cols-1', 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 6: 'lg:grid-cols-6', 12: 'lg:grid-cols-12' } as const
const XL = { 1: 'xl:grid-cols-1', 2: 'xl:grid-cols-2', 3: 'xl:grid-cols-3', 4: 'xl:grid-cols-4', 6: 'xl:grid-cols-6', 12: 'xl:grid-cols-12' } as const
const GAP = { none: 'gap-0', sm: 'gap-2', md: 'gap-4', lg: 'gap-6' } as const

type Cols = keyof typeof COLS
export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  /** Columns, or columns per breakpoint (mobile first). */
  cols?: Cols | { base?: Cols; sm?: Cols; md?: Cols; lg?: Cols; xl?: Cols }
  gap?: keyof typeof GAP
}

/** Responsive CSS grid (AntD Row/Col, Tabler grid, bento layouts). */
export function Grid({ cols = 1, gap = 'md', className = '', ...rest }: GridProps) {
  const c = typeof cols === 'number' ? { base: cols } : cols
  const classes = [
    'grid',
    COLS[c.base ?? 1],
    c.sm && SM[c.sm],
    c.md && MD[c.md],
    c.lg && LG[c.lg],
    c.xl && XL[c.xl],
    GAP[gap],
    className,
  ]
  return <div className={classes.filter(Boolean).join(' ')} {...rest} />
}
