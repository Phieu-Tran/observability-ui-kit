import { blocks, composites, observability, templates } from '../catalog'
import { LayerList } from './LayerList'

// These lists read the catalog, which loads every doc.tsx; keeping them in their own module lets App load it lazily.
export const CompositesList = () => (
  <LayerList title="Layer 2 · Composites" intro="Components HeroUI does not ship, built from HeroUI primitives to cover Ant Design and Tabler." items={[...composites, ...observability]} />
)
export const BlocksList = () => (
  <LayerList title="Layer 3 · Blocks" intro="Reusable page sections. Data comes in through props and actions go out through callbacks, so a block can be copied into another project as is." items={blocks} />
)
export const TemplatesList = () => <LayerList title="Layer 4 · Templates" intro="Complete pages in 9 packs, including observability." items={templates} />
