/* Dibujo de los frascos (usado por la tienda y por el panel) */
(function () {
  "use strict";

  // Formas de frasco: trazo, límites del líquido, etiqueta, cuello y tapa
  const SH = [
    { d: "M22 44h56a6 6 0 0 1 6 6v74a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V50a6 6 0 0 1 6-6z", y0: 44, y1: 130, lab: [28, 76, 44, 30], neck: [42, 34, 16, 10], cap: [36, 10, 28, 26, 3] },
    { d: "M24 56h52a10 10 0 0 1 10 10v54a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10V66a10 10 0 0 1 10-10z", y0: 56, y1: 130, lab: [28, 80, 44, 28], neck: [40, 44, 20, 12], cap: [34, 14, 32, 32, 6] },
    { d: "M32 130c-12-1-17-9-17-20V80c0-14 8-24 21-27v-9h28v9c13 3 21 13 21 27v30c0 11-5 19-17 20z", y0: 44, y1: 130, lab: [30, 84, 40, 26], neck: [38, 36, 24, 8], cap: [38, 8, 24, 30, 12] },
    { d: "M30 38h40a4 4 0 0 1 4 4v84a4 4 0 0 1-4 4H30a4 4 0 0 1-4-4V42a4 4 0 0 1 4-4z", y0: 38, y1: 130, lab: [32, 70, 36, 40], neck: [43, 28, 14, 10], cap: [39, 8, 22, 22, 2] }
  ];

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const okHex = h => /^#[0-9a-f]{6}$/i.test(h || "") ? h : "#c9a24a";

  function mix(hex, t, to) {
    const n = parseInt(okHex(hex).slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => Math.round(v + (to - v) * t);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  let uid = 0;
  function bottle(p, tx, ty, sc, withLabel, colOverride) {
    const s = SH[+p.forma] || SH[0], id = "b" + (uid++);
    const col = okHex(colOverride || p.col), cap = okHex(p.cap);
    const [lx, ly, lw, lh] = s.lab, [nx, ny, nw, nh] = s.neck, [cx, cy, cw, ch, cr] = s.cap;
    const word = esc(String(p.nombre || "").split(" ")[0].toUpperCase().slice(0, 9));
    const lq = s.y0 + (s.y1 - s.y0) * 0.16;
    return `<g transform="translate(${tx} ${ty}) scale(${sc})">
    <defs>
      <clipPath id="${id}c"><path d="${s.d}"/></clipPath>
      <linearGradient id="${id}l" x1="0" x2="1"><stop offset="0" stop-color="${mix(col, .45, 255)}"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="${mix(col, .35, 0)}"/></linearGradient>
      <linearGradient id="${id}k" x1="0" x2="1"><stop offset="0" stop-color="${mix(cap, .35, 255)}"/><stop offset=".5" stop-color="${cap}"/><stop offset="1" stop-color="${mix(cap, .4, 0)}"/></linearGradient>
    </defs>
    <ellipse cx="50" cy="133" rx="38" ry="4" fill="#000" opacity=".12"/>
    <rect x="${nx}" y="${ny}" width="${nw}" height="${nh + 2}" fill="#b9b4a8"/>
    <path d="${s.d}" fill="#fff" fill-opacity=".7"/>
    <g clip-path="url(#${id}c)">
      <rect x="0" y="${lq}" width="100" height="${s.y1 - lq + 2}" fill="url(#${id}l)"/>
      <rect x="0" y="${lq}" width="100" height="2" fill="#fff" opacity=".45"/>
      ${withLabel ? `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="#faf8f2" opacity=".92"/>
      <text x="${lx + lw / 2}" y="${ly + lh / 2 + 2.2}" text-anchor="middle" font-family="GT Inter,Helvetica Neue,Arial,sans-serif" font-weight="800" font-size="${word.length > 7 ? 5.6 : 7}" fill="#111" letter-spacing=".4">${word}</text>` : ""}
      <rect x="22" y="40" width="7" height="96" fill="#fff" opacity=".38"/>
    </g>
    <path d="${s.d}" fill="none" stroke="#9c978b" stroke-width="1.2"/>
    <rect x="${cx}" y="${cy}" width="${cw}" height="${ch}" rx="${cr}" fill="url(#${id}k)" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>
  </g>`;
  }

  function art(p) {
    const n = Math.min(4, +p.set || 0);
    if (n === 2) return `<svg viewBox="0 0 160 140" role="img" aria-label="Set de dos perfumes">${bottle(p, -6, 6, .9, true)}${bottle(p, 64, 6, .9, true)}</svg>`;
    if (n >= 3) {
      const gap = n === 4 ? 38 : 46, start = (160 - (gap * (n - 1) + 52)) / 2;
      const items = Array.from({ length: n }, (_, i) => bottle(p, start + i * gap, 30, .52, false, i % 2 ? mix(p.col, .22, 255) : null)).join("");
      return `<svg viewBox="0 0 160 140" role="img" aria-label="Set de ${n} perfumes">${items}</svg>`;
    }
    return `<svg viewBox="0 0 100 140" role="img" aria-label="${esc(p.nombre)}">${bottle(p, 0, 0, 1, true)}</svg>`;
  }

  window.GTArt = { art, esc };
})();
