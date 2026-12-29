/* tusch.js: én rund tusch. Alle streger er udfyldte blækformer: rolig hånd (midterlinjen svajer), ru kant, samme bredde. Fast froe = samme tegning hver gang. */
const TUSCH = (() => {
  const W = 2.5;
  const froe = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
  /* blød stoej i én dimension, bølgelængde l */
  const stoej = (r, l) => { const v = Array.from({ length: 512 }, () => r() * 2 - 1); return s => { const x = s / l + 100, i = Math.floor(x), t = x - i, u = t * t * (3 - 2 * t); return v[i & 511] * (1 - u) + v[i + 1 & 511] * u; }; };
  const jaevn = (p, d = 1.6) => { const o = [p[0]]; let rest = d; for (let i = 1; i < p.length; i++) { let [ax, ay] = p[i - 1]; const [bx, by] = p[i]; let l = Math.hypot(bx - ax, by - ay); while (l >= rest) { const t = rest / l; ax += (bx - ax) * t; ay += (by - ay) * t; o.push([ax, ay]); l -= rest; rest = d; } rest -= l; } const e = p[p.length - 1], q = o[o.length - 1]; if (Math.hypot(e[0] - q[0], e[1] - q[1]) > .3) o.push(e); return o; };
  /* punkter -> blækform */
  const streg = (punkter, navn, o = {}) => {
    const r = froe(navn), w = o.w || W, h = o.haand ?? .8, p = jaevn(punkter), n = p.length;
    const a = stoej(r, 46), b = stoej(r, 46), c = stoej(r, 13), e1 = stoej(r, 3.4), e2 = stoej(r, 3.4), tryk = stoej(r, 38);
    const m = p.map(([x, y], i) => { const s = i * 1.6; return [x + a(s) * h + c(s) * .16, y + b(s) * h + c(s + 700) * .16]; });
    const v = [], g = []; let ta = 0;
    for (let i = 0; i < n; i++) {
      const q = m[Math.max(0, i - 1)], z = m[Math.min(n - 1, i + 1)]; let dx = z[0] - q[0], dy = z[1] - q[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const s = i * 1.6, k = w / 2 * (1 + tryk(s) * .045);
      v.push([m[i][0] - dy * (k + e1(s) * .13), m[i][1] + dx * (k + e1(s) * .13)]); g.push([m[i][0] + dy * (k + e2(s) * .13), m[i][1] - dx * (k + e2(s) * .13)]);
    }
    const kap = (c0, fra, sg) => { const u = Math.atan2(fra[1] - c0[1], fra[0] - c0[0]), o = []; for (let j = 1; j < 7; j++) { const t = u + sg * Math.PI * j / 7; o.push([c0[0] + Math.cos(t) * w / 2, c0[1] + Math.sin(t) * w / 2]); } return o; };
    const f = [...v, ...kap(m[n - 1], v[n - 1], -1), ...g.reverse(), ...kap(m[0], g[n - 1], -1)];
    return 'M' + f.map(q => q[0].toFixed(2) + ' ' + q[1].toFixed(2)).join('L') + 'Z';
  };
  const bue = (x, y, r, a, b) => Array.from({ length: 15 }, (_, i) => { const t = a + (b - a) * i / 14; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; });
  /* afrundet ramme trukket i ét strøg; starter på overkanten og kører lidt forbi sin egen start */
  const ramme = (w, h, rad, navn) => {
    const r = froe('r' + navn), P = Math.PI, i = W / 2 + .8, j = () => (r() - .5) * 3, R = () => Math.max(6, Math.min(rad, h / 2 - i, w / 2 - i) * (.92 + r() * .13));
    const a = R(), b = R(), c = R(), d = R(), s = Math.min(w / 2, i + a + 8 + r() * 5), over = 4;
    return streg([[s, i], [w - i - a, i], ...bue(w - i - a, i + a, a, -P / 2, 0), [w - i, h - i - b], ...bue(w - i - b, h - i - b, b, 0, P / 2), [i + c, h - i], ...bue(i + c, h - i - c, c, P / 2, P), [i, i + d], ...bue(i + d, i + d, d, P, P * 1.5), [s - 6, i + .2], [s + over, i + .5]], navn, { haand: Math.min(1, h / 60) });
  };
  const ring = (d, navn) => { const r = froe('o' + navn), c = d / 2, R = c - W / 2 - .6, a = r() * 6.28, k = .03 + r() * .03; return streg(Array.from({ length: 64 }, (_, i) => { const t = a + i / 61 * 6.42; return [c + Math.cos(t) * R * (1 - k * (i / 64)), c + Math.sin(t) * R * (1 - k * Math.sin(i / 20))]; }), navn, { haand: .5 }); };
  /* flade fyldt med tuschstrøg frem og tilbage; enkelte hvide sprækker */
  const fyld = (x, y, w, h, navn) => { const r = froe('f' + navn), d = W * .8, p = []; let s = 0; const lod = h > w; const L = lod ? w : h, N = Math.max(2, Math.round((L - W) / d)); for (let i = 0; i <= N; i++) { const t = W / 2 + (L - W) * i / N; const u = W / 2 + r() * 1.2, z = (lod ? h : w) - W / 2 - r() * 1.2; const q = lod ? [[x + t, y + u], [x + t + r() - .5, y + z]] : [[x + u, y + t], [x + z, y + t + r() - .5]]; p.push(...(s++ % 2 ? q.reverse() : q)); } return streg(p, navn, { haand: .35 }); };
  return { W, froe, streg, ramme, ring, fyld, bue };
})();
