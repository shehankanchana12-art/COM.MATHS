import { useEffect } from 'react';

/** Numeric derivative via central difference. */
export const d =
  (f: (x: number) => number, h = 1e-4) =>
  (x: number) =>
    (f(x + h) - f(x - h)) / (2 * h);

export function integrate(f: (x: number) => number, a: number, b: number, n = 400) {
  if (b === a) return 0;
  const sign = b > a ? 1 : -1;
  const [lo, hi] = b > a ? [a, b] : [b, a];
  const h = (hi - lo) / n;
  let s = f(lo) + f(hi);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(lo + i * h);
  return (sign * (h / 3) * s);
}

/** Sample a function for plotting, breaking at discontinuities / poles. */
export function sample(f: (x: number) => number, a: number, b: number, n = 500): [number, number][][] {
  const out: [number, number][][] = [];
  let cur: [number, number][] = [];
  const step = (b - a) / n;
  for (let i = 0; i <= n; i++) {
    const x = a + i * step;
    const y = f(x);
    if (!isFinite(y) || Math.abs(y) > 1e5) {
      if (cur.length > 1) out.push(cur);
      cur = [];
      continue;
    }
    cur.push([x, y]);
  }
  if (cur.length > 1) out.push(cur);
  return out;
}

/** Scan for roots / stationary points of g on [a,b] by sign change + bisection. */
export function roots(g: (x: number) => number, a: number, b: number, n = 2000): number[] {
  const found: number[] = [];
  const step = (b - a) / n;
  let prevX = a;
  let prevY = g(a);
  for (let i = 1; i <= n; i++) {
    const x = a + i * step;
    const y = g(x);
    if (isFinite(prevY) && isFinite(y) && prevY * y <= 0 && !(prevY === 0 && y === 0)) {
      let lo = prevX,
        hi = x;
      for (let k = 0; k < 40; k++) {
        const mid = (lo + hi) / 2;
        if (g(lo) * g(mid) <= 0) hi = mid;
        else lo = mid;
      }
      const r = (lo + hi) / 2;
      if (!found.some((v) => Math.abs(v - r) < 1e-3)) found.push(r);
    }
    prevX = x;
    prevY = y;
  }
  return found;
}

export function gcd(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

/** Reduced fraction string, for exact-looking Sinhala answer lines. */
export function frac(p: number, q: number) {
  const s = q < 0 ? -1 : 1;
  p *= s;
  q *= s;
  const g = gcd(p, q);
  return q / g === 1 ? `${p / g}` : `\\frac{${p / g}}{${q / g}}`;
}

export const nf = (v: number, digits = 2) => (Math.abs(v) < 1e-9 ? '0' : v.toFixed(digits));

/** Simple canvas-drawn "tick"/rAF loop helper. */
export function useRaf(cb: (t: number) => void, on: boolean) {
  useEffect(() => {
    if (!on) return;
    let id = 0;
    let alive = true;
    const loop = (t: number) => {
      if (!alive) return;
      cb(t);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => {
      alive = false;
      cancelAnimationFrame(id);
    };
  }, [cb, on]);
}
