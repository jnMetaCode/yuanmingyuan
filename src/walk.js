import {passageFloor} from './passage39.js'
// Local metres. North is -Z, east is +X. Use continuous ramps under the
// modelled treads so the camera does not jump with every step.
const onFlight = a => Math.abs(a - 14) <= 2.5;

export function floor(x, z) {
  const a = Math.abs(x);
  if (a <= 17.5 && z >= -35 && z <= -4) return 4.2;
  if (onFlight(a) && z > -4 && z <= 6.5) return (6.5 - z) * 0.4;
  const s = z + 3;
  if (a <= 8 && s >= 39 && s <= 46) return 1.3;
  if (a <= 4.08 && s >= 36 && s < 39) {
    // Bowed steps inferred from plate XVI. Keep the axial approach unchanged.
    const start=36+.476*(1-Math.cos(Math.PI*a/4.08));
    return Math.max(0,(s-start)/(39-start))*1.3;
  }
  return 0;
}

export function allowed(x, z, old) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
  const a = Math.abs(x);
  if (a > 43 || z < -36 || z > 48) return false;
  if (old && a>17.21 && z<=-3.55) return false;
  if ((a >= 18.9 && z <= 0) || (a >= 19.9 && z >= 30)) return false;

  // The tower pools flank the deer basin and the grotto's cascade.
  if (old && a>17.32 && a<20.42 && z>7 && z<13.65) return false;
  if ((a>8.01&&a<13.15&&z>=7.2&&z<=15.35)||(a>7.42&&a<11.18&&z>=3.45&&z<=6.6))return false;
  if ((a - 31) ** 2 + (z - 20) ** 2 <= 9.4 ** 2) return false;
  // Keep the visitor close enough to study the shell reliefs on the basin.
  if ((x/9.49)**2+((z-9.35)/(z>9.35?6.47:6.08))**2<=1) return false;
  if (a>5.34&&a<=8.06&&z>=5.23&&z<=13.8) return false;
  if (a < 10.7 && z >= -1.55 && z <= 1.65) return false;
  if (a <= 4.16 && z > 1.65 && z <= 5.87) return false;

  // Terrace railings leave two openings at the heads of the staircases.
  if (a <= 17.5 && z >= -35 && z <= -4) {
    if (a > 16.85 || z < -34.25 || (z > -4.6 && !onFlight(a))) return false;
    if ((a-2.716)**2+(z+17.12)**2 < .83**2) return false;
    if (old && Math.abs(a-2.716)<.90 && Math.abs(z+15.65)<.94) return false;
    const local = z + 7.5;
    if (a <= 13.5 && local >= -24.1 && local <= -9.5) {
      const hall = a <= 5 && local >= -17 && local <= -12.52;
      const doorway = a <= (old ? .73 : 1.64) && local >= -12.52;
      return hall || doorway || (old && passageFloor(a,z));
    }
    if (a >= 7.92 && a <= 13.5 && local > -9.5 && local <= -6.6) return false;
  }

  const s = z + 3;
  if (old && Math.abs(a-4.86)<.98 && Math.abs(s-37.06)<.91) return false;
  if (a <= 4.34 && s >= 35.97 && s < 39) {
    const start=36+.476*(1-Math.cos(Math.PI*a/4.08));
    if(s>=start-.036 && a>3.76-1.46*Math.max(0,(s-start)/(39-start)))return false;
  }
  if (a <= 8 && s >= 39 && s <= 46) {
    if (a > 3.75 || s > 42.95) return false;
    if (old && a <= 1.55 && s >= 40.95 && s <= 42.85) return false;
  }
  // The two side gates are shut in the historical scene.
  if (a >= 8.1 && a <= 15.9) {
    if (old && s >= 41.4 && s <= 42.6) return false;
    if (!old && s >= 41.5 && s <= 42.5 && (a <= 10.75 || a >= 13.25)) return false;
  }
  return true;
}

export function move(p, dx, dz, old) {
  const n = Math.ceil(Math.hypot(dx, dz) / 0.1);
  if (!Number.isFinite(n) || !n) return;
  const sx = dx / n, sz = dz / n;
  let h = floor(p.x, p.z);
  for (let i = 0; i < n; i++) {
    // Test axes independently for wall sliding. A ramp rises at most
    // 5.6 cm per substep, so a larger change is an exposed ledge.
    const x = p.x + sx, z = p.z + sz;
    if (sx && allowed(x, p.z, old)) {
      const next = floor(x, p.z);
      if (Math.abs(next - h) < 0.06) { p.x = x; h = next; }
    }
    if (sz && allowed(p.x, z, old)) {
      const next = floor(p.x, z);
      if (Math.abs(next - h) < 0.06) { p.z = z; h = next; }
    }
  }
}

// Screen terrace → east shore → east stairs → central doorway → hall.
export const route = [
  [0, 36], [0, 32.5], [1.4, 29], [5.2, 25.5], [11.5, 21],
  [15.1, 16.5], [15.9, 12.5], [15.5, 9], [14.3, 6.5],
  [14, 4.5], [14, -4.8], [13, -7.9], [10.2, -9.7],
  [4.6, -10.8], [1.6, -12], [0.3, -14], [0, -16.6],
  [0, -19.4], [0, -21.5]
];
