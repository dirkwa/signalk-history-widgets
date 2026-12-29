import { describe, expect, it } from 'vitest'
import { statSizes, timeTicks, valueAxis } from '../src/render.js'
import type { MeasureText } from '../src/render.js'

describe('timeTicks', () => {
  it('marks 10, 20 and 30 minutes on a 30 minute strip', () => {
    expect(timeTicks(30 * 60_000).map((t) => t.label)).toEqual(['10', '20', '30'])
  })

  it('marks hours on a day', () => {
    expect(timeTicks(24 * 3_600_000).map((t) => t.label)).toEqual(['6h', '12h', '18h', '24h'])
  })
})

describe('valueAxis', () => {
  it('pads the window range', () => {
    const axis = valueAxis({ centre: 0, min: 10, max: 20, avg: 15, bands: [] }, 1)
    expect(axis.lo).toBeCloseTo(9.5)
    expect(axis.hi).toBeCloseTo(20.5)
  })

  it('widens a steady value to the minimum span', () => {
    const axis = valueAxis({ centre: 0, min: 5, max: 5, avg: 5, bands: [] }, 2)
    expect(axis.hi - axis.lo).toBeCloseTo(2.2)
  })

  it('keeps the reference in view', () => {
    const axis = valueAxis({ centre: 0, min: 0.7, max: 0.9, avg: 0.8, bands: [] }, 0.02, 1)
    expect(axis.lo).toBeLessThan(0.7)
    expect(axis.hi).toBeGreaterThan(1)
  })

  it('leaves the range alone when the reference is inside it', () => {
    const axis = valueAxis({ centre: 0, min: 0.9, max: 1.1, avg: 1, bands: [] }, 0.02, 1)
    expect(axis.lo).toBeCloseTo(0.89)
    expect(axis.hi).toBeCloseTo(1.11)
  })
})

describe('statSizes', () => {
  const measure: MeasureText = (text, px, weight) =>
    text.length * px * (weight === '700' ? 0.55 : 0.5)

  it('enlarges the average where the strip is wide', () => {
    expect(statSizes(measure, '4.1', '5.3', '6.8', 200, 12, 20)).toEqual({ statPx: 12, avgPx: 17 })
  })

  it('keeps the average between the minimum and the maximum', () => {
    const { statPx, avgPx } = statSizes(measure, '1013.2', '1015.8', '1018.4', 160, 12, 20)
    expect(avgPx).toBeGreaterThan(statPx)
    const side = measure('1018.4', statPx, '')
    expect(measure('1015.8', avgPx, '700')).toBeLessThanOrEqual(160 - 2 * side - 16)
  })

  it('never makes the average smaller than the minimum and maximum', () => {
    const { statPx, avgPx } = statSizes(measure, '1013.2', '1015.8', '1018.4', 60, 12, 20)
    expect(avgPx).toBe(statPx)
  })

  it('grows the average only as far as the height allows', () => {
    expect(statSizes(measure, '4.1', '5.3', '6.8', 200, 12, 2)).toEqual({ statPx: 12, avgPx: 14 })
    expect(statSizes(measure, '4.1', '5.3', '6.8', 200, 12, -3)).toEqual({ statPx: 12, avgPx: 12 })
  })
})
