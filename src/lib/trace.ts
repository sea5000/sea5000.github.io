// Signal trace geometry, shared by the server render and the interactive script.
// Noise decays left to right into a clean line that ends at the decision dot.
export const W = 1200, H = 120, MID = 70, N = 240;

export type Sample = { t: number; env: number; noise: number; phase: number };

/** Seeded noise samples (stable between builds) and the decay envelope. */
export function samples(): Sample[] {
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    return { t, env: 46 * Math.pow(Math.max(0, 1 - t / 0.78), 1.6), noise: 0.65 * rand(), phase: i * 0.9 };
  });
}

/**
 * Y value per sample. `lens` (0..1 in x) calms the noise around the pointer by
 * `calm` (0..1); `time` moves the periodic part; `disp` adds the string's displacement.
 */
export function traceYs(pts: Sample[], lens = 0.5, calm = 0, time = 0, disp?: ArrayLike<number>): number[] {
  return pts.map((p, i) => {
    const k = 1 - calm * Math.exp(-(((p.t - lens) / 0.09) ** 2));
    return MID + p.env * k * (p.noise + 0.35 * Math.sin(p.phase + time)) + (disp ? disp[i] : 0);
  });
}

/** SVG path through samples `from`..`to` (inclusive). */
export function pathFrom(ys: number[], from = 0, to = ys.length - 1): string {
  let d = '';
  for (let i = Math.max(0, from); i <= Math.min(to, ys.length - 1); i++) {
    d += `${d ? ' L' : 'M'}${((i / N) * W).toFixed(1)},${ys[i].toFixed(1)}`;
  }
  return d;
}

export const tracePath = (pts: Sample[]) => pathFrom(traceYs(pts));
