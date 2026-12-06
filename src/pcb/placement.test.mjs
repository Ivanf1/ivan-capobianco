import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolveY } from './placement.ts'

test('ratio placement follows any rail height', () => {
  const component = { id: 'm', kind: 'mount', x: 1, y: { mode: 'ratio', value: .8 } }
  assert.ok(Math.abs(resolveY(component, 1080) - 774.4) < 1e-9)
  assert.ok(Math.abs(resolveY(component, 2200) - 1670.4) < 1e-9)
})

test('anchor placement stays attached to the page edge', () => {
  const component = { id: 'm', kind: 'mount', x: 1, y: { mode: 'anchor', anchor: 'bottom', offset: 32 } }
  assert.equal(resolveY(component, 1800), 1746)
})

test('legacy numeric placement remains supported', () => {
  const component = { id: 'm', kind: 'mount', x: 1, y: 23 }
  assert.equal(resolveY(component, 1080), 23)
})
