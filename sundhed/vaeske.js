/* vaeske.js: den sorte væske i lungerne. Rigtig partikelvæske (position based fluid): hver dråbe har fart og tyngde, skubber til naboerne og støder mod lungevæg
   og fisk (fisk.js). Tegnes sort på et lærred under stregerne, fiskene på et lærred for sig. Kun sort og hvidt. Enhed: pt ved 320 bred. */
const VAESKE = (() => {
  const B = 320, H = 308, DT = 1 / 60, G = 620, MAX = 4000, FULD = .9, PYT = 135, NABO = 48;
  const VAEG = .9, LOFT = 330;                      // afstand til væg, højeste fart (tyk tjære)
  let ITER = 3, rum = null, S = null, D = 4.2, R = 7, RT = 5.4;

  /* ---- rummene: afstand til nærmeste væg i hvert af de tre rum (rør, venstre, højre) ---- */
  const inde = (m, p, v) => { for (let y = 0; y < H; y++) { const xs = [], Y = y + .5; for (let i = 0, n = p.length; i < n; i += 2) { const x1 = p[i], y1 = p[i + 1], x2 = p[(i + 2) % n], y2 = p[(i + 3) % n]; if ((y1 <= Y) !== (y2 <= Y)) xs.push(x1 + (Y - y1) / (y2 - y1) * (x2 - x1)); } xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - .5)); x + .5 < xs[k + 1] && x < B; x++) m[y * B + x] = v; } };
  const afstand = (m, til) => { // nøjagtig euklidisk afstand til felter, hvor m === til
    const f = new Float32Array(B * H), n = Math.max(B, H), v = new Int32Array(n), z = new Float32Array(n + 1), q = new Float32Array(n);
    for (let i = 0; i < f.length; i++) f[i] = m[i] === til ? 0 : 1e7;
    const linje = (o, st, L) => { for (let i = 0; i < L; i++) q[i] = f[o + i * st]; let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9; for (let i = 1; i < L; i++) { let s; do { const a = v[k]; s = (q[i] + i * i - q[a] - a * a) / (2 * i - 2 * a); } while (s <= z[k] && --k > -1); k++; v[k] = i; z[k] = s; z[k + 1] = 1e9; } for (let i = 0, j = 0; i < L; i++) { while (z[j + 1] < i) j++; f[o + i * st] = (i - v[j]) ** 2 + q[v[j]]; } };
    for (let x = 0; x < B; x++) linje(x, B, H); for (let y = 0; y < H; y++) linje(y * B, 1, B); return f.map(Math.sqrt);
  };
  const GX = B / 2 + 1, GY = H / 2 + 1;
  const byg = () => {
    const fri = [0, 1, 2].map(i => { const m = new Uint8Array(B * H); inde(m, RUM.rum[i][0], 1); return m; });
    const port = (x, y) => y > 106 && y < 132 && (x < 142 && x > 130 || x > 178 && x < 190);
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) if (port(x, y) && (fri[1][y * B + x] || fri[2][y * B + x])) fri[0][y * B + x] = 1;
    return fri.map(m => {
      const a = afstand(m, 0), b = afstand(m, 1), sd = a.map((v, i) => v > 0 ? v - .5 : .5 - b[i]);
      let areal = 0, bund = [0, 0]; for (let i = 0; i < m.length; i++) if (m[i]) { areal++; if (sd[i] > 4) bund = [i % B, i / B | 0]; }
      // hvert punkt i tegnegitteret låner fra nærmeste frie punkt, så det sorte går helt ind under stregerne
      const laan = new Int32Array(GX * GY).fill(-1), punkt = (gx, gy) => sd[Math.min(H - 1, gy * 2) * B + Math.min(B - 1, gx * 2)];
      for (let gy = 0; gy < GY; gy++) for (let gx = 0; gx < GX; gx++) { if (punkt(gx, gy) >= .9) { laan[gy * GX + gx] = gy * GX + gx; continue; } const o = Math.min(H - 1, gy * 2) * B + Math.min(B - 1, gx * 2); if (b[o] > 5) continue; let bedst = 1e9; for (let r = 1; r < 15 && r * r <= bedst; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx += Math.abs(dy) === r ? 1 : 2 * r) { const X = gx + dx, Y = gy + dy; if (X < 0 || Y < 0 || X >= GX || Y >= GY || punkt(X, Y) < .9) continue; const e = dx * dx + dy * dy; if (e < bedst) { bedst = e; laan[gy * GX + gx] = Y * GX + X; } } }
      const under = new Float32Array(H + 1); for (let y = H - 1; y >= 0; y--) { let c = 0; for (let x = 0; x < B; x++) c += m[y * B + x]; under[y] = under[y + 1] + c; }
      return { sd, areal, bund, laan, under };
    });
  };
  const sdf = (r, x, y) => { const s = rum[r].sd; x = Math.max(0, Math.min(B - 1.01, x - .5)); y = Math.max(0, Math.min(H - 1.01, y - .5)); const i = x | 0, j = y | 0, u = x - i, w = y - j, k = j * B + i; return (s[k] * (1 - u) + s[k + 1] * u) * (1 - w) + (s[k + B] * (1 - u) + s[k + B + 1] * u) * w; };

  /* ---- kerner og hviletæthed (målt på et tæt sekskantgitter) ---- */
  let H2, P6, SP, RHO, WQ, CX, CY, hoved; const W = r2 => r2 < H2 ? P6 * (H2 - r2) ** 3 : 0;
  const finhed = d => { D = d; R = 2 * d; RT = 1.54 * d; H2 = R * R; P6 = 4 / (Math.PI * R ** 8); SP = 30 / (Math.PI * R ** 5); RHO = 0; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) RHO += W(((i + (j & 1) / 2) * D) ** 2 + (j * D * .866) ** 2); WQ = W((.25 * R) ** 2); CX = Math.ceil(B / R) + 2; CY = Math.ceil(H / R) + 2; hoved = new Int32Array(CX * CY); };
  finhed(D);

  const ny = () => { const f = () => new Float32Array(MAX); return { n: 0, x: f(), y: f(), vx: f(), vy: f(), px: f(), py: f(), la: f(), dx: f(), dy: f(), r: new Uint8Array(MAX), nl: new Int32Array(MAX * NABO), nn: new Int32Array(MAX), na: new Int32Array(MAX), tal: [0, 0, 0], maal: [0, 0, 0], givet: [0, 0, 0], efter: 0, bobler: [], perler: [], fisk: [], fl: [0, H, H], tyk: 1, finger: null, peger: null, tilstand: 'tom', t: 0, ro: 0 }; };
  const naeste = new Int32Array(MAX), GR = new Float32Array(MAX * NABO), VW = new Float32Array(MAX * NABO), TA = new Float32Array(MAX), SX = new Float32Array(MAX), SY = new Float32Array(MAX), SU = new Float32Array(MAX), roert = new Uint8Array(MAX);

  const ind = (x, y, vx, vy, r) => { if (S.n >= MAX) return; const i = S.n++; S.x[i] = x; S.y[i] = y; S.vx[i] = vx; S.vy[i] = vy; S.r[i] = r; S.na[i] = 0; S.tal[r]++; };
  const ud = i => { S.tal[S.r[i]]--; const k = --S.n; for (const a of [S.x, S.y, S.vx, S.vy, S.r, S.na]) a[i] = a[k]; };

  /* hold en dråbe inde i sit rum, ude af boblerne og ude af fiskene */
  const hold = i => {
    let x = S.px[i], y = S.py[i]; const r = S.r[i];
    for (const b of S.bobler) if (b.rum === r) { const dx = x - b.x, dy = y - b.y, q = Math.hypot(dx, dy) || .01, m = b.r + 1.6; if (q < m) { x += dx / q * (m - q); y += dy / q * (m - q); } }
    if (r && S.tyk) { const q = FISK.ud(S.fisk, r, x, y, S.tyk); if (q) { x = q[0]; y = q[1]; roert[i] = 1; } }
    for (let k = 0; ; k++) { const d = sdf(r, x, y); if (d >= VAEG || k === 2) { if (d < .1) { x = S.x[i]; y = S.y[i]; S.vx[i] = S.vy[i] = 0; } break; } const gx = sdf(r, x + 1, y) - sdf(r, x - 1, y), gy = sdf(r, x, y + 1) - sdf(r, x, y - 1), q = Math.hypot(gx, gy); if (q < 1e-3) { x = S.x[i]; y = S.y[i]; break; } x += gx / q * (VAEG - d); y += gy / q * (VAEG - d); }
    S.px[i] = x; S.py[i] = y;
  };

  const trin = () => {
    const { x, y, vx, vy, px, py, la, dx, dy, r, nl, nn, na } = S, tom = S.tilstand === 'rens'; let n = S.n, hurtigst = 0;
    if (S.t % 4 === 0) flader(); FISK.skub(S, S.fisk, S.tyk * (1 - Math.min(1, (S.stille || 0) / 90) * .9)); roert.fill(0);
    for (let i = 0; i < n; i++) {
      vy[i] += (na[i] > 15 ? .3 : 1) * G * DT; // inde i massen bærer væsken sig selv, så den ikke trykkes sammen
      if (tom && r[i]) { const b = rum[r[i]].bund, ex = b[0] - x[i], ey = b[1] - y[i], q = Math.hypot(ex, ey) + 6; vx[i] += (ex / q * 2600 - ey / q * 700) * DT * Math.min(1, 40 / q); vy[i] += ey / q * 2600 * DT * Math.min(1, 40 / q); }
      const f = Math.hypot(vx[i], vy[i]); const m = r[i] ? LOFT : 175; if (f > m) { vx[i] *= m / f; vy[i] *= m / f; } // sejt i røret, så strålen hænger sammen
      px[i] = x[i] + vx[i] * DT; py[i] = y[i] + vy[i] * DT; hold(i);
    }
    hoved.fill(-1); for (let i = 0; i < n; i++) { const c = ((py[i] / R | 0) + 1) * CX + (px[i] / R | 0) + 1; naeste[i] = hoved[c]; hoved[c] = i; }
    na.fill(0, 0, n);
    for (let i = 0; i < n; i++) { let k = i * NABO; const e = k + NABO, X = px[i], Y = py[i], q = r[i], c = ((Y / R | 0) + 1) * CX + (X / R | 0) + 1; for (let a = -CX; a <= CX; a += CX) for (let b = -1; b <= 1; b++) for (let j = hoved[c + a + b]; j > i; j = naeste[j]) if (r[j] === q && k < e) { const ex = X - px[j], ey = Y - py[j]; if (ex * ex + ey * ey < H2) { nl[k++] = j; na[j]++; na[i]++; } } nn[i] = k; }
    const EGEN = P6 * H2 ** 3, wq = 1 / WQ, sr = -SP / RHO;
    for (let t = 0; t < ITER; t++) {
      TA.fill(EGEN, 0, n); SX.fill(0, 0, n); SY.fill(0, 0, n); SU.fill(0, 0, n); dx.fill(0, 0, n); dy.fill(0, 0, n);
      for (let i = 0; i < n; i++) { const X = px[i], Y = py[i]; let rho = 0, gx = 0, gy = 0, sum = 0; for (let k = i * NABO, e = nn[i]; k < e; k++) { const j = nl[k], ex = X - px[j], ey = Y - py[j], r2 = ex * ex + ey * ey; if (r2 >= H2) { VW[k] = GR[k] = 0; continue; } const q = Math.sqrt(r2) + 1e-4, a = H2 - r2, w = P6 * a * a * a, g = sr * (R - q) * (R - q) / q, u = g * g * r2; VW[k] = w; GR[k] = g; rho += w; TA[j] += w; gx += g * ex; gy += g * ey; SX[j] -= g * ex; SY[j] -= g * ey; sum += u; SU[j] += u; } TA[i] += rho; SX[i] += gx; SY[i] += gy; SU[i] += sum; }
      for (let i = 0; i < n; i++) { const C = TA[i] / RHO - 1; la[i] = C > 0 ? -1.5 * C / (SU[i] + SX[i] * SX[i] + SY[i] * SY[i] + .004) : 0; }
      for (let i = 0; i < n; i++) { const X = px[i], Y = py[i], li = la[i]; let ax = 0, ay = 0; for (let k = i * NABO, e = nn[i]; k < e; k++) { const w = VW[k]; if (!w) continue; const j = nl[k], v = w * wq, v2 = v * v, g = GR[k] * (li + la[j] - .02 * v2 * v2), a = g * (X - px[j]), b = g * (Y - py[j]); ax += a; ay += b; dx[j] -= a; dy[j] -= b; } dx[i] += ax; dy[i] += ay; }
      for (let i = 0; i < n; i++) { const a = dx[i], b = dy[i]; px[i] += a > 1.5 ? 1.5 : a < -1.5 ? -1.5 : a; py[i] += b > 1.5 ? 1.5 : b < -1.5 ? -1.5 : b; hold(i); }
    }
    for (let i = 0; i < n; i++) { let a = (px[i] - x[i]) / DT, b = (py[i] - y[i]) / DT; if (sdf(r[i], px[i], py[i]) < VAEG + .3) { a *= .9; b *= .97; } if (roert[i]) { const h = FISK.ved(S.fisk, r[i], px[i], py[i]); a = h[0] + (a - h[0]) * .15; b = h[1] + (b - h[1]) * .15; } /* at blive skubbet ud af en krop er ikke fart */ vx[i] = a; vy[i] = b; }
    /* tykt: naboer trækker hinanden med (XSPH) */
    dx.fill(0, 0, n); dy.fill(0, 0, n); SU.fill(1e-12, 0, n);
    for (let i = 0; i < n; i++) for (let k = i * NABO, e = nn[i]; k < e; k++) { const w = VW[k]; if (!w) continue; const j = nl[k], a = (vx[j] - vx[i]) * w, b = (vy[j] - vy[i]) * w; dx[i] += a; dy[i] += b; dx[j] -= a; dy[j] -= b; SU[i] += w; SU[j] += w; }
    for (let i = 0; i < n; i++) { const s = .3 / SU[i]; dx[i] *= s; dy[i] *= s; }
    S.stille = S.tilstand === 'fuld' && !urolig() ? (S.stille || 0) + 1 : 0; const sejt = S.tilstand === 'fuld' ? .975 - .14 * Math.min(1, S.stille / 90) : .994; // tungere, når der ikke hældes
    for (let i = n - 1; i >= 0; i--) {
      vx[i] = (vx[i] + dx[i]) * sejt; vy[i] = (vy[i] + dy[i]) * sejt; x[i] = px[i]; y[i] = py[i]; if (r[i] && y[i] < S.fl[r[i]] + 14) { const f = Math.abs(vx[i]) + Math.abs(vy[i]); if (f > hurtigst) hurtigst = f; }
      if (!r[i]) for (const k of [1, 2]) if (sdf(k, x[i], y[i]) > 1) { S.tal[0]--; S.tal[k]++; r[i] = k; vx[i] += k === 1 ? -45 : 45; break; }
      if (tom) { const b = rum[r[i]].bund; if (!r[i] || Math.hypot(x[i] - b[0], y[i] - b[1]) < 9 + Math.max(0, S.t - 90) * .3) ud(i); /* afløbet bliver større, så en fisk ikke kan ligge i vejen for de sidste dråber */ }
    }
    /* luftbobler: stiger, glider langs væggen og brister i overfladen */
    for (const b of [...S.bobler]) { b.v = Math.min(95, b.v + 5); b.y -= b.v * DT; b.x += Math.sin(b.t += .16) * .35; const d = sdf(b.rum, b.x, b.y); if (d < b.r + 2) { const gx = sdf(b.rum, b.x + 1, b.y) - sdf(b.rum, b.x - 1, b.y); b.x += (gx || .5) * 1.2; b.y += b.v * DT * .6; b.liv -= 2; } let o = 0; for (let i = 0; i < n; i += 2) if (r[i] === b.rum && y[i] < b.y - b.r && y[i] > b.y - b.r - 7 && Math.abs(x[i] - b.x) < b.r) o++; if (--b.liv < 0 || o < 2 && b.liv < 230) { S.bobler.splice(S.bobler.indexOf(b), 1); stoed(b.x, b.y, b.r * 2.4, 0, -60, b.rum); } }
    for (const f of S.fisk) FISK.trin(f, S.fisk, verden, true); perler();
    S.ro = hurtigst < 70 && !S.bobler.length && !urolig() ? S.ro + 1 : 0;
  };

  /* ---- fiskenes verden ---- */
  /* overfladen regnes ud af mængden: så højt står det, når væsken og fiskene fylder rummet nedefra */
  const flader = () => { for (const k of [1, 2]) { let a = S.tal[k] * .866 * D * D / PAK; for (const f of S.fisk) if (f.k === k) a += f.L * f.H * 1.25 * f.d; const u = rum[k].under; let y = H - 1; while (y > 60 && u[y] < a) y--; S.fl[k] += (y - S.fl[k]) * .25; } }, PAK = 1.16;
  const verden = {
    sdf, flade: k => S.fl[k], bund: k => rum[k].bund[1], midt: k => k === 1 ? 78 : 242, get taet() { return 4.6 / (D * D); }, get fuld() { return S.tilstand === 'fuld'; }, get finger() { return S.finger; }, get peger() { return S.peger; },
    stoed: (...a) => stoed(...a), boble: (k, x, y, r) => { if (S.perler.length < 9) S.perler.push({ k, x, y, r, v: 8, t: Math.random() * 6 }); },
    dryp: f => { for (let i = 0, c = 0; i < S.n && c < 7; i++) if (S.r[i] === f.k && Math.abs(S.x[i] - f.x[0]) < f.H * 2.2 && S.y[i] < S.fl[f.k] + 5) { S.vy[i] = -150 - Math.random() * 90; S.vx[i] = (S.x[i] - f.x[0]) * 3.4; c++; } },
    sted: (k, m, y0, x, y) => { let b = null; for (let i = 0; i < 24; i++) { const X = (k === 1 ? 8 : 176) + Math.random() * 136, Y = Math.min(y0, rum[k].bund[1] - m) + Math.random() * Math.max(4, rum[k].bund[1] - y0), d = sdf(k, X, Y); if (d < m) { if (!b || d > b[2]) b = [X, Y, d]; continue; } if (Math.hypot(X - (k === 1 ? 142 : 178), Y - 118) < 34 || Math.hypot(X - x, Y - y) < 36 && i < 16) continue; return [X, Y]; } return [b[0], b[1]]; },
  };
  /* små hvide luftperler fra munden. De brister i overfladen */
  const perler = () => { for (const p of [...S.perler]) { p.v = Math.min(46, p.v + 1.6); p.y -= p.v * DT; p.x += Math.sin(p.t += .13) * .3; if (p.y < S.fl[p.k] + p.r + 2 || sdf(p.k, p.x, p.y) < p.r + 1) { S.perler.splice(S.perler.indexOf(p), 1); if (S.tyk > .5) stoed(p.x, p.y, 9, 0, -34, p.k); } } };
  /* er en fisk på vej op i overfladen, i panik eller i luften? */
  const urolig = () => S.finger || S.fisk.some(f => f.plan !== 'svoem' && f.plan !== 'kig' || f.y.some((y, i) => y - f.r[i] < S.fl[f.k] + 2));
  /* i hvile bevæger kun fiskene sig. Alt omkring dem er sort, så væsken behøver ikke at regne med */
  const hvil = () => { S.t++; for (const f of S.fisk) FISK.trin(f, S.fisk, verden, false); perler(); if (urolig()) { S.ro = 0; S.tyk = .05; for (let i = 0; i < S.n; i++) S.vx[i] = S.vy[i] = 0; } };

  /* skub: alt inden for radius q får fart */
  const stoed = (X, Y, q, ax, ay, k) => { for (let i = 0; i < S.n; i++) { if (k && S.r[i] !== k) continue; const a = S.x[i] - X, b = S.y[i] - Y, d = Math.hypot(a, b); if (d > q) continue; const w = 1 - d / q, u = ax === null ? a / (d + 1) * ay : ax; S.vx[i] += u * w; S.vy[i] += (ax === null ? b / (d + 1) * ay * .6 - ay * .7 : ay) * w; } S.ro = S.stille = 0; };
  const boble = (k, x, y, r) => { if (S.bobler.length < 5 && sdf(k, x, y) > r + 1 && y > S.fl[k] + r) S.bobler.push({ rum: k, x, y, r, v: 12, t: Math.random() * 6, liv: 260 }); };

  /* dybeste sted med fri vej op, så boblen når overfladen */
  const fra = (k, r) => { let bedst = null; for (let x = 6; x < B - 6; x += 3) for (let y = 78, y0 = 0; y < H; y += 3) { if (sdf(k, x, y) > r + 2.5) { y0 ||= y; if (y - y0 > 40 && (!bedst || y - y0 > bedst[2])) bedst = [x, y, y - y0]; } else y0 = 0; } if (bedst) boble(k, bedst[0], bedst[1], r); };

  /* ---- forløbet ---- */
  const varm = () => { if (rum) return; const a = performance.now(); rum = byg(); if (performance.now() - a > 80) finhed(5.2); };
  const klar = () => { varm(); S = ny(); for (const k of [1, 2]) { S.maal[k] = Math.round(rum[k].areal * FULD / (.866 * D * D)); laeg(k, PYT); S.givet[k] = PYT; }
    for (const o of FISK.SLAGS) { const b = rum[o.k].bund, nr = S.fisk.filter(f => f.k === o.k).length, side = o.k === 1 ? 1 : -1; S.fisk.push(FISK.lav(o, b[0] + side * (o.k === 2 ? 26 : 34 + nr * 22), b[1] - 14 - nr * 5, side)); }
    flader(); S.fl = S.fl.map(() => 250); for (let i = 0; i < 90; i++) { S.t++; trin(); } S.t = 0; };
  const frem = () => {
    S.t++; S.tyk = Math.min(1, S.tyk + .07);
    if (S.tilstand === 'fyld') {
      const alt = S.maal[1] + S.maal[2], fart = 5.6 * (3.5 / D) ** 2; let mangler = alt - S.givet[1] - S.givet[2];
      for (S.rest = (S.rest || 0) + fart; S.rest >= 1; S.rest--) if (mangler > 0) { mangler--; const k = S.givet[1] / S.maal[1] <= S.givet[2] / S.maal[2] ? 1 : 2, side = k === 1 ? -1 : 1; S.givet[k]++; ind(160 + side * (9 + Math.random() * 3 + 1.5 * Math.sin(S.t / 9)), 34 + Math.random() * 5, side * -8, 150, 0); }
      if (mangler <= 0 && (S.tal[0] < 6 || ++S.efter > 200)) { S.tilstand = 'fuld'; S.t = 0; for (const f of S.fisk) f.naeste = Math.min(f.naeste, 60 + f.gaet * 30); }
    } else if (S.tilstand === 'fuld') { if (S.t === 30) fra(1, 7); if (S.t === 100) fra(2, 8.5); }
    else if (S.tilstand === 'rens' && !S.n) { S.tilstand = 'ren'; S.t = 0; S.sig?.('ren'); }
    else if (S.tilstand === 'ren' && S.t > 130) { S.tilstand = 'fyld'; S.t = S.efter = 0; for (const k of [1, 2]) S.givet[k] = S.tal[k]; S.sig?.('igen'); }
    trin();
  };
  const laeg = (k, antal) => { const p = []; for (let j = 0, y = H - 2; y > 4; j++, y -= D * .866) for (let x = 2 + (j & 1) * D / 2; x < B - 2; x += D) if (sdf(k, x, y) >= VAEG) p.push([x, y]); p.slice(0, antal).forEach(q => ind(q[0], q[1], 0, 0, k)); };
  /* fyldt med det samme: læg dråberne ud nedefra */
  const fyldt = () => { S.n = 0; S.tal.fill(0); for (const k of [1, 2]) laeg(k, S.maal[k]); S.tilstand = 'fuld'; S.t = 200; S.fisk = []; for (let i = 0; i < 40; i++) trin(); for (let i = 0; i < 40; i++) flader(); const P = [[2, 218, 190, -1], [1, 52, 170, 1], [1, 96, 226, -1]]; S.fisk = FISK.SLAGS.map((o, i) => { const [, x, y, m] = P[i], f = FISK.lav(o, x, y, m); f.d = 1; f.fase = 1 + i; for (let j = 0; j < 6; j++) f.y[j] += 5 * Math.sin(j / 5 * 3 + i); return f; }); };

  /* ---- tegningen: tæthed på et gitter og en skarp kant (marching squares). Kanten koger i tre udgaver som stregerne ---- */
  const felt = new Float32Array(GX * GY), laant = new Float32Array(GX * GY), blidt = new Float32Array(GX * GY), ISO = .4, KOG = [0, 1, 2].map(f => Float32Array.from({ length: GX * GY }, (_, i) => (Math.sin(i * 12.9898 + f * 78.233) * 43758.5453 % 1) * .05));
  const flade = (k, kog) => {
    felt.fill(0); const { x, y, r, n } = S; let nogen = false;
    for (let i = 0; i < n; i++) { if (r[i] !== k) continue; nogen = true; const a = Math.max(0, Math.ceil((x[i] - RT) / 2)), b = Math.min(GX - 1, (x[i] + RT) / 2 | 0), c = Math.max(0, Math.ceil((y[i] - RT) / 2)), e = Math.min(GY - 1, (y[i] + RT) / 2 | 0); for (let q = c; q <= e; q++) for (let p = a; p <= b; p++) { const w = 1 - ((p * 2 - x[i]) ** 2 + (q * 2 - y[i]) ** 2) / (RT * RT); if (w > 0) felt[q * GX + p] += w * w; } }
    if (!nogen) return null; const l = rum[k].laan, o = KOG[kog]; for (let i = 0; i < l.length; i++) blidt[i] = l[i] < 0 ? 0 : felt[l[i]]; // lån først, udjævn så kanten, så den ikke bliver takket
    for (let i = GX + 1; i < l.length - GX - 1; i++) laant[i] = l[i] < 0 ? 0 : blidt[i] * .4 + (blidt[i - 1] + blidt[i + 1] + blidt[i - GX] + blidt[i + GX]) * .15 + o[i]; const P = new Path2D(), f = laant;
    for (let j = 0; j < GY - 1; j++) for (let i = 0, lb = -1; i <= GX - 1; i++) {
      const q = j * GX + i, slut = i === GX - 1, a = !slut && f[q] > ISO, b = !slut && f[q + 1] > ISO, c = !slut && f[q + GX + 1] > ISO, d = !slut && f[q + GX] > ISO, fuld = a && b && c && d;
      if (fuld) { if (lb < 0) lb = i; continue; } if (lb >= 0) { P.rect(lb * 2, j * 2, (i - lb) * 2, 2.02); lb = -1; } if (!(a || b || c || d)) continue;
      const X = i * 2, Y = j * 2, m = (u, v) => 2 * (ISO - u) / (v - u), p = []; if (a) p.push(X, Y); if (a !== b) p.push(X + m(f[q], f[q + 1]), Y); if (b) p.push(X + 2, Y); if (b !== c) p.push(X + 2, Y + m(f[q + 1], f[q + GX + 1])); if (c) p.push(X + 2, Y + 2); if (c !== d) p.push(X + m(f[q + GX], f[q + GX + 1]), Y + 2); if (d) p.push(X, Y + 2); if (a !== d) p.push(X, Y + m(f[q], f[q + GX]));
      P.moveTo(p[0], p[1]); for (let s = 2; s < p.length; s += 2) P.lineTo(p[s], p[s + 1]); P.closePath();
    }
    return P;
  };
  /* vådt genskin: en hvid tuschstreg og en kort hale lige inden for lungens yderkant, kun hvor der er sort bag */
  const glans = k => { const p = RUM.rum[k][0], n = p.length, y0 = 92, ud = []; for (let y = y0; y <= 142; y += 2) { let x = k === 1 ? 1e9 : -1e9; for (let i = 0; i < n; i += 2) { const y1 = p[i + 1], y2 = p[(i + 3) % n]; if ((y1 <= y) === (y2 <= y)) continue; const q = p[i] + (y - y1) / (y2 - y1) * (p[(i + 2) % n] - p[i]); x = k === 1 ? Math.min(x, q) : Math.max(x, q); } ud.push([x + (k === 1 ? 10 : -10), y]); } return ud; };
  let skin = null;
  const vaad = (g, k, kog) => { if (!k) return; skin ??= [0, 1, 2].map(i => i ? glans(i) : []); const sort = q => laant[Math.round(q[1] / 2) * GX + Math.round(q[0] / 2)] > ISO + .3; g.strokeStyle = '#fff'; g.lineWidth = 2.5 * B / g.canvas.clientWidth; g.lineCap = g.lineJoin = 'round'; g.beginPath(); let f = false; for (const q of skin[k]) { const y = q[1], med = sort(q) && (k === 1 ? y < 118 || y > 126 && y < 134 : y > 112 && y < 128 || y > 136); if (med) g[f ? 'lineTo' : 'moveTo'](q[0] + Math.sin(y * .3 + kog * 2.1) * .35, y); f = med; } g.stroke(); };
  let klip = null;
  const tegn = (c, kog) => { const g = c.getContext('2d'), s = c.width / B; klip ??= RUM.rum.map(([p]) => { const q = new Path2D(); for (let i = 0; i < p.length; i += 2) q[i ? 'lineTo' : 'moveTo'](p[i], p[i + 1]); q.closePath(); return q; }); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(s, 0, 0, s, 0, 0); g.fillStyle = '#000'; for (const k of [0, 1, 2]) { const P = flade(k, kog); if (!P) continue; g.save(); g.clip(klip[k]); g.fill(P); vaad(g, k, kog); g.restore(); } };
  const tegnFisk = (c, kog) => { const g = c.getContext('2d'), s = c.width / B, lw = 2.5 * B / (c.clientWidth || B); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(s, 0, 0, s, 0, 0); for (const k of [1, 2]) { g.save(); g.clip(klip[k]); g.fillStyle = '#fff'; g.beginPath(); for (const p of S.perler) if (p.k === k) { g.moveTo(p.x + p.r, p.y); g.arc(p.x, p.y, p.r, 0, 7); } g.fill(); for (const f of S.fisk) if (f.k === k) FISK.tegn(g, f, lw, kog); g.restore(); } };

  /* ---- på siden ---- */
  let tid = 0, maalt = 0, side = 2;
  const paa = (rod, sig) => {
    const b = rod.offsetWidth, z = Math.min(3, devicePixelRatio || 1), laerred = () => { const c = document.createElement('canvas'); c.width = Math.round(b * z); c.height = Math.round(b * .96 * z); c.style.width = b + 'px'; c.setAttribute('aria-hidden', 'true'); return c; }, c = laerred(), cf = laerred(); rod.prepend(c, cf);
    if (!S) klar(); S.sig = sig; S.finger = S.peger = null;
    if (LIV.RO.matches) { if (S.tilstand !== 'fuld') { klar(); fyldt(); } tegn(c, 0); tegnFisk(cf, 0); return; }
    let synlig = true, sidst = 0, gaeld = 0, ur = 0, nr = 0, start = performance.now() + (S.tilstand === 'tom' ? 700 : 0), sovKog = -1; const oje = new IntersectionObserver(l => { synlig = l.at(-1).isIntersecting; vaek(); }); oje.observe(rod);
    const loop = t => {
      ur = 0; if (!c.isConnected) return oje.disconnect(); if (document.hidden || !synlig) { sidst = 0; return; } ur = requestAnimationFrame(loop); if (t > start && S.tilstand === 'tom') { S.tilstand = 'fyld'; S.t = 0; }
      const dt = sidst ? Math.min(.05, (t - sidst) / 1000) : 1 / 30; sidst = t; gaeld += dt; if (gaeld < 1 / 30 - .003) return; gaeld = Math.min(.02, Math.max(0, gaeld - 1 / 30)); const kog = Math.floor(t / 300) % 3;
      if (S.finger) S.finger.t += 2; if (S.peger && (S.peger[2] -= 2) < 0) S.peger = null;
      if (S.tilstand === 'fuld' && S.ro > 40 && S.t > 200) { hvil(); hvil(); if (kog !== sovKog) tegn(c, sovKog = kog); tegnFisk(cf, kog); return; }
      const a = performance.now(); frem(); frem(); tegn(c, kog); tegnFisk(cf, kog); tid += performance.now() - a; if (++maalt === 40) { ITER = tid / 40 > 15 ? 2 : 3; tid = maalt = 0; }
    };
    const vaek = () => { if (!ur && c.isConnected && synlig && !document.hidden) ur = requestAnimationFrame(loop); }; document.addEventListener('visibilitychange', function f() { c.isConnected ? vaek() : document.removeEventListener('visibilitychange', f); });
    const sted = e => { const q = rod.getBoundingClientRect(), s = B / q.width; return [(e.clientX - q.left) * s, (e.clientY - q.top) * s]; }; let f0 = null;
    rod.addEventListener('pointerdown', e => { const [x, y] = f0 = sted(e); const k = side = x < 150 ? 1 : 2; stoed(x, y, 50, null, 240, k); boble(k, x, y, 4 + Math.random() * 3); S.finger = { x, y, k, t: 0 }; S.peger = [x, y, 80]; FISK.skraem(S.fisk, k, x, y); });
    rod.addEventListener('pointermove', e => { if (!f0 || !e.buttons && e.pointerType === 'mouse') return; const p = sted(e); stoed(p[0], p[1], 26, Math.max(-160, Math.min(160, (p[0] - f0[0]) * 14)), Math.max(-160, Math.min(160, (p[1] - f0[1]) * 14))); f0 = p; if (S.finger) { S.finger.x = p[0]; S.finger.y = p[1]; S.finger.k = p[0] < 160 ? 1 : 2; } S.peger = [p[0], p[1], 80]; });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave']) rod.addEventListener(n, () => { f0 = null; if (S) S.finger = null; }); vaek();
  };
  const rens = () => { if (!S || LIV.RO.matches || !['fuld', 'fyld'].includes(S.tilstand)) return false; S.tilstand = 'rens'; S.t = 0; S.bobler.length = S.perler.length = 0; S.ro = 0; S.efter = 0; return true; };
  return { paa, rens, varm, get side() { return side; }, get tilstand() { return S?.tilstand; }, _: { finhed, klar, frem, hvil, fyldt, sdf, tegn, tegnFisk, stoed, boble, start: () => { S.tilstand = 'fyld'; }, get S() { return S; }, get rum() { return rum; } } };
})();
