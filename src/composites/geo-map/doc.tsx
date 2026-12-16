import { useState } from 'react'
import type { CompositeDoc } from '../types'
import { GeoMap, type GeoMarker } from './component'

const PROBES: GeoMarker[] = [
  { id: 'sgp', label: 'Singapore', lat: 1.35, lon: 103.82, status: '18 of 18 checks OK' },
  { id: 'hcm', label: 'Ho Chi Minh City', lat: 10.82, lon: 106.63, status: '18 of 18 checks OK' },
  { id: 'tyo', label: 'Tokyo', lat: 35.68, lon: 139.69, status: '18 of 18 checks OK' },
  { id: 'fra', label: 'Frankfurt', lat: 50.11, lon: 8.68, tone: 'warning', status: '16 of 18 checks OK', pulse: true },
  { id: 'iad', label: 'Virginia', lat: 39.04, lon: -77.49, status: '18 of 18 checks OK' },
  { id: 'syd', label: 'Sydney', lat: -33.87, lon: 151.21, tone: 'muted', status: 'No data for 12 minutes' },
  { id: 'gru', label: 'São Paulo', lat: -23.55, lon: -46.63, tone: 'danger', status: '9 of 18 checks OK', pulse: true },
]

function Regions() {
  const [picked, setPicked] = useState<string | null>('fra')
  const regions: GeoMarker[] = [
    { id: 'fra', label: 'eu-central-1', lat: 50.11, lon: 8.68, slot: 0, size: 'lg' },
    { id: 'dub', label: 'eu-west-1', lat: 53.35, lon: -6.26, slot: 1, size: 'lg' },
    { id: 'sto', label: 'eu-north-1', lat: 59.33, lon: 18.07, slot: 2, size: 'lg' },
    { id: 'mil', label: 'eu-south-1', lat: 45.46, lon: 9.19, slot: 3, size: 'lg' },
  ]
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <GeoMap aria-label="European regions" bounds="fit" aspect={1.6} padding={8} markers={regions} arcs={[{ from: 'fra', to: 'dub', slot: 0 }, { from: 'fra', to: 'sto', slot: 0, dashed: true }]} selectedId={picked} onMarkerPress={(m) => setPicked(m.id)} showLabels />
      <span className="text-sm text-muted">Primary: {regions.find((r) => r.id === picked)?.label}</span>
    </div>
  )
}

export const doc: CompositeDoc = {
  slug: 'geo-map',
  name: 'GeoMap',
  group: 'Charts',
  description:
    'A dotted world map with status markers and arcs: where the probes, regions, data centres or users are, and which of them have a problem. The land is a 3.8 kB mask drawn as dots, so it needs no map library, tiles or network, works on closed networks, and looks the same in light and dark. Markers are buttons with a tooltip.',
  covers: ['HeroUI Pro Geographic Map', 'Grafana Geomap', 'Datadog synthetics locations', 'Vercel and Cloudflare region maps'],
  builtFrom: ['SVG', 'Tooltip', 'React Aria Button', 'Natural Earth land (public domain)', 'semantic tokens'],
  props: [
    {
      component: 'GeoMap',
      rows: [
        { name: 'markers', type: 'GeoMarker[]', description: '{ id, lat, lon, label, tone?, slot?, size?, status?, details?, pulse? }' },
        { name: 'markers[].tone', type: "'accent' | 'success' | 'warning' | 'danger' | 'muted'", default: "'accent'", description: 'Status colour: accent is normal, muted is no data. Say it in words with status.' },
        { name: 'markers[].slot', type: 'number', description: 'Palette slot when the marker tells who (a region), not how; wins over tone.' },
        { name: 'markers[].status / details', type: 'string / ReactNode', description: 'Spoken and shown in the tooltip; details adds more to the tooltip.' },
        { name: 'arcs', type: '{ from, to, tone?, slot?, dashed? }[]', description: 'Curved lines between markers (probe → target, primary → replica).' },
        { name: 'bounds', type: "'world' | 'fit' | { north, south, west, east }", default: "'world'", description: 'Whole world, just around the markers, or a box.' },
        { name: 'aspect / padding', type: 'number', default: '2 / 10', description: 'Width ÷ height for fit and box; degrees of margin for fit.' },
        { name: 'selectedId / onMarkerPress', type: 'string / (m) => void', description: 'Make markers select something (a region, a table filter).' },
        { name: 'showLabels', type: "boolean | 'selected'", default: 'false', description: 'Names next to markers.' },
      ],
    },
  ],
  a11y: [
    'A named group; the land and arcs are decorative, each marker is a button named "Frankfurt, 16 of 18 checks OK", so the map reads as a list of places with their status.',
    'Tooltips open on hover and keyboard focus; a warning or danger marker without status text still says "Warning" or "Problem".',
    'The pulse ring stops for prefers-reduced-motion. For street-level detail use a tile map (MapLibre) instead.',
  ],
  demos: [
    { title: 'Probe locations (world)', description: 'Status per location; hover or Tab to a marker.', Demo: () => <GeoMap aria-label="Probe locations" markers={PROBES} arcs={[{ from: 'fra', to: 'hcm', tone: 'warning', dashed: true }, { from: 'gru', to: 'sgp', tone: 'danger', dashed: true }]} className="max-w-3xl" /> },
    { title: 'Regions, fitted and selectable', description: 'Categorical colours, labels and arcs between regions.', Demo: Regions },
  ],
}
