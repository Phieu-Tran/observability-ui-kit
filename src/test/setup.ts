import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

// Pages are lazy chunks: the first one a test opens is transformed on demand, and under a full parallel run (one worker per
// test file, 25+ files) that can take over 10 s on a laptop, so give findBy* up to 25 s.
configure({ asyncUtilTimeout: 25_000 })

// jsdom lacks these browser APIs that React Aria / theme hook touch.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}
class RO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
;(globalThis as any).ResizeObserver ??= RO

// React Aria's shared-element transitions call Web Animations, which jsdom lacks.
if (!Element.prototype.getAnimations) {
  Element.prototype.getAnimations = () => []
}

// jsdom does not implement scrolling.
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}
window.scrollTo = (() => {}) as typeof window.scrollTo
