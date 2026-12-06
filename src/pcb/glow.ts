import { definitions } from './model.ts'
import type { ResolvedPlacement } from './model.ts'

/** Page progress, independent of time: stopping scroll freezes the highlight. */
export function scrollProgress(scrollTop: number, scrollHeight: number, viewportHeight: number) {
  const distance = scrollHeight - viewportHeight
  if (distance <= 0 || !Number.isFinite(distance) || !Number.isFinite(scrollTop)) return 0
  return Math.min(1, Math.max(0, scrollTop / distance))
}

export function glowPosition(progress: number, railHeight: number) {
  const start = Math.min(100, railHeight / 2)
  const end = Math.max(start, railHeight - 40)
  return start + Math.min(1, Math.max(0, progress)) * (end - start)
}

/** Match the brightness stops in the trace mask at a component's connected pin. */
export function componentGlow(component: ResolvedPlacement, glowY: number, connectedPins: string[]) {
  const interaction = component.interaction
  if (!interaction || interaction.effect === 'conduct' || !connectedPins.includes(interaction.pin)) return 0
  const pin = definitions[component.kind]?.pins[interaction.pin]
  if (!pin) return 0
  const y = component.y + pin.y * (component.scale ?? 1)
  const t = (y - glowY + 55) / 110
  if (!Number.isFinite(t) || t <= 0 || t >= 1) return 0
  if (t <= .35) return t / .35 * .45
  if (t <= .65) return .45 + (t - .35) / .3 * .55
  return (1 - t) / .35
}

/** Keep the moving band aligned when artwork is translated or scaled. */
export function conductorBand(component: ResolvedPlacement, glowY: number) {
  const scale = component.scale ?? 1
  return { y: (glowY - component.y - 55) / scale, height: 110 / scale }
}
