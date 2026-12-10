import type { CompositeDoc } from '../composites/types'

/** Layer 3 groups, after Tailwind Plus / Tabler page sections. */
export const BLOCK_GROUPS = ['Page frame', 'Data', 'Forms', 'Commerce', 'Content', 'Marketing', 'Notices'] as const
export type BlockGroup = (typeof BLOCK_GROUPS)[number]

/**
 * Showcase metadata each block exports from its `doc.tsx`. Same shape as a composite's doc.
 * A block is a page section: data comes in through props, actions go out through callbacks;
 * it never fetches, routes or reads app state, so it can be copied into another project as is.
 */
export interface BlockDoc extends Omit<CompositeDoc, 'group'> {
  group: BlockGroup
}
