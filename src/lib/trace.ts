// Signal trace geometry, shared by the server render and the interactive script.
// Noise decays left to right into a clean line that ends at the decision dot.
export const W = 1200, H = 120, MID = 70, N = 240;

/** Seeded noise samples (stable between builds) and the decay envelope. */
export function samples() {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    return { t, env: 46 * Math.pow(Math.max(0, 1 - t / 0.78), 1.6), noise: 0.65 * rand(), phase: i * 0.9 };
  });
}

/**
 * Path for the trace. `lens` (0..1 in x) cleans the signal around the pointer
 * with strength `s`; `time` gently moves the periodic part.
 */
export function tracePath(pts: ReturnType<typeof samples>, lens = 0.5, s = 0, time = 0): string {
  let d = '';
  for (const p of pts) {
    const k = 1 - s * Math.exp(-(((p.t - lens) / 0.09) ** 2));
    const y = MID + p.env * k * (p.noise + 0.35 * Math.sin(p.phase + time));
    d += `${d ? ' L' : 'M'}${(p.t * W).toFixed(1)},${y.toFixed(1)}`;
  }
  return d;
}
