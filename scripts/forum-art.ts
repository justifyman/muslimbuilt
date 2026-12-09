/**
 * Icons and banners for the forums, drawn from each forum's own colour: a topic symbol in the app's
 * line-icon style for the icon (shown as a circle), and a 4:1 banner themed on the topic.
 * Everything is SVG, rendered to an image by the caller, so it needs no network or bundled files.
 */
import * as art from "./seed-art";

const W = 1600;
const H = 400;
const S = 400;

const svg = (w: number, h: number, body: string, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>`;

function hex(c: string): [number, number, number] {
  const n = parseInt(c.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
/** Moves colour `a` toward `b` by `t` (0–1). */
function mix(a: string, b: string, t: number) {
  const [r1, g1, b1] = hex(a);
  const [r2, g2, b2] = hex(b);
  const ch = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return `#${ch(r1, r2)}${ch(g1, g2)}${ch(b1, b2)}`;
}

/** Dark, the colour itself, a light tint and a pale wash: the four tones the patterns use. */
export function palette(color: string, accent?: string): art.Palette {
  return [mix(color, "#000000", 0.55), color, accent ?? mix(color, "#ffffff", 0.45), mix(color, "#ffffff", 0.88)];
}

/** muslimbuilt's crane, on its 32-unit grid: the same drawing as LogoMark in src/components/layout/logo.tsx. */
function crane(stroke: string) {
  return (
    `<g fill="none" stroke="${stroke}" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="M12 27.5V4.5" stroke-width="3.2"/><path d="M3.5 9.5h25" stroke-width="3.2"/>` +
    `<path d="M12 4.5 5.5 9.5M12 4.5l11 5" stroke-width="1.9"/><path d="M23.5 9.5v8.2a2.1 2.1 0 1 1-4.2 0" stroke-width="2.1"/>` +
    `<path d="M7.5 27.5h9" stroke-width="3.2"/></g><rect x="3.6" y="11.2" width="4.4" height="3.6" rx="1" fill="${stroke}"/>`
  );
}

// ─── Icon symbols, on a 24-unit grid, 1.5 stroke (the app's Hugeicons style) ──────────────────────
const line = `fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"`;
const GLYPHS: Record<string, string> = {
  // The muslimbuilt crane, in its own heavier strokes, scaled from its 32-unit grid and centred.
  crane: `<g transform="translate(-1.6 -1.6) scale(0.85)">${crane("#ffffff")}</g>`,
  // Camera.
  camera: `<path ${line} d="M2.5 9.5a3 3 0 0 1 3-3h1.2c.5 0 .97-.25 1.25-.67l.65-.98c.28-.41.74-.65 1.24-.65h4.32c.5 0 .96.24 1.24.65l.65.98c.28.42.75.67 1.25.67h1.2a3 3 0 0 1 3 3v7.5a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3z"/><circle ${line} cx="12" cy="13" r="3.5"/><path ${line} d="M17.5 9.5h.01"/>`,
  // Bézier pen nib (Hugeicons pen-tool-02, MIT).
  pen: `<g ${line}><path d="M16.422 7c.26-1.182 1.09-3.196.118-4.268C15.877 2 14.629 2 12.134 2h-.268c-2.495 0-3.742 0-4.406.732c-.972 1.072-.143 3.086.12 4.268m10.427 7.653l-4.22 5.705C12.977 21.453 12.573 22 12 22s-.977-.547-1.787-1.642l-4.22-5.705c-.676-.915-1.015-1.373-.992-1.86s.475-.998 1.379-2.02C7.25 9.79 7.579 8.77 7.579 7h8.843c0 1.769.327 2.789 1.198 3.773c.904 1.022 1.356 1.532 1.379 2.02c.023.487-.316.945-.992 1.86"/><path d="M13.5 14c-.441.318-.954.5-1.5.5m0 0a2.55 2.55 0 0 1-1.5-.5m1.5.5V22"/></g>`,
  // Eight-pointed star (two squares) around a circle.
  star: `<path ${line} d="M5.5 5.5h13v13h-13z"/><path ${line} d="M12 2.8L21.2 12L12 21.2L2.8 12z"/><circle ${line} cx="12" cy="12" r="2.6"/>`,
  // A pointed arch with a doorway, as in a masjid façade.
  arch: `<path ${line} d="M4.5 21v-9c0-4.2 3-7.1 7.5-9c4.5 1.9 7.5 4.8 7.5 9v9"/><path ${line} d="M9.5 21v-4.5a2.5 2.5 0 0 1 5 0V21"/><path ${line} d="M2.5 21h19"/><path ${line} d="M12 3V1.6"/>`,
  // Code brackets (Hugeicons source-code, MIT).
  code: `<path ${line} d="m17 8l1.84 1.85c.773.778 1.16 1.167 1.16 1.65s-.387.872-1.16 1.65L17 15M7 8L5.16 9.85C4.387 10.628 4 11.017 4 11.5s.387.872 1.16 1.65L7 15m7.5-11l-5 16"/>`,
  // Clapperboard.
  clapper: `<path ${line} d="M3 10h18v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18z"/><path ${line} d="M3 10l-.4-2.1a2 2 0 0 1 1.6-2.33l12.8-2.4a2 2 0 0 1 2.33 1.6L19.7 7"/><path ${line} d="M8.4 4.6l2.3 3.2M13.3 3.7l2.3 3.2"/><path ${line} d="M10.5 13.2v4.1l3.6-2.05z"/>`,
  // Painter's palette (Hugeicons paint-board, MIT).
  palette: `<g fill="none" stroke="#ffffff" stroke-width="1.5"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12s4.477 10 10 10c.842 0 2 .116 2-1c0-.609-.317-1.079-.631-1.546c-.46-.683-.917-1.359-.369-2.454c.667-1.333 1.778-1.333 3.482-1.333c.851 0 1.851 0 3.018-.167c2.101-.3 2.5-1.592 2.5-3.5Z"/><circle cx="9.5" cy="8.5" r="1.5"/><circle cx="16.5" cy="9.5" r="1.5"/><path stroke-linecap="round" stroke-linejoin="round" d="M7.125 15H7m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0"/></g>`,
  // Pen writing on a page (Hugeicons pencil-edit-02, MIT).
  write: `<g fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"><path d="m16.425 4.605l.99-.99a2.1 2.1 0 0 1 2.97 2.97l-.99.99m-2.97-2.97l-6.66 6.66a3.96 3.96 0 0 0-1.041 1.84L8 16l2.896-.724a3.96 3.96 0 0 0 1.84-1.042l6.659-6.659m-2.97-2.97l2.97 2.97"/><path stroke-linecap="round" d="M19 13.5c0 3.288 0 4.931-.908 6.038a4 4 0 0 1-.554.554C16.43 21 14.788 21 11.5 21H11c-3.771 0-5.657 0-6.828-1.172S3 16.771 3 13v-.5c0-3.287 0-4.931.908-6.038q.25-.304.554-.554C5.57 5 7.212 5 10.5 5"/></g>`,
};

/** The forum's colour as a soft diagonal gradient, a faint star texture and its symbol in white. */
export function icon(color: string, glyph: keyof typeof GLYPHS) {
  const defs =
    `<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mix(color, "#ffffff", 0.14)}"/><stop offset="1" stop-color="${mix(color, "#000000", 0.28)}"/></linearGradient>` +
    `<radialGradient id="l" cx="0.28" cy="0.22" r="0.75"><stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>` +
    `<pattern id="p" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M25 8l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="none" stroke="#ffffff" stroke-width="1.5"/></pattern>`;
  const body =
    `<rect width="${S}" height="${S}" fill="url(#g)"/>` +
    `<rect width="${S}" height="${S}" fill="url(#p)" opacity="0.09"/>` +
    `<rect width="${S}" height="${S}" fill="url(#l)"/>` +
    // 216 px symbol, centred: well inside the circle the icon is shown in.
    `<g transform="translate(92 92) scale(9)">${GLYPHS[glyph]}</g>`;
  return svg(S, S, body, defs);
}

// ─── Banners ─────────────────────────────────────────────────────────────────

/** Bauhaus-style grid of circles, halves, quarters and squares. */
function shapes(p: art.Palette, seed: number) {
  const r = art.rng(seed);
  const c = 100;
  let body = `<rect width="${W}" height="${H}" fill="${p[3]}"/>`;
  for (let y = 0; y < H; y += c) {
    for (let x = 0; x < W; x += c) {
      const col = [p[0], p[1], p[2], p[1]][Math.floor(r() * 4)];
      const kind = Math.floor(r() * 7);
      const rot = Math.floor(r() * 4) * 90;
      const t = `transform="rotate(${rot} ${x + c / 2} ${y + c / 2})"`;
      if (kind === 0) body += `<circle cx="${x + c / 2}" cy="${y + c / 2}" r="${c * 0.42}" fill="${col}"/>`;
      if (kind === 1) body += `<path d="M${x},${y + c} A${c},${c} 0 0 1 ${x + c},${y} L${x + c},${y + c} Z" fill="${col}" ${t}/>`;
      if (kind === 2) body += `<path d="M${x},${y + c / 2} A${c / 2},${c / 2} 0 0 1 ${x + c},${y + c / 2} Z" fill="${col}" ${t}/>`;
      if (kind === 3) body += `<rect x="${x + c * 0.12}" y="${y + c * 0.12}" width="${c * 0.76}" height="${c * 0.76}" fill="${col}"/>`;
      if (kind === 4) body += `<path d="M${x},${y} L${x + c},${y} L${x},${y + c} Z" fill="${col}" ${t}/>`;
      if (kind === 5) body += `<circle cx="${x + c / 2}" cy="${y + c / 2}" r="${c * 0.3}" fill="none" stroke="${col}" stroke-width="${c * 0.1}"/>`;
    }
  }
  return svg(W, H, body);
}

/** A code editor's minimap: indented rows of rounded tokens on a dark ground, lit from one side. */
function code(p: art.Palette, seed: number) {
  const r = art.rng(seed);
  const ground = mix(p[0], "#000000", 0.45);
  const defs =
    `<radialGradient id="glow" cx="0.82" cy="0.3" r="0.7"><stop offset="0" stop-color="${p[1]}" stop-opacity="0.55"/><stop offset="1" stop-color="${p[1]}" stop-opacity="0"/></radialGradient>` +
    `<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity="0.05"/></pattern>`;
  let body = `<rect width="${W}" height="${H}" fill="${ground}"/><rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>`;
  const colours = [p[2], p[3], p[1], "#ffffff"];
  for (const col0 of [70, 860]) {
    let indent = 0;
    for (let y = 40; y < H - 20; y += 26) {
      if (r() < 0.12) continue; // blank line
      indent = Math.max(0, Math.min(4, indent + (r() < 0.3 ? 1 : r() < 0.3 ? -1 : 0)));
      let x = col0 + indent * 36;
      const tokens = 1 + Math.floor(r() * 5);
      for (let t = 0; t < tokens && x < col0 + 640; t++) {
        const w = 24 + Math.floor(r() * 110);
        body += `<rect x="${x}" y="${y}" width="${w}" height="10" rx="5" fill="${colours[Math.floor(r() * colours.length)]}" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`;
        x += w + 12;
      }
    }
  }
  return svg(W, H, body, defs);
}

/** A strip of film across the banner, each frame a small landscape. */
function film(p: art.Palette, seed: number) {
  const r = art.rng(seed);
  const ground = mix(p[0], "#000000", 0.5);
  const top = 70;
  const bottom = 330;
  let body = `<rect width="${W}" height="${H}" fill="${ground}"/>`;
  body += `<rect x="0" y="${top}" width="${W}" height="${bottom - top}" fill="#0b0b0f"/>`;
  for (let x = 14; x < W; x += 40) {
    body += `<rect x="${x}" y="${top + 12}" width="20" height="14" rx="3" fill="${p[3]}" opacity="0.85"/>`;
    body += `<rect x="${x}" y="${bottom - 26}" width="20" height="14" rx="3" fill="${p[3]}" opacity="0.85"/>`;
  }
  const fw = 290;
  const fh = bottom - top - 76;
  for (let i = 0, x = -60; x < W; i++, x += fw + 24) {
    const y = top + 38;
    const id = `f${i}`;
    body += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[i % 2 ? 2 : 1]}"/><stop offset="1" stop-color="${p[3]}"/></linearGradient><clipPath id="c${i}"><rect x="${x}" y="${y}" width="${fw}" height="${fh}" rx="4"/></clipPath></defs>`;
    body += `<g clip-path="url(#c${i})"><rect x="${x}" y="${y}" width="${fw}" height="${fh}" fill="url(#${id})"/>`;
    body += `<circle cx="${x + fw * (0.25 + r() * 0.5)}" cy="${y + fh * 0.38}" r="${14 + r() * 12}" fill="${p[3]}" opacity="0.9"/>`;
    const base = y + fh * (0.62 + r() * 0.1);
    body += `<path d="M${x},${y + fh} L${x},${base} Q${x + fw * 0.3},${base - 30 - r() * 30} ${x + fw * 0.55},${base} T${x + fw},${base - 10} L${x + fw},${y + fh} Z" fill="${p[0]}" opacity="0.85"/></g>`;
  }
  return svg(W, H, body);
}

/** Ruled paper with lines of flowing handwriting in ink. */
function ink(p: art.Palette, seed: number) {
  const r = art.rng(seed);
  let body = `<rect width="${W}" height="${H}" fill="${mix(p[3], "#ffffff", 0.4)}"/>`;
  for (let y = 60; y < H; y += 44) body += `<path d="M0 ${y}H${W}" stroke="${p[1]}" stroke-opacity="0.18" stroke-width="2"/>`;
  body += `<path d="M120 0V${H}" stroke="${p[1]}" stroke-opacity="0.35" stroke-width="2"/>`;
  for (let row = 0; row < 6; row++) {
    const y = 60 + row * 44 + 30;
    let x = 160 + r() * 30;
    const end = W - 120 - r() * 380;
    let d = `M${x.toFixed(0)},${y}`;
    while (x < end) {
      const tall = r() < 0.18;
      const step = tall ? 10 + r() * 8 : 12 + r() * 16;
      const hgt = tall ? 30 + r() * 10 : 8 + r() * 9;
      // A loop for tall letters (l, h, d), a gentle hump for the rest.
      d += tall
        ? ` c${(step * 1.4).toFixed(1)},${(-hgt).toFixed(1)} ${(-step * 0.4).toFixed(1)},${(-hgt).toFixed(1)} ${step.toFixed(1)},0`
        : ` c${(step * 0.25).toFixed(1)},${(-hgt).toFixed(1)} ${(step * 0.75).toFixed(1)},${(-hgt * 0.8).toFixed(1)} ${step.toFixed(1)},0`;
      x += step;
      if (r() < 0.12) {
        x += 22 + r() * 16; // a space between words
        d += ` m${(22 + r() * 16).toFixed(1)},0`;
      }
    }
    body += `<path d="${d}" fill="none" stroke="${p[0]}" stroke-width="${(2.6 + r() * 1.2).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>`;
  }
  // A nib's ink blot in the corner.
  body += `<circle cx="${W - 150}" cy="${H - 90}" r="38" fill="${p[1]}" opacity="0.85"/><circle cx="${W - 102}" cy="${H - 128}" r="9" fill="${p[1]}" opacity="0.7"/><circle cx="${W - 196}" cy="${H - 50}" r="6" fill="${p[1]}" opacity="0.6"/>`;
  return svg(W, H, body);
}

/** Overlapping organic shapes and brush marks, like a gouache sketchbook page. */
function gouache(p: art.Palette, seed: number) {
  const r = art.rng(seed);
  const warm = "#f6c453";
  const blob = (cx: number, cy: number, rad: number) => {
    const n = 7;
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (Math.PI * 2 * i) / n;
      const rr = rad * (0.7 + r() * 0.5);
      return [cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr];
    });
    const mid = (i: number) => {
      const [x1, y1] = pts[i % n]!;
      const [x2, y2] = pts[(i + 1) % n]!;
      return [(x1 + x2) / 2, (y1 + y2) / 2];
    };
    let d = `M${mid(0)[0]!.toFixed(0)},${mid(0)[1]!.toFixed(0)}`;
    for (let i = 1; i <= n; i++) d += ` Q${pts[i % n]![0]!.toFixed(0)},${pts[i % n]![1]!.toFixed(0)} ${mid(i)[0]!.toFixed(0)},${mid(i)[1]!.toFixed(0)}`;
    return d + "Z";
  };
  let body = `<rect width="${W}" height="${H}" fill="${mix(p[3], "#fffaf0", 0.5)}"/>`;
  const fills = [p[1], p[2], warm, p[0], p[2]];
  for (let i = 0; i < 9; i++) {
    const cx = (W / 9) * i + 90 + (r() - 0.5) * 80;
    const cy = H * (0.25 + r() * 0.55);
    body += `<path d="${blob(cx, cy, 70 + r() * 70)}" fill="${fills[i % fills.length]}" opacity="${(0.75 + r() * 0.2).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 7; i++) {
    const x = r() * W;
    const y = H * (0.15 + r() * 0.7);
    body += `<path d="M${x.toFixed(0)},${y.toFixed(0)} q${(60 + r() * 80).toFixed(0)},${(-40 - r() * 40).toFixed(0)} ${(150 + r() * 80).toFixed(0)},${((r() - 0.5) * 30).toFixed(0)}" fill="none" stroke="${p[0]}" stroke-width="${(5 + r() * 4).toFixed(1)}" stroke-linecap="round" opacity="0.7"/>`;
  }
  for (let i = 0; i < 40; i++) body += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${(2 + r() * 5).toFixed(1)}" fill="${[p[0], warm, p[1]][i % 3]}" opacity="0.8"/>`;
  return svg(W, H, body);
}

/**
 * A skyline going up for c/general: pale blocks with a masjid among them on a drafting grid, and
 * muslimbuilt cranes at work over it, the biggest over an unfinished frame. The accent
 * is only a soft glow in the corner, as on the app's sign-up boxes.
 */
function build(p: art.Palette, seed: number) {
  const r = art.rng(seed);
  const ink = p[1];
  const tones = [mix(ink, "#ffffff", 0.86), mix(ink, "#ffffff", 0.9), mix(ink, "#ffffff", 0.82)];
  const defs =
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${mix(ink, "#ffffff", 0.95)}"/></linearGradient>` +
    `<radialGradient id="glow" cx="0.95" cy="0" r="0.55"><stop offset="0" stop-color="${p[2]}" stop-opacity="0.2"/><stop offset="1" stop-color="${p[2]}" stop-opacity="0"/></radialGradient>` +
    `<pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${ink}" stroke-opacity="0.045"/></pattern>`;
  let body = `<rect width="${W}" height="${H}" fill="url(#sky)"/><rect width="${W}" height="${H}" fill="url(#grid)"/><rect width="${W}" height="${H}" fill="url(#glow)"/>`;

  // Cranes: x, scale (32-unit grid), mirrored. The big one stands right of centre so narrow screens keep it.
  const cranes = [
    { x: 930, s: 10, flip: false },
    { x: 250, s: 6.5, flip: true },
    { x: 1360, s: 5.2, flip: false },
  ];
  const big = cranes[0]!;
  // The frame going up under the big crane's hook, and the masjid, keep their ground clear of blocks.
  const frame = { x: big.x + 19 * big.s, w: 11 * big.s, h: 5.4 * big.s };
  const masjid = { x: 560, w: 170 };
  const clear = [
    [frame.x - 10, frame.x + frame.w + 10],
    [masjid.x - 40, masjid.x + masjid.w + 10],
  ];

  // Blocks along the ground, some with rows of windows.
  for (let x = -20; x < W + 20; ) {
    const w = 60 + Math.floor(r() * 90);
    const h = 50 + Math.floor(r() * 120);
    const fill = tones[Math.floor(r() * tones.length)]!;
    const windows = r() < 0.6;
    if (!clear.some(([a, b]) => x < b! && x + w > a!)) {
      const y = H - h;
      body += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
      if (windows) {
        for (let wy = y + 14; wy < H - 18; wy += 22) {
          for (let wx = x + 12; wx < x + w - 16; wx += 18) body += `<rect x="${wx}" y="${wy}" width="8" height="10" rx="1" fill="#ffffff" opacity="0.7"/>`;
        }
      }
    }
    x += w + 6 + Math.floor(r() * 16);
  }

  // A masjid: a domed hall with a finial, and a minaret with a balcony and a pointed cap.
  {
    const { x, w } = masjid;
    const tone = mix(ink, "#ffffff", 0.78);
    const hallTop = H - 92;
    const domeR = w * 0.34;
    const cx = x + w / 2;
    body += `<rect x="${x}" y="${hallTop}" width="${w}" height="92" fill="${tone}"/>`;
    body += `<path d="M${cx - domeR},${hallTop} C${cx - domeR},${hallTop - domeR * 1.25} ${cx - 6},${hallTop - domeR * 1.45} ${cx},${hallTop - domeR * 1.7} C${cx + 6},${hallTop - domeR * 1.45} ${cx + domeR},${hallTop - domeR * 1.25} ${cx + domeR},${hallTop}z" fill="${tone}"/>`;
    body += `<path d="M${cx},${hallTop - domeR * 1.7} v-18" stroke="${tone}" stroke-width="3" stroke-linecap="round"/>`;
    const mx = x - 30;
    const mTop = H - 230;
    body += `<rect x="${mx}" y="${mTop}" width="20" height="230" fill="${tone}"/>`;
    body += `<rect x="${mx - 5}" y="${mTop + 34}" width="30" height="8" rx="2" fill="${tone}"/>`;
    body += `<path d="M${mx - 2},${mTop} L${mx + 10},${mTop - 34} L${mx + 22},${mTop}z" fill="${tone}"/>`;
    // Arched windows along the hall.
    for (let i = 0; i < 4; i++) {
      const ax = x + 22 + i * ((w - 44 - 16) / 3);
      body += `<path d="M${ax},${H - 22} v-30 a8 8 0 0 1 16 0 v30z" fill="#ffffff" opacity="0.7"/>`;
    }
  }

  // The unfinished frame: columns and floor beams, under the hook.
  {
    const { x, w, h } = frame;
    const top = H - h;
    const beam = `stroke="${ink}" stroke-opacity="0.38" stroke-width="4" stroke-linecap="round"`;
    for (let i = 0; i <= 3; i++) body += `<path d="M${x + (w * i) / 3},${H} V${top}" ${beam}/>`;
    for (let y = H - 18; y >= top; y -= 18) body += `<path d="M${x},${y} H${x + w}" ${beam}/>`;
  }

  for (const c of cranes) {
    // Base line on the ground: its stroke is 3.2 units, so lift it by half that.
    const ty = H - 29.1 * c.s;
    const t = c.flip ? `translate(${c.x + 32 * c.s} ${ty}) scale(${-c.s} ${c.s})` : `translate(${c.x} ${ty}) scale(${c.s})`;
    body += `<g transform="${t}">${crane(ink)}</g>`;
  }
  return svg(W, H, body, defs);
}

export type ForumTheme = { glyph: keyof typeof GLYPHS; banner: (p: art.Palette, seed: number) => string; accent?: string };

/** Each forum's symbol and banner, by slug. */
export const THEMES: Record<string, ForumTheme> = {
  photography: { glyph: "camera", banner: (p, s) => art.mountains(p, W, H, s), accent: "#f6b38a" },
  "graphic-design": { glyph: "pen", banner: shapes },
  "islamic-art": { glyph: "star", banner: (p, s) => art.starLattice(p, W, H, s), accent: "#e8c26a" },
  architecture: { glyph: "arch", banner: (p, s) => art.arches(p, W, H, s) },
  programming: { glyph: "code", banner: code },
  film: { glyph: "clapper", banner: film },
  illustration: { glyph: "palette", banner: gouache },
  writing: { glyph: "write", banner: ink },
  // c/general, made by scripts/general-forum.mts: the brand's crane, with coral only as the glow.
  general: { glyph: "crane", banner: build, accent: "#ff6154" },
};

export function forumIcon(slug: string, color: string) {
  const theme = THEMES[slug];
  return theme ? icon(color, theme.glyph) : null;
}

export function forumBanner(slug: string, color: string, seed: number) {
  const theme = THEMES[slug];
  return theme ? theme.banner(palette(color, theme.accent), seed) : null;
}
