import led from './assets/led.svg?raw'
import resistor from './assets/resistor.svg?raw'
import chip from './assets/chip.svg?raw'
import switchSvg from './assets/switch.svg?raw'
import connector from './assets/connector.svg?raw'
import via from './assets/via.svg?raw'
import mount from './assets/mount.svg?raw'
export const artwork: Record<string, string> = { led, resistor, chip, switch: switchSvg, connector, via, mount }

// Only bundled, trusted SVG artwork is accepted. Scope paint servers per instance.
export function scopeArtwork(svg: string, prefix: string) {
  return svg.replace(/id="([^"]+)"/g, (_, id) => `id="${prefix}-${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`)
}
