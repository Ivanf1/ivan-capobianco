import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scrollProgress, glowPosition } from './glow.ts'

test('scroll start, midpoint, and end map to rail progress', () => {
  assert.equal(scrollProgress(0, 2000, 1000), 0)
  assert.equal(scrollProgress(500, 2000, 1000), .5)
  assert.equal(scrollProgress(1000, 2000, 1000), 1)
  assert.equal(glowPosition(0, 1080), 100)
  assert.equal(glowPosition(.5, 1080), 570)
  assert.equal(glowPosition(1, 1080), 1040)
})
test('overscroll and pages without scroll remain bounded', () => {
  assert.equal(scrollProgress(-80, 2000, 1000), 0)
  assert.equal(scrollProgress(1200, 2000, 1000), 1)
  assert.equal(scrollProgress(0, 800, 1000), 0)
  assert.equal(scrollProgress(0, 1000, 1000), 0)
  assert.equal(scrollProgress(NaN, 2000, 1000), 0)
})
test('reverse scroll retraces the same position; resize recalculates progress', () => {
  const position = top => glowPosition(scrollProgress(top, 2000, 1000), 1080)
  assert.ok(position(600) > position(300))
  assert.equal(position(300), position(300))
  assert.equal(scrollProgress(500, 3000, 1000), .25)
})

test('LED follows the glow at its connected pin, fades, and returns to off', async () => {
  const { componentGlow } = await import('./glow.ts')
  const led = { id: 'D1', kind: 'led', x: 38, y: 144, interaction: { trigger: 'glow', effect: 'illuminate', pin: 'anode' } }
  assert.equal(componentGlow(led, 100, ['anode']), 0)
  assert.ok(Math.abs(componentGlow(led, 201.5, ['anode']) - 1) < 1e-10)
  assert.ok(componentGlow(led, 218, ['anode']) > .45)
  assert.equal(componentGlow(led, 300, ['anode']), 0)
  assert.equal(componentGlow(led, 201.5, []), 0)
  assert.equal(componentGlow({...led, interaction: undefined}, 201.5, ['anode']), 0)
  assert.equal(componentGlow({...led, interaction: {...led.interaction, pin: 'missing'}}, 201.5, ['missing']), 0)
  assert.ok(Math.abs(componentGlow({...led, y: 200, scale: 2}, 331.5, ['anode']) - 1) < 1e-10)
})

test('pushbutton press tracks its routed B1 pin and releases after the glow passes', async () => {
  const { componentGlow } = await import('./glow.ts')
  const { rails } = await import('./layout.ts')
  const { routeRail } = await import('./routing.ts')
  const button = rails.right.components.find(component => component.id === 'SW1')
  assert.equal(button.interaction.effect, 'press')
  const routes = routeRail(rails.right).routes
  const pins = rails.right.connections.filter(connection => routes.some(route => route.id === connection.id))
    .flatMap(connection => [connection.from, connection.to]).filter(endpoint => endpoint.component === button.id).map(endpoint => endpoint.pin)
  assert.equal(componentGlow(button, 300, pins), 0)
  assert.ok(Math.abs(componentGlow(button, 403.5, pins) - 1) < 1e-10)
  assert.equal(componentGlow(button, 500, pins), 0)
  assert.equal(componentGlow(button, 403.5, []), 0)
})

test('jumper light band aligns with board traces after moving and scaling', async () => {
  const { conductorBand } = await import('./glow.ts')
  for (const scale of [0.6, 1, 2]) {
    const component = {id:'J1',kind:'connector',x:30,y:792,scale}
    const band = conductorBand(component, 832)
    assert.ok(Math.abs(component.y + band.y * scale - (832 - 55)) < 1e-10)
    assert.equal(band.height * scale, 110)
  }
})
