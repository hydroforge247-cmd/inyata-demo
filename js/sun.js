// Real sun position for Inyata (NOAA solar position approximation). SA time = UTC+2, no DST.
export const LAT = -26.5505465, LON = 27.9465677, TZ = 2;
const rad = Math.PI / 180;

// altitude/azimuth (degrees) for a JS Date
export function sunAt(date) {
  const jd = date.getTime() / 86400000 + 2440587.5, t = (jd - 2451545) / 36525;
  const L0 = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360;
  const M = 357.52911 + t * (35999.05029 - 0.0001537 * t);
  const e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
  const C = Math.sin(M * rad) * (1.914602 - t * (0.004817 + 0.000014 * t)) + Math.sin(2 * M * rad) * (0.019993 - 0.000101 * t) + Math.sin(3 * M * rad) * 0.000289;
  const lam = L0 + C - 0.00569 - 0.00478 * Math.sin((125.04 - 1934.136 * t) * rad);
  const eps = 23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60 + 0.00256 * Math.cos((125.04 - 1934.136 * t) * rad);
  const dec = Math.asin(Math.sin(eps * rad) * Math.sin(lam * rad));
  const y = Math.tan(eps * rad / 2) ** 2;
  const eqt = 4 / rad * (y * Math.sin(2 * L0 * rad) - 2 * e * Math.sin(M * rad) + 4 * e * y * Math.sin(M * rad) * Math.cos(2 * L0 * rad) - 0.5 * y * y * Math.sin(4 * L0 * rad) - 1.25 * e * e * Math.sin(2 * M * rad));
  const utcMin = date.getUTCHours() * 60 + date.getUTCMinutes() + date.getUTCSeconds() / 60;
  let ha = (utcMin + eqt + 4 * LON) / 4 - 180; if (ha < -180) ha += 360;
  const lat = LAT * rad, h = ha * rad;
  const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(h));
  let az = Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) / rad + 180;
  return { alt: alt / rad, az: az % 360 };
}

// SA-time Date for a calendar day (y, m 1-12, d) at minute-of-day
export const saDate = (y, m, d, min) => new Date(Date.UTC(y, m - 1, d, 0, min - TZ * 60));
export const saNow = () => { const n = new Date(Date.now() + TZ * 3600000); return { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate(), min: n.getUTCHours() * 60 + n.getUTCMinutes() }; };
export const hhmm = min => { min = Math.round(min); return String(Math.floor(min / 60) % 24).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); };

// sunrise, sunset (-0.833 deg) and evening golden hour (sun from 6 deg down to -4 deg), minutes of day, SA time
export function dayTimes(y, m, d) {
  const alt = min => sunAt(saDate(y, m, d, min)).alt;
  const cross = (a, b, lvl) => { for (let i = 0; i < 30; i++) { const c = (a + b) / 2; ((alt(a) - lvl) * (alt(c) - lvl) <= 0) ? (b = c) : (a = c); } return (a + b) / 2; };
  let noon = 720, best = -99; for (let k = 600; k <= 840; k += 2) { const a = alt(k); if (a > best) { best = a; noon = k; } }
  return { sunrise: cross(0, noon, -0.833), sunset: cross(noon, 1439, -0.833), goldStart: cross(noon, 1439, 6), goldEnd: cross(noon, 1439, -4), noon, maxAlt: best };
}

// sky colour (rgb 0-1) for a sun altitude: night blue, dawn rose, day blue
export function skyColour(alt) {
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.min(1, Math.max(0, t)));
  const night = [0.05, 0.07, 0.14], dusk = [0.42, 0.30, 0.42], gold = [0.93, 0.66, 0.42], day = [0.55, 0.74, 0.90];
  if (alt < -8) return night;
  if (alt < -2) return mix(night, dusk, (alt + 8) / 6);
  if (alt < 4) return mix(dusk, gold, (alt + 2) / 6);
  return mix(gold, day, (alt - 4) / 14);
}
