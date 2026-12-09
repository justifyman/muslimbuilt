/**
 * Profile pictures for the demo accounts: each one a small illustration in its own style, tied to the
 * person's craft (a photo-like silhouette, a blueprint, ink on paper, a type specimen, pixel art…),
 * so no two look alike. Never faces. 400×400 SVG; avatars are shown as circles, so the subject stays central.
 */
import { rng } from "./seed-art";

const S = 400;
const svg = (body: string, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}"><defs>${defs}</defs>${body}</svg>`;
const grain = (id: string, alpha = 0.1) =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${alpha} 0"/></filter>`;

/** Sunrise behind the columns on Amman's citadel hill, like a backlit photograph. */
function citadel() {
  const r = rng(11);
  const defs =
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b3a8c"/><stop offset="0.45" stop-color="#f08a5d"/><stop offset="0.8" stop-color="#ffd19a"/></linearGradient>` +
    `<radialGradient id="sun"><stop offset="0" stop-color="#fff6e0"/><stop offset="0.35" stop-color="#ffe2a8" stop-opacity="0.9"/><stop offset="1" stop-color="#ffd19a" stop-opacity="0"/></radialGradient>` +
    grain("gr", 0.12);
  let houses = "";
  for (let x = 0; x < S; x += 22 + r() * 10) {
    const h = 26 + r() * 34;
    houses += `<rect x="${x.toFixed(0)}" y="${(318 - h).toFixed(0)}" width="${(18 + r() * 10).toFixed(0)}" height="${(h + 90).toFixed(0)}"/>`;
  }
  let lights = "";
  for (let i = 0; i < 26; i++) lights += `<rect x="${(r() * 390).toFixed(0)}" y="${(300 + r() * 80).toFixed(0)}" width="4" height="5" fill="#ffd27a" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
  const columns = [150, 176, 202, 228].map((x) => `<rect x="${x}" y="168" width="11" height="74"/>`).join("");
  return svg(
    `<rect width="${S}" height="${S}" fill="url(#sky)"/>` +
      `<circle cx="262" cy="214" r="120" fill="url(#sun)"/><circle cx="262" cy="214" r="34" fill="#fff6e0"/>` +
      `<g fill="#2e1a2c"><path d="M0 400V262Q70 236 130 244Q190 226 250 240Q320 232 400 252V400Z"/>${columns}<rect x="142" y="158" width="105" height="12"/><rect x="138" y="236" width="114" height="10"/></g>` +
      `<g fill="#1d1020">${houses}</g>${lights}` +
      `<rect width="${S}" height="${S}" filter="url(#gr)"/>`,
    defs,
  );
}

/** A masjid elevation in white line on blueprint blue, with dimension lines. */
function blueprint() {
  const defs =
    `<pattern id="fine" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/></pattern>` +
    `<pattern id="major" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/></pattern>`;
  const ln = `fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
  const thin = `fill="none" stroke="#ffffff" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round"`;
  return svg(
    `<rect width="${S}" height="${S}" fill="#1f4f8a"/><rect width="${S}" height="${S}" fill="url(#fine)"/><rect width="${S}" height="${S}" fill="url(#major)"/>` +
      `<path ${ln} d="M70 300H330"/>` +
      `<path ${ln} d="M108 300V204H262V300"/>` +
      `<path ${ln} d="M120 204Q120 130 185 118Q250 130 250 204"/><path ${ln} d="M185 118V96"/><path ${ln} d="M179 90a8 8 0 1 0 12 -6"/>` +
      `<path ${ln} d="M165 300V258Q165 236 185 228Q205 236 205 258V300"/>` +
      `<path ${ln} d="M124 252V232Q124 222 133 218Q142 222 142 232V252Z"/><path ${ln} d="M228 252V232Q228 222 237 218Q246 222 246 232V252Z"/>` +
      `<path ${ln} d="M282 300V150H306V300"/><path ${ln} d="M276 182H312"/><path ${ln} d="M282 150L294 116L306 150"/>` +
      `<path ${thin} d="M108 326H262M108 318V334M262 318V334"/><path ${thin} d="M348 300V116M340 300H356M340 116H356"/>` +
      `<path ${thin} stroke-dasharray="6 6" d="M185 80V300"/>`,
    defs,
  );
}

/** A single nun in black ink on aged paper, with the calligrapher's red seal. */
function inkNun() {
  const r = rng(23);
  const defs =
    `<radialGradient id="paper" cx="0.45" cy="0.4" r="0.75"><stop offset="0" stop-color="#f7eed9"/><stop offset="1" stop-color="#dcc79c"/></radialGradient>` + grain("gr", 0.14);
  let specks = "";
  for (let i = 0; i < 9; i++) specks += `<circle cx="${(90 + r() * 230).toFixed(0)}" cy="${(110 + r() * 200).toFixed(0)}" r="${(1.5 + r() * 3).toFixed(1)}" fill="#151515" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
  return svg(
    `<rect width="${S}" height="${S}" fill="url(#paper)"/><rect width="${S}" height="${S}" filter="url(#gr)"/>` +
      // The bowl: thick at the bottom, tapering to both tips, as a reed pen draws it.
      `<path d="M78 206C70 292 136 330 204 330C282 330 334 290 326 200C324 186 312 186 310 198C304 258 262 290 206 290C150 290 104 262 96 204C94 190 80 192 78 206Z" fill="#141414"/>` +
      `<polygon points="204,140 230,166 204,192 178,166" fill="#141414"/>` +
      specks +
      `<g transform="translate(286 282) rotate(-4)"><rect width="46" height="46" rx="5" fill="#b3261e"/><path d="M11 11H35V35H11ZM23 11V35M11 23H35" fill="none" stroke="#f7eed9" stroke-width="3.5"/></g>`,
    defs,
  );
}

/** A giant single-storey a with a misregistered pink print, metric lines and Bézier handles. */
function letterA() {
  const guide = `stroke="#1098ad" stroke-width="2"`;
  const a = (dx: number, dy: number, fill: string) =>
    `<g transform="translate(${dx} ${dy})" fill="${fill}"><path fill-rule="evenodd" d="M178 146a76 76 0 1 0 0.1 0ZM178 186a36 36 0 1 1 -0.1 0Z"/><rect x="226" y="150" width="40" height="146"/></g>`;
  return svg(
    `<rect width="${S}" height="${S}" fill="#ffd43b"/>` +
      `<path ${guide} d="M0 296H400"/><path ${guide} stroke-dasharray="8 6" d="M0 150H400"/><path ${guide} stroke-opacity="0.5" d="M0 96H400"/>` +
      a(9, 7, "#f06595") +
      a(0, 0, "#111111") +
      `<path d="M178 146C226 146 254 172 254 206" fill="none" stroke="#1c7ed6" stroke-width="3"/>` +
      `<g fill="#ffffff" stroke="#1c7ed6" stroke-width="3"><rect x="171" y="139" width="14" height="14"/><circle cx="254" cy="206" r="7"/><rect x="95" y="215" width="14" height="14"/></g>`,
  );
}

/** A film camera on a tripod, backlit by a warm spotlight. */
function camera() {
  const r = rng(37);
  const defs = `<radialGradient id="spot" cx="0.55" cy="0.42" r="0.55"><stop offset="0" stop-color="#ffbf69"/><stop offset="0.55" stop-color="#d9772b" stop-opacity="0.55"/><stop offset="1" stop-color="#0b0d10" stop-opacity="0"/></radialGradient>`;
  let dust = "";
  for (let i = 0; i < 30; i++) dust += `<circle cx="${(r() * S).toFixed(0)}" cy="${(r() * S).toFixed(0)}" r="${(0.8 + r() * 1.8).toFixed(1)}" fill="#ffe3b3" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`;
  const reel = (cx: number, cy: number, rr: number) =>
    `<circle cx="${cx}" cy="${cy}" r="${rr}"/>` +
    [0, 1, 2, 3, 4].map((k) => {
      const ang = (k * 72 * Math.PI) / 180;
      return `<circle cx="${(cx + Math.cos(ang) * rr * 0.52).toFixed(1)}" cy="${(cy + Math.sin(ang) * rr * 0.52).toFixed(1)}" r="${(rr * 0.2).toFixed(1)}" fill="#c86b24"/>`;
    }).join("");
  return svg(
    `<rect width="${S}" height="${S}" fill="#0b0d10"/><rect width="${S}" height="${S}" fill="url(#spot)"/>${dust}` +
      `<g fill="#060708">${reel(160, 140, 46)}${reel(252, 132, 40)}` +
      `<rect x="118" y="186" width="176" height="92" rx="12"/><path d="M294 206L344 186V280L294 258Z"/><rect x="180" y="278" width="30" height="18"/>` +
      `<path d="M195 294L136 384M195 294V388M195 294L256 384" fill="none" stroke="#060708" stroke-width="10" stroke-linecap="round"/></g>`,
    defs,
  );
}

/** Hand-cut zellige tiles: a white star with a cobalt heart on a green field, ochre around it. */
function zellige() {
  const r = rng(41);
  const t = 20;
  const shade = (hex: string, k: number) => {
    const n = parseInt(hex.slice(1), 16);
    const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
    return `#${c(n >> 16)}${c((n >> 8) & 255)}${c(n & 255)}`;
  };
  let tiles = "";
  for (let y = 0; y < S; y += t) {
    for (let x = 0; x < S; x += t) {
      const dx = Math.abs(x + t / 2 - 200);
      const dy = Math.abs(y + t / 2 - 200);
      // A point is in an eight-pointed star if it is inside either of two squares, one turned 45°.
      const d = Math.min(Math.max(dx, dy), (dx + dy) / Math.SQRT2);
      const base = d < 44 ? "#1f4fb5" : d < 104 ? "#f4efe3" : d < 126 ? "#d99a2b" : "#1e7a52";
      const fill = shade(base, 0.88 + r() * 0.22);
      const j = () => (r() - 0.5) * 2.4;
      tiles += `<rect x="${(x + 1.5 + j()).toFixed(1)}" y="${(y + 1.5 + j()).toFixed(1)}" width="${t - 3}" height="${t - 3}" rx="2.5" fill="${fill}"/>`;
      tiles += `<rect x="${(x + 4).toFixed(0)}" y="${(y + 4).toFixed(0)}" width="5" height="3" rx="1.5" fill="#ffffff" opacity="0.28"/>`;
    }
  }
  return svg(`<rect width="${S}" height="${S}" fill="#e7e1d3"/>${tiles}`);
}

/** A phone with a simple app screen and a pointer clicking its button. */
function phoneUi() {
  return svg(
    `<rect width="${S}" height="${S}" fill="#e5dbff"/><circle cx="320" cy="90" r="70" fill="#d0bfff"/><circle cx="70" cy="330" r="50" fill="#fcc2d7"/>` +
      `<g transform="rotate(-8 200 205)"><rect x="122" y="60" width="160" height="292" rx="30" fill="#1b1b1f"/><rect x="132" y="72" width="140" height="268" rx="22" fill="#ffffff"/>` +
      `<rect x="146" y="92" width="64" height="10" rx="5" fill="#212529"/><rect x="146" y="110" width="100" height="7" rx="3.5" fill="#adb5bd"/>` +
      `<rect x="146" y="132" width="112" height="70" rx="12" fill="#ffd8a8"/><circle cx="168" cy="156" r="12" fill="#fd7e14"/><rect x="188" y="150" width="56" height="8" rx="4" fill="#e8590c" opacity="0.6"/>` +
      `<rect x="146" y="212" width="112" height="46" rx="12" fill="#b2f2bb"/><rect x="160" y="230" width="60" height="8" rx="4" fill="#2b8a3e" opacity="0.6"/>` +
      `<rect x="146" y="290" width="112" height="32" rx="12" fill="#5c7cfa"/><rect x="178" y="302" width="48" height="8" rx="4" fill="#ffffff"/></g>` +
      `<g stroke="#5c7cfa" stroke-width="5" stroke-linecap="round"><path d="M226 272l-10-12M246 266l2-16M260 284l14-8"/></g>` +
      `<path d="M240 290V360L258 344L272 374L288 366L274 338H298Z" fill="#ffffff" stroke="#111111" stroke-width="7" stroke-linejoin="round"/>`,
  );
}

/** A glowing Ramadan lantern in pixel art, with a crescent and stars. */
function pixelLantern() {
  const px = 18;
  const art = [
    "......gg......",
    ".....g..g.....",
    "......gg......",
    "....gggggg....",
    "...gyyyyyyg...",
    "..gyyywwyyyg..",
    "..gyyywwyyyg..",
    "..gyoyyyyoyg..",
    "..gyoyyyyoyg..",
    "..gyyyyyyyyg..",
    "..gyyyyyyyyg..",
    "...gyyyyyyg...",
    "....gggggg....",
    ".....gggg.....",
    "......gg......",
  ];
  const colours: Record<string, string> = { g: "#e0a526", y: "#ffe066", w: "#fff9db", o: "#ff922b" };
  const x0 = 200 - (art[0]!.length * px) / 2;
  const y0 = 78;
  let pixels = "";
  art.forEach((row, j) => [...row].forEach((ch, i) => {
    if (colours[ch]) pixels += `<rect x="${x0 + i * px}" y="${y0 + j * px}" width="${px}" height="${px}" fill="${colours[ch]}"/>`;
  }));
  const moon = [[1, 0], [2, 0], [0, 1], [0, 2], [1, 3], [2, 3]].map(([i, j]) => `<rect x="${300 + i! * 12}" y="${64 + j! * 12}" width="12" height="12" fill="#fff3bf"/>`).join("");
  const r = rng(53);
  let stars = "";
  for (let i = 0; i < 14; i++) stars += `<rect x="${(Math.floor(r() * 33) * 12).toFixed(0)}" y="${(Math.floor(r() * 33) * 12).toFixed(0)}" width="6" height="6" fill="#dbe4ff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
  const defs = `<radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd43b" stop-opacity="0.45"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></radialGradient>`;
  return svg(`<rect width="${S}" height="${S}" fill="#101a33"/>${stars}<circle cx="200" cy="215" r="170" fill="url(#glow)"/>${moon}${pixels}`, defs);
}

/** A date palm on a sunny hill, painted in chunky gouache shapes. */
function gouachePalm() {
  const leaf = (rot: number, len: number, fill: string) =>
    `<path transform="translate(196 150) rotate(${rot})" d="M0 0Q${len / 2} -${len * 0.22} ${len} 0Q${len / 2} ${len * 0.12} 0 0Z" fill="${fill}"/>`;
  const defs = grain("gr", 0.1);
  return svg(
    `<rect width="${S}" height="${S}" fill="#fbefd9"/><circle cx="292" cy="110" r="52" fill="#f59f3a"/><circle cx="292" cy="110" r="70" fill="#f59f3a" opacity="0.2"/>` +
      `<path d="M0 400V300Q120 250 230 286Q320 312 400 280V400Z" fill="#a9cf9a"/>` +
      `<path d="M0 400V340Q140 300 260 338Q340 360 400 336V400Z" fill="#5c9e6e"/>` +
      `<path d="M212 334Q200 240 196 150" fill="none" stroke="#8a5a3c" stroke-width="22" stroke-linecap="round"/>` +
      [180, 204, 228, 252, 276, 300].map((y) => `<path d="M${200 + (y - 150) * 0.05} ${y}h16" stroke="#6b4228" stroke-width="4" stroke-linecap="round"/>`).join("") +
      leaf(-160, 120, "#2f7d4f") + leaf(-125, 130, "#3f9a5f") + leaf(-88, 104, "#2f7d4f") + leaf(-55, 130, "#3f9a5f") + leaf(-18, 118, "#2f7d4f") + leaf(16, 100, "#3f9a5f") + leaf(160, 96, "#3f9a5f") +
      [[188, 168], [200, 172], [194, 182], [206, 184], [184, 180]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#c0582b"/>`).join("") +
      `<rect width="${S}" height="${S}" filter="url(#gr)"/>`,
    defs,
  );
}

/** A writer's desk from above: an open notebook, a fountain pen and a glass of tea. */
function deskFlatLay() {
  const lines = [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M88 ${130 + i * 22}H${i === 6 ? 160 : 214}" stroke="#7d8597" stroke-width="3" stroke-linecap="round" opacity="0.55"/>`).join("");
  return svg(
    `<rect width="${S}" height="${S}" fill="#e8a598"/><path d="M0 0H400V400H0Z" fill="none"/>` +
      `<g transform="rotate(-9 160 210)"><rect x="68" y="82" width="176" height="236" rx="10" fill="#c4554d"/><rect x="74" y="90" width="166" height="222" rx="8" fill="#fffaf0"/>${lines}<path d="M214 90V150L222 142L230 150V90Z" fill="#e0a526"/></g>` +
      `<g transform="rotate(38 250 170)"><rect x="160" y="160" width="190" height="18" rx="9" fill="#22223b"/><rect x="300" y="160" width="14" height="18" fill="#c9a227"/><path d="M160 160L132 169L160 178Z" fill="#c9a227"/></g>` +
      `<circle cx="292" cy="292" r="64" fill="#ffffff" opacity="0.95"/><circle cx="292" cy="292" r="64" fill="none" stroke="#d6c2a8" stroke-width="2"/>` +
      `<circle cx="292" cy="292" r="42" fill="#b5651d"/><circle cx="292" cy="292" r="42" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.9"/><ellipse cx="280" cy="280" rx="12" ry="7" fill="#ffffff" opacity="0.35"/>` +
      `<g transform="translate(330 250) rotate(20)"><ellipse cx="0" cy="0" rx="10" ry="6" fill="#7cb342"/><path d="M-10 0Q0 -3 10 0" stroke="#4a7a1f" stroke-width="1.5" fill="none"/></g>`,
  );
}

/** Each demo account's picture, by username. */
export const AVATARS: Record<string, () => string> = {
  sara_haddad: citadel,
  yusuf_rahman: blueprint,
  khalid_noor: inkNun,
  nadia_rahimi: letterA,
  omar_farouk: camera,
  fatimazahra: zellige,
  bilal_ahmed: phoneUi,
  tariq_hussain: pixelLantern,
  layla_karim: gouachePalm,
  hana_mansoor: deskFlatLay,
};
