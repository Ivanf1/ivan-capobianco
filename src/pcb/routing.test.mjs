import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rails } from './layout.ts'
import { resolvePin, routeRail } from './routing.ts'

test('all declared connections have valid routes', () => {
  for (const rail of Object.values(rails)) {
    const result = routeRail(rail)
    assert.deepEqual(result.issues, [])
    assert.equal(result.routes.length, rail.connections.length)
    for (const route of result.routes) {
      const connection = rail.connections.find(c => c.id === route.id)
      for (const [actual, endpoint] of [[route.points[0], connection.from], [route.points.at(-1), connection.to]]) {
        const expected = resolvePin(rail.components, endpoint)
        assert.equal(actual.x, expected.x)
        assert.equal(actual.y, expected.y)
      }
    }
  }
})
const sample = () => ({ components: [{id:'a',kind:'via',x:20,y:20},{id:'b',kind:'via',x:20,y:200}], connections:[{id:'wire',from:{component:'a',pin:'pad'},to:{component:'b',pin:'pad'},lane:10}] })
test('moving and scaling changes endpoints without editing routes', () => {
  const rail = sample()
  rail.components[1] = {...rail.components[1],x:40,y:250,scale:2}
  const result = routeRail(rail)
  assert.deepEqual(result.issues, [])
  assert.equal(result.routes[0].points.at(-1).x,52)
  assert.equal(result.routes[0].points.at(-1).y,262)
})
test('removing a component omits dangling traces and reports the missing pin', () => {
  const rail = sample(); rail.components.pop()
  const result = routeRail(rail)
  assert.equal(result.routes.length,0)
  assert.match(result.issues[0],/Missing component or pin/)
})
test('adding an obstacle detects invalid routes', () => {
  const rail = sample(); rail.components.push({id:'obstacle',kind:'mount',x:2,y:100})
  assert.match(routeRail(rail).issues[0],/blocked by obstacle/)
})
test('rejects same-layer crossings', () => {
  const rail = sample()
  rail.connections[0].lane = 40
  rail.components.push({id:'c',kind:'via',x:0,y:100},{id:'d',kind:'via',x:60,y:100})
  rail.connections.push({id:'crossing',from:{component:'c',pin:'pad'},to:{component:'d',pin:'pad'}})
  assert.match(routeRail(rail).issues[0],/crosses wire/)
})
