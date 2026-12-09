/**
 * Procedural artwork for demo content: geometric patterns, rosettes, arches,
 * dunes, skylines, posters, UI mockups and type specimens — all rendered from
 * SVG so the seed needs no network access or bundled image files.
 */

export type Palette = [string, string, string, string];

export const PALETTES: Record<string, Palette> = {
  lapis: ["#16205a", "#2f4fd1", "#e8c26a", "#f4efe6"],
  terracotta: ["#5e2217", "#c4573a", "#f0b27a", "#fbeee0"],
  teal: ["#0b3438", "#1f7a7a", "#7cc6b8", "#eef6f2"],
  saffron: ["#3d2306", "#d98e04", "#f6c453", "#fff6df"],
  rose: ["#3f1824", "#b84a62", "#f0a6b5", "#fdf0f2"],
  emerald: ["#08352a", "#1e7a52", "#c9a227", "#f3f0e6"],
  night: ["#0d0f22", "#2b2d6b", "#8f8ce6", "#e6e4ff"],
  sand: ["#4a3826", "#b08d63", "#e3cfae", "#f7f1e7"],
  plum: ["#2a1233", "#6d2e7f", "#e0a96d", "#f6ecf7"],
  sea: ["#062a3f", "#0e6ba8", "#a6e1fa", "#f0fbff"],
};

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const svg = (w: number, h: number, body: string, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;

function starPoints(cx: number, cy: number, rOuter: number, rInner: number, points: number, rot = 0) {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = rot + (Math.PI * i) / points;
    pts.push(`${(cx + r * Math.sin(a)).toFixed(1)},${(cy - r * Math.cos(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

/** Eight-pointed star lattice with interlace — the classic khatam tessellation. */
export function starLattice(p: Palette, w: number, h: number, seed: number) {
  const r = rng(seed);
  const s = 90 + Math.floor(r() * 50);
  let body = `<rect width="100%" height="100%" fill="${p[0]}"/>`;
  for (let y = -s; y < h + s; y += s) {
    for (let x = -s; x < w + s; x += s) {
      const cx = x + s / 2;
      const cy = y + s / 2;
      body += `<polygon points="${starPoints(cx, cy, s * 0.42, s * 0.3, 8, Math.PI / 8)}" fill="${p[1]}" stroke="${p[2]}" stroke-width="3"/>`;
      body += `<polygon points="${starPoints(cx, cy, s * 0.2, s * 0.15, 8, Math.PI / 8)}" fill="${p[3]}" opacity="0.9"/>`;
      body += `<rect x="${x + s - s * 0.13}" y="${y + s - s * 0.13}" width="${s * 0.26}" height="${s * 0.26}" transform="rotate(45 ${x + s} ${y + s})" fill="${p[2]}"/>`;
    }
  }
  const vignette = `<radialGradient id="v"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.45"/></radialGradient>`;
  body += `<rect width="100%" height="100%" fill="url(#v)"/>`;
  return svg(w, h, body, vignette);
}

/** Concentric star rosette — a mandala-like medallion. */
export function rosette(p: Palette, w: number, h: number, seed: number) {
  const r = rng(seed);
  const cx = w / 2;
  const cy = h / 2;
  const max = Math.min(w, h) * 0.46;
  const n = [8, 10, 12, 16][Math.floor(r() * 4)]!;
  let body = `<rect width="100%" height="100%" fill="${p[3]}"/>`;
  body += `<circle cx="${cx}" cy="${cy}" r="${max * 1.05}" fill="${p[0]}"/>`;
  const rings = 7;
  for (let i = rings; i > 0; i--) {
    const ro = (max * i) / rings;
    const ri = ro * (0.62 + r() * 0.15);
    const color = [p[1], p[2], p[3], p[0]][i % 4];
    body += `<polygon points="${starPoints(cx, cy, ro, ri, n, (i % 2) * (Math.PI / n))}" fill="${color}" stroke="${p[0]}" stroke-width="2"/>`;
  }
  body += `<circle cx="${cx}" cy="${cy}" r="${max * 0.08}" fill="${p[2]}"/>`;
  // Corner spandrels.
  for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) {
    body += `<polygon points="${starPoints(x!, y!, max * 0.5, max * 0.32, 8)}" fill="${p[1]}" opacity="0.85"/>`;
  }
  return svg(w, h, body);
}

/** A colonnade of pointed arches against a gradient sky. */
export function arches(p: Palette, w: number, h: number, seed: number) {
  const r = rng(seed);
  const count = 3 + Math.floor(r() * 3);
  const aw = w / count;
  const defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[2]}"/><stop offset="1" stop-color="${p[3]}"/></linearGradient>`;
  let holes = "";
  for (let i = 0; i < count; i++) {
    const x0 = i * aw + aw * 0.16;
    const x1 = (i + 1) * aw - aw * 0.16;
    const mid = (x0 + x1) / 2;
    const spring = h * 0.42;
    const peak = h * 0.16;
    holes += `M${x0},${h * 0.9} L${x0},${spring} Q${x0},${peak + (spring - peak) * 0.25} ${mid},${peak} Q${x1},${peak + (spring - peak) * 0.25} ${x1},${spring} L${x1},${h * 0.9} Z `;
  }
  let body = `<rect width="100%" height="100%" fill="url(#sky)"/>`;
  body += `<circle cx="${w * (0.3 + r() * 0.4)}" cy="${h * 0.34}" r="${Math.min(w, h) * 0.08}" fill="${p[3]}" opacity="0.9"/>`;
  body += `<path fill-rule="evenodd" d="M0,0 H${w} V${h} H0 Z ${holes}" fill="${p[1]}"/>`;
  body += `<rect y="${h * 0.9}" width="${w}" height="${h * 0.1}" fill="${p[0]}"/>`;
  // Shadow cast into the arcade.
  body += `<path d="${holes}" fill="${p[0]}" opacity="0.12" transform="translate(${aw * 0.08},${h * 0.03})"/>`;
  return svg(w, h, body, defs);
}

/** Layered dunes at dusk — reads like landscape photography. */
export function dunes(p: Palette, w: number, h: number, seed: number) {
  const r = rng(seed);
  const defs = `<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[1]}"/><stop offset="0.6" stop-color="${p[2]}"/><stop offset="1" stop-color="${p[3]}"/></linearGradient>
  <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.08 0"/><feComposite operator="over" in2="SourceGraphic"/></filter>`;
  let body = `<rect width="100%" height="100%" fill="url(#s)"/>`;
  body += `<circle cx="${w * (0.2 + r() * 0.6)}" cy="${h * (0.3 + r() * 0.15)}" r="${Math.min(w, h) * (0.07 + r() * 0.05)}" fill="${p[3]}" opacity="0.95"/>`;
  const layers = 5;
  for (let i = 0; i < layers; i++) {
    const base = h * (0.5 + i * 0.11);
    const amp = h * (0.05 + r() * 0.06);
    const f = 1 + r() * 2;
    const ph = r() * Math.PI * 2;
    let d = `M0,${h} L0,${base}`;
    for (let x = 0; x <= w; x += w / 40) {
      d += ` L${x.toFixed(0)},${(base - amp * Math.sin((x / w) * Math.PI * f + ph) - amp * 0.4 * Math.sin((x / w) * Math.PI * f * 2.3)).toFixed(1)}`;
    }
    d += ` L${w},${h} Z`;
    const mix = i / (layers - 1);
    body += `<path d="${d}" fill="${i % 2 ? p[1] : p[0]}" opacity="${(0.35 + mix * 0.65).toFixed(2)}"/>`;
  }
  body += `<rect width="100%" height="100%" filter="url(#grain)" opacity="0.6"/>`;
  return svg(w, h, body, defs);
}

/** Domes and minarets against an evening sky. */
export function skyline(p: Palette, w: number, h: number, seed: number) {
  const r = rng(seed);
  const defs = `<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="0.55" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient>`;
  let body = `<rect width="100%" height="100%" fill="url(#sk)"/>`;
  for (let i = 0; i < 40; i++) {
    body += `<circle cx="${r() * w}" cy="${r() * h * 0.45}" r="${0.6 + r() * 1.4}" fill="${p[3]}" opacity="${0.3 + r() * 0.6}"/>`;
  }
  body += `<path d="M${w * 0.78},${h * 0.16} a${h * 0.06},${h * 0.06} 0 1,0 ${h * 0.05},${h * 0.09} a${h * 0.045},${h * 0.045} 0 1,1 -${h * 0.05},-${h * 0.09}" fill="${p[3]}"/>`;
  const ground = h * 0.82;
  let sil = "";
  const domes = 2 + Math.floor(r() * 3);
  for (let i = 0; i < domes; i++) {
    const cx = w * (0.15 + (0.7 * (i + 0.5)) / domes) + (r() - 0.5) * 30;
    const dr = w * (0.07 + r() * 0.06);
    const top = ground - h * (0.14 + r() * 0.1);
    sil += `<rect x="${cx - dr * 1.2}" y="${top}" width="${dr * 2.4}" height="${ground - top}"/>`;
    sil += `<path d="M${cx - dr},${top} A${dr},${dr * 1.15} 0 0 1 ${cx + dr},${top} Z"/>`;
    sil += `<rect x="${cx - 2}" y="${top - dr * 1.15 - 22}" width="4" height="26"/>`;
  }
  for (let i = 0; i < 3; i++) {
    const mx = w * (0.08 + r() * 0.84);
    const mh = h * (0.35 + r() * 0.2);
    const mw = w * 0.022;
    sil += `<rect x="${mx - mw / 2}" y="${ground - mh}" width="${mw}" height="${mh}"/>`;
    sil += `<rect x="${mx - mw}" y="${ground - mh * 0.7}" width="${mw * 2}" height="${mw * 0.7}"/>`;
    sil += `<path d="M${mx - mw / 2},${ground - mh} L${mx},${ground - mh - mw * 3} L${mx + mw / 2},${ground - mh} Z"/>`;
  }
  body += `<g fill="${p[0]}">${sil}<rect y="${ground}" width="${w}" height="${h - ground}"/></g>`;
  body += `<rect y="${ground}" width="${w}" height="${h - ground}" fill="${p[1]}" opacity="0.15"/>`;
  return svg(w, h, body, defs);
}

/** Layered misty mountains. */
export function mountains(p: Palette, w: number, h: number, seed: number) {
  const r = rng(seed);
  const defs = `<linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[3]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient>`;
  let body = `<rect width="100%" height="100%" fill="url(#m)"/>`;
  for (let i = 0; i < 5; i++) {
    const base = h * (0.35 + i * 0.13);
    let d = `M0,${h} L0,${base}`;
    let y = base;
    // Step by index: adding w / 18 repeatedly can fall short of the right edge and slant the last peak.
    for (let k = 0; k <= 18; k++) {
      const x = (w * k) / 18;
      y = base - r() * h * 0.16 * (1 - i * 0.12);
      d += ` L${x.toFixed(0)},${y.toFixed(0)}`;
    }
    d += ` L${w},${h} Z`;
    body += `<path d="${d}" fill="${i < 2 ? p[1] : p[0]}" opacity="${(0.25 + i * 0.18).toFixed(2)}"/>`;
  }
  return svg(w, h, body, defs);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Swiss-style event poster. */
export function poster(p: Palette, w: number, h: number, seed: number, title: string, sub: string) {
  const r = rng(seed);
  let body = `<rect width="100%" height="100%" fill="${p[3]}"/>`;
  body += `<circle cx="${w * (0.55 + r() * 0.2)}" cy="${h * 0.38}" r="${w * 0.34}" fill="${p[1]}"/>`;
  body += `<rect x="${w * 0.08}" y="${h * 0.12}" width="${w * 0.12}" height="${h * 0.5}" fill="${p[0]}"/>`;
  body += `<polygon points="${starPoints(w * 0.62, h * 0.38, w * 0.16, w * 0.11, 8, Math.PI / 8)}" fill="${p[2]}"/>`;
  body += `<text x="${w * 0.08}" y="${h * 0.78}" font-family="Inter, Helvetica, Arial, sans-serif" font-weight="800" font-size="${w * 0.1}" fill="${p[0]}" letter-spacing="-2">${esc(title)}</text>`;
  body += `<text x="${w * 0.08}" y="${h * 0.86}" font-family="Inter, Helvetica, Arial, sans-serif" font-weight="500" font-size="${w * 0.035}" fill="${p[0]}" opacity="0.75">${esc(sub)}</text>`;
  body += `<rect x="${w * 0.08}" y="${h * 0.91}" width="${w * 0.84}" height="3" fill="${p[0]}"/>`;
  return svg(w, h, body);
}

/** A phone-screen UI mockup on a coloured backdrop. */
export function uiMock(p: Palette, w: number, h: number, seed: number, appName: string) {
  const r = rng(seed);
  const pw = Math.min(w * 0.42, h * 0.45);
  const ph = pw * 2.05;
  const px = w / 2 - pw / 2;
  const py = h / 2 - ph / 2;
  let body = `<rect width="100%" height="100%" fill="${p[2]}"/>`;
  body += `<circle cx="${w * 0.15}" cy="${h * 0.2}" r="${w * 0.22}" fill="${p[3]}" opacity="0.5"/>`;
  body += `<rect x="${px + 10}" y="${py + 16}" width="${pw}" height="${ph}" rx="${pw * 0.12}" fill="${p[0]}" opacity="0.25"/>`;
  body += `<rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="${pw * 0.12}" fill="${p[0]}"/>`;
  body += `<rect x="${px + 8}" y="${py + 8}" width="${pw - 16}" height="${ph - 16}" rx="${pw * 0.1}" fill="${p[3]}"/>`;
  const ix = px + 22;
  const iw = pw - 44;
  body += `<text x="${ix}" y="${py + 58}" font-family="Inter, Helvetica, Arial, sans-serif" font-weight="700" font-size="${pw * 0.085}" fill="${p[0]}">${esc(appName)}</text>`;
  body += `<rect x="${ix}" y="${py + 76}" width="${iw}" height="${ph * 0.22}" rx="14" fill="${p[1]}"/>`;
  body += `<polygon points="${starPoints(ix + iw * 0.78, py + 76 + ph * 0.11, ph * 0.07, ph * 0.05, 8, Math.PI / 8)}" fill="${p[2]}"/>`;
  body += `<rect x="${ix + 14}" y="${py + 76 + ph * 0.14}" width="${iw * 0.4}" height="8" rx="4" fill="${p[3]}" opacity="0.9"/>`;
  let y = py + 96 + ph * 0.22;
  for (let i = 0; i < 4; i++) {
    body += `<rect x="${ix}" y="${y}" width="${iw}" height="${ph * 0.09}" rx="10" fill="${p[0]}" opacity="0.06"/>`;
    body += `<circle cx="${ix + 20}" cy="${y + ph * 0.045}" r="${ph * 0.025}" fill="${[p[1], p[2], p[0], p[1]][i]}"/>`;
    body += `<rect x="${ix + 40}" y="${y + ph * 0.03}" width="${iw * (0.35 + r() * 0.3)}" height="7" rx="3.5" fill="${p[0]}" opacity="0.7"/>`;
    body += `<rect x="${ix + 40}" y="${y + ph * 0.055}" width="${iw * (0.2 + r() * 0.2)}" height="5" rx="2.5" fill="${p[0]}" opacity="0.3"/>`;
    y += ph * 0.11;
  }
  return svg(w, h, body);
}

/** Large letterforms — a type specimen card. */
export function typeSpecimen(p: Palette, w: number, h: number, seed: number, glyphs: string, label: string, arabic = false) {
  const r = rng(seed);
  let body = `<rect width="100%" height="100%" fill="${p[0]}"/>`;
  for (let i = 0; i < 6; i++) {
    body += `<line x1="0" y1="${h * (0.2 + i * 0.12)}" x2="${w}" y2="${h * (0.2 + i * 0.12)}" stroke="${p[3]}" stroke-opacity="0.08"/>`;
  }
  const family = arabic ? "Noto Naskh Arabic, Amiri, Noto Sans Arabic, DejaVu Sans, sans-serif" : "Inter, Helvetica, Arial, sans-serif";
  body += `<text x="${w / 2}" y="${h * 0.62}" text-anchor="middle" font-family="${family}" font-weight="${arabic ? 400 : 800}" font-size="${Math.min(w, h) * (arabic ? 0.42 : 0.38)}" fill="${p[2]}">${esc(glyphs)}</text>`;
  body += `<text x="${w * 0.06}" y="${h * 0.92}" font-family="Inter, Helvetica, Arial, sans-serif" font-size="${Math.min(w, h) * 0.04}" fill="${p[3]}" opacity="0.7" letter-spacing="3">${esc(label.toUpperCase())}</text>`;
  body += `<circle cx="${w * 0.9}" cy="${h * 0.1}" r="${Math.min(w, h) * 0.03 + r() * 4}" fill="${p[1]}"/>`;
  return svg(w, h, body);
}

/** Overlapping translucent forms — for "experiments". */
export function blobs(p: Palette, w: number, h: number, seed: number) {
  const r = rng(seed);
  const defs = `<filter id="b"><feGaussianBlur stdDeviation="${Math.min(w, h) * 0.04}"/></filter>`;
  let body = `<rect width="100%" height="100%" fill="${p[0]}"/>`;
  let blur = "";
  for (let i = 0; i < 7; i++) {
    blur += `<circle cx="${r() * w}" cy="${r() * h}" r="${Math.min(w, h) * (0.15 + r() * 0.25)}" fill="${[p[1], p[2], p[3]][i % 3]}" opacity="${0.45 + r() * 0.4}"/>`;
  }
  body += `<g filter="url(#b)">${blur}</g>`;
  for (let i = 0; i < 3; i++) {
    const cx = w * (0.25 + r() * 0.5);
    const cy = h * (0.25 + r() * 0.5);
    body += `<polygon points="${starPoints(cx, cy, Math.min(w, h) * 0.12, Math.min(w, h) * 0.05, 4 + Math.floor(r() * 5))}" fill="none" stroke="${p[3]}" stroke-width="2" opacity="0.8"/>`;
  }
  return svg(w, h, body, defs);
}

/** Abstract avatar: gradient disc with a small star. */
export function avatar(p: Palette, seed: number) {
  const r = rng(seed);
  const s = 400;
  const defs = `<linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[0]}"/></linearGradient>`;
  let body = `<rect width="${s}" height="${s}" fill="url(#a)"/>`;
  body += `<circle cx="${s * (0.3 + r() * 0.4)}" cy="${s * (0.3 + r() * 0.4)}" r="${s * 0.32}" fill="${p[2]}" opacity="0.55"/>`;
  body += `<polygon points="${starPoints(s / 2, s / 2, s * 0.22, s * 0.15, 8, Math.PI / 8)}" fill="${p[3]}" opacity="0.92"/>`;
  return svg(s, s, body, defs);
}

/** Monogram logo for directory listings. */
export function logo(p: Palette, seed: number, letter: string) {
  const r = rng(seed);
  const s = 400;
  const shape = Math.floor(r() * 3);
  let body = `<rect width="${s}" height="${s}" fill="${p[shape === 2 ? 0 : 3]}"/>`;
  const fg = shape === 2 ? p[3] : p[0];
  if (shape === 0) body += `<polygon points="${starPoints(s / 2, s / 2, s * 0.4, s * 0.3, 8, Math.PI / 8)}" fill="${p[1]}"/>`;
  if (shape === 1) body += `<rect x="${s * 0.14}" y="${s * 0.14}" width="${s * 0.72}" height="${s * 0.72}" rx="${s * 0.18}" fill="${p[2]}"/>`;
  if (shape === 2) body += `<circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.36}" fill="none" stroke="${p[2]}" stroke-width="${s * 0.04}"/>`;
  body += `<text x="${s / 2}" y="${s * 0.62}" text-anchor="middle" font-family="Inter, Helvetica, Arial, sans-serif" font-weight="800" font-size="${s * 0.34}" fill="${shape === 0 ? p[3] : fg}">${esc(letter)}</text>`;
  return svg(s, s, body);
}
