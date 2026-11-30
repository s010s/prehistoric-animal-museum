import { MathUtils } from 'three'

// Broad individually placed drifts form one surface. Keep the animal's feet
// and the child's observation rail level, then rise gently on both sides.
const SNOW_DRIFTS = [
  [-17, -10, 14, 5, 1.05, -0.35],
  [16, 12, 18, 6, 1.32, -0.46],
  [28, -22, 23, 8, 1.8, -0.25],
  [-31, 24, 20, 7, 1.5, -0.55],
  [-8, -38, 31, 10, 1.7, -0.32],
  [39, 39, 24, 11, 2.05, -0.6],
] as const

export function snowfieldGroundHeightAtWorld(x = 0, z = 0): number {
  let height = 0
  for (const [cx, cz, width, depth, rise, yaw] of SNOW_DRIFTS) {
    const dx = x - cx
    const dz = z - cz
    const u = (dx * Math.cos(yaw) + dz * Math.sin(yaw)) / width
    const v = (-dx * Math.sin(yaw) + dz * Math.cos(yaw)) / depth
    height += rise * Math.exp(-(u * u + v * v) * 2)
  }
  const footClearance = MathUtils.smoothstep(Math.abs(z), 3.8, 7.5)
  const outerBlend = 1 - MathUtils.smoothstep(Math.hypot(x, z), 58, 78)
  return -0.035 + height * footClearance * outerBlend
}
