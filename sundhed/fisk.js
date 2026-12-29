/* fisk.js: tre fisk i lungerne. Hver har en rygsøjle på seks led, der mærker væsken hver for sig: strålen river i dem, opdriften bærer dem, og i luften falder de.
   De skubber til dråberne med kroppen og kaster dem med halen. Tegnes på et lærred for sig, hvide med sort tusch, så de ses både i luft og i sort. Enhed: pt ved 320 bred. */
const FISK = (() => {
  const N = 6, DT = 1 / 60, G = 620, PI = Math.PI, r01 = Math.random, klem = (v, a, b) => v < a ? a : v > b ? b : v;
  /* k = lunge (1 venstre, 2 højre), L = længde, H = halv højde */
  const SLAGS = [
    { navn: 'bjarne', k: 2, L: 66, H: 14.5, R: 18, fart: 150, hale: 1, sur: 1, ms: 1, oeS: 1, som: [1, 2, 3], gaet: 7 },
    { navn: 'stribe', k: 1, L: 50, H: 11, R: 14, fart: 165, hale: 1, ms: 1.06, oeS: 1.1, gaet: 4 },
    { navn: 'hale', k: 1, L: 46, H: 9.6, R: 12.5, fart: 155, hale: 1.2, ms: 1.1, oeS: 1.14, foelg: 1, gaet: 5 },
  ];

  /* Størrelse: 60 % mindre, derefter 15 % større (.4 x 1.15). Alle mål ovenfor er tegningens, STR er størrelsen i lungen */
  const STR = .46; for (const o of SLAGS) { o.L *= STR; o.H *= STR; o.R *= STR; }

  const lav = (o, x, y, side) => { const f = { ...o, x: [], y: [], vx: Array(N).fill(0), vy: Array(N).fill(0), n: new Float32Array(N), ux: new Float32Array(N), uy: new Float32Array(N), hx: new Float32Array(N), hy: new Float32Array(N), r: [], fase: r01() * 6, m: side, d: 0, ro: 0, tid: 0, til: null, tilt: 0, plan: 'svoem', gab: 0, blink: 60 + r01() * 200, fin: 0, ox: 0, oy: 0, mx: x, my: y, luft: 0, ryst: 0, kraft: 0, klemt: 0, naeste: 300 + r01() * 300, bob: 200 + r01() * 200 }; for (let i = 0; i < N; i++) { f.x.push(x - side * i * o.L / 5); f.y.push(y); f.r.push([.8 * o.R, .95 * o.R, .8 * o.H, .62 * o.H, .42 * o.H, .6 * o.H][i]); } f.op = side * -.2; f.sno = side * .3; return f; };

  /* ---- udsving langs kroppen: en bølge, der vokser mod halen ---- */
  const sving = (f, s) => f.L * (.018 + .1 * f.kraft) * (.12 + .88 * s * s) * Math.sin(f.fase - s * 5.4);
  const hz = f => f.luft ? 6.5 : 1.3 + 4.2 * f.kraft;

  /* ---- væsken mærker fisken. Kaldes én gang pr. trin, før dråberne flytter sig ---- */
  const skub = (S, fisk, tyk) => {
    for (const f of fisk) {
      f.n.fill(0); f.ux.fill(0); f.uy.fill(0); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let i = 0; i < N; i++) { x0 = Math.min(x0, f.x[i]); x1 = Math.max(x1, f.x[i]); y0 = Math.min(y0, f.y[i]); y1 = Math.max(y1, f.y[i]); const s = i / 5, a = Math.max(0, i - 1), b = Math.min(5, i + 1), tx = f.x[b] - f.x[a], ty = f.y[b] - f.y[a], q = Math.hypot(tx, ty) || 1, w = f.L * (.018 + .1 * f.kraft) * (.12 + .88 * s * s) * Math.cos(f.fase - s * 5.4) * hz(f) * 2 * PI * .3; f.hx[i] = f.vx[i] - ty / q * w * .8; f.hy[i] = f.vy[i] + tx / q * w * .8; }
      const M = f.H + 9; f.bo = [x0 - M, y0 - M, x1 + M, y1 + M];
      for (let j = 0; j < S.n; j++) { const X = S.x[j], Y = S.y[j]; if (S.r[j] !== f.k || X < x0 - M || X > x1 + M || Y < y0 - M || Y > y1 + M) continue; for (let i = 0; i < N; i++) { const a = X - f.x[i], b = Y - f.y[i], R = f.r[i] + 8, q = a * a + b * b; if (q > R * R) continue; f.n[i]++; f.ux[i] += S.vx[j]; f.uy[i] += S.vy[j]; const w = .15 * tyk * (1 - Math.sqrt(q) / R); S.vx[j] += (f.hx[i] - S.vx[j]) * w; S.vy[j] += (f.hy[i] - S.vy[j]) * w; } }
      for (let i = 0; i < N; i++) if (f.n[i]) { f.ux[i] /= f.n[i]; f.uy[i] /= f.n[i]; }
    }
  };
  /* en dråbe må ikke være inde i kroppen. Giver flytningen, eller null */
  const ud = (fisk, k, x, y, tyk) => { let X = x, Y = y; for (const f of fisk) { if (f.k !== k || !f.bo || x < f.bo[0] || x > f.bo[2] || y < f.bo[1] || y > f.bo[3]) continue; for (let i = 0; i < N; i++) { const a = X - f.x[i], b = Y - f.y[i], R = f.r[i] + .8, q = a * a + b * b; if (q >= R * R || q < 1e-4) continue; const d = Math.sqrt(q), m = Math.min(1.7, R - d) * tyk; X += a / d * m; Y += b / d * m; } } return X === x && Y === y ? null : [X, Y]; };

  /* farten af det led, der er nærmest */
  const ved = (fisk, k, x, y) => { let b = 1e9, u = 0, v = 0; for (const f of fisk) if (f.k === k) for (let i = 0; i < N; i++) { const q = Math.hypot(x - f.x[i], y - f.y[i]) - f.r[i]; if (q < b) { b = q; u = f.hx[i]; v = f.hy[i]; } } return [u, v]; };

  /* ---- ét trin for en fisk. v = { sdf, flade(k), stoed, boble, taet(antal ved fuld nedsænkning), finger } ---- */
  const trin = (f, alle, v, vaagen) => {
    const fl = v.flade(f.k); let D = 0; f.tid++;
    for (let i = 0; i < N; i++) { const d = vaagen ? klem(f.n[i] / (v.taet * ((f.r[i] + 8) ** 2 - f.r[i] ** 2) * .3), 0, 1) * (v.fuld ? klem((f.y[i] - fl + 7) / 9, 0, 1) : 1) : f.y[i] > fl ? 1 : 0; f['d' + i] = d; D += d / N; }
    const var_ = f.luft; f.d += (D - f.d) * .35; f.luft = f.d < .16 ? var_ + 1 : 0;
    const tx = (f.x[0] - f.x[2]), ty = (f.y[0] - f.y[2]), tq = Math.hypot(tx, ty) || 1, hx = tx / tq, hy = ty / tq, dybt = v.bund(f.k) - fl > 44;

    /* hvad vil den? */
    if (f.plan === 'svoem') {
      if (!f.til || f.tilt-- < 0 || Math.hypot(f.til[0] - f.x[0], f.til[1] - f.y[0]) < 14) { f.til = v.sted(f.k, f.R + 5, fl + 24 + f.R, f.x[0], f.y[0]); f.tilt = 110 + r01() * 150; f.hvile = r01() < .3 ? 30 + r01() * 40 : 0; }
      if (f.foelg) { const o = alle.find(q => q.k === f.k && q !== f); if (o && o.plan === 'svoem' && o.d > .5) { const a = o.x[5] - f.x[0], b = o.y[5] + 9 - f.y[0]; if (Math.hypot(a, b) > 16) f.til = [o.x[5], Math.max(o.y[5] + 9, fl + 24 + f.R)]; } }
      if (dybt && --f.naeste < 0 && f.d > .8 && !alle.some(q => q !== f && q.k === f.k && q.plan !== 'svoem')) { f.naeste = 500 + r01() * 700; f.plan = 'afsaet'; f.til = [klem(f.x[0], v.midt(f.k) - 26, v.midt(f.k) + 26), fl + 58]; f.tilt = 200; f.dirx = f.x[0] > v.midt(f.k) ? -1 : 1; }
    } else if (f.plan === 'afsaet') { if (Math.hypot(f.til[0] - f.x[0], f.til[1] - f.y[0]) < 15 || f.y[0] > fl + 62 || --f.tilt < 0) { f.plan = 'spring'; f.tilt = 90; } }
    else if (f.plan === 'spring') { f.til = [f.x[0] + f.dirx * 22, f.y[0] - 60]; if (f.luft || --f.tilt < 0) { f.plan = f.luft ? 'luft' : 'svoem'; f.til = null; f.top = 0; } }
    else if (f.plan === 'flugt') { if (--f.tilt < 0) { f.plan = f.bange ? 'kig' : 'svoem'; f.tilt = 150; f.til = null; } }
    else if (f.plan === 'kig') { const a = f.x[0] - f.bange[0], b = f.y[0] - f.bange[1], q = Math.hypot(a, b) || 1; f.til = [f.bange[0] + a / q * (16 + f.H), Math.max(fl + 12, f.bange[1] + b / q * (16 + f.H))]; if (--f.tilt < 0) { f.plan = 'svoem'; f.bange = f.til = null; if (r01() < .6) f.gab = 30; } }
    if (f.luft > 3 && f.plan !== 'luft') { f.plan = 'luft'; f.til = null; }
    if (f.plan === 'luft' && f.d > .4) { f.plan = 'svoem'; f.til = null; const fald = f.vy[1]; if (fald > 60) { v.stoed(f.x[0], Math.max(f.y[0], fl) - 2, f.H * 2.6, null, Math.min(230, 70 + fald * .8), f.k); f.klemt = 5; v.dryp?.(f); for (const o of alle) if (o !== f) o.ser = [f.x[0], f.y[0], 70]; } }
    if (v.finger && v.finger.t > 20 && v.finger.k === f.k && f.plan === 'svoem') { const a = f.x[0] - v.finger.x, b = f.y[0] - v.finger.y, q = Math.hypot(a, b) || 1; f.til = [v.finger.x + a / q * (16 + f.H), v.finger.y + b / q * (16 + f.H)]; f.tilt = 60; }

    /* styring: drej hovedet mod målet, svøm i kast og glid */
    let wx = 0, wy = 0, kraft = 0;
    if (f.til && f.d > .25) { let a = f.til[0] - f.x[0], b = f.til[1] - f.y[0], q = Math.hypot(a, b) || 1; if (f.plan === 'svoem') b *= .55; const e = Math.hypot(a, b) || 1; wx = a / e; wy = b / e; const slag = Math.sin(f.tid * .055 + f.L) > -.25 ? 1 : .15; kraft = f.plan === 'svoem' ? (f.hvile-- > 0 ? .1 : (q < 26 ? .3 : .42) * slag + .05) : f.plan === 'kig' ? (q < 14 ? .06 : .4) : f.plan === 'afsaet' ? .6 : 1; }
    /* væg og hinanden */
    if (f.d > .25) { const X = f.x[0] + hx * 9, Y = f.y[0] + hy * 9, d = v.sdf(f.k, X, Y), m = f.R + 7; if (d < m) { const gx = v.sdf(f.k, X + 2, Y) - v.sdf(f.k, X - 2, Y), gy = v.sdf(f.k, X, Y + 2) - v.sdf(f.k, X, Y - 2), q = Math.hypot(gx, gy) || 1, w = (m - d) / m * 2.4; wx += gx / q * w; wy += gy / q * w; } for (const o of alle) if (o !== f && o.k === f.k) { const a = f.x[0] - o.x[1], b = f.y[0] - o.y[1], q = Math.hypot(a, b) || 1; const m = f.R + o.R + 7; if (q < m) { wx += a / q * (m - q) / 12; wy += b / q * (m - q) / 12; } } if (f.plan !== 'spring' && f.plan !== 'afsaet' && f.y[0] < fl + f.R + 16 && dybt) wy += .9; }
    f.kraft += (kraft - f.kraft) * .12; const stroem = Math.hypot(f.ux[1], f.uy[1]); if (vaagen && stroem > 90) f.ryst = 26; else if (f.ryst > 0) f.ryst--;
    const kryds = hx * wy - hy * wx, prik = hx * wx + hy * wy, drej = klem(prik < 0 ? Math.sign(kryds || f.m) : kryds * 1.6, -1, 1) * (f.plan === 'flugt' ? 1500 : f.plan === 'spring' ? 1300 : 560) * f.d * .55;
    const frem = hx * (f.vx[0] + f.vx[1] + f.vx[2]) / 3 + hy * (f.vy[0] + f.vy[1] + f.vy[2]) / 3, vil = { svoem: 44 * f.kraft, kig: 50 * f.kraft, afsaet: 62, spring: 235, flugt: f.fart * 1.1 }[f.plan] || 0, skubk = klem((vil - frem) * 9, 0, f.plan === 'spring' ? 2600 : 1500);
    const brems = f.plan === 'svoem' && frem > vil + 12 ? 2.2 : 0;
    for (let i = 0; i < N; i++) {
      const d = f['d' + i], j = Math.max(1, i), sx = f.x[j - 1] - f.x[j], sy = f.y[j - 1] - f.y[j], q = Math.hypot(sx, sy) || 1; let ax = 0, ay = G * (1 - 1.015 * d);
      const c = d * 5.4 + .15, ux = vaagen ? f.ux[i] : 0, uy = vaagen ? f.uy[i] : 0; ax += klem((ux - f.vx[i]) * c, -760, 760); ay += klem((uy - f.vy[i]) * c, -760, 760);
      ax += sx / q * skubk * d - f.vx[i] * brems * d; ay += sy / q * skubk * d - f.vy[i] * brems * d; if (i === 0) { ax += -hy * drej; ay += hx * drej; } if (i === 2) { ax -= -hy * drej * .5; ay -= hx * drej * .5; }
      f.vx[i] = klem(f.vx[i] + ax * DT, -260, 260); f.vy[i] = klem(f.vy[i] + ay * DT, -260, 260);
    }
    /* led: fast afstand, højst 30 grader pr. led, og uden for væggen */
    const ox = f.x.slice(), oy = f.y.slice(), l = f.L / 5; for (let i = 0; i < N; i++) { f.x[i] += f.vx[i] * DT; f.y[i] += f.vy[i] * DT; }
    for (let t = 0; t < 8; t++) {
      for (let i = 1; i < N; i++) { const a = f.x[i] - f.x[i - 1], b = f.y[i] - f.y[i - 1], q = Math.hypot(a, b) || .01, e = (q - l) / q * .5; f.x[i - 1] += a * e; f.y[i - 1] += b * e; f.x[i] -= a * e; f.y[i] -= b * e; }
      for (let i = 2; i < N; i++) { const a1 = Math.atan2(f.y[i - 1] - f.y[i - 2], f.x[i - 1] - f.x[i - 2]); let a = Math.atan2(f.y[i] - f.y[i - 1], f.x[i] - f.x[i - 1]) - a1; a = Math.atan2(Math.sin(a), Math.cos(a)); const g = .52; if (Math.abs(a) > g) { const b = a1 + Math.sign(a) * g, X = f.x[i - 1] + Math.cos(b) * l, Y = f.y[i - 1] + Math.sin(b) * l; f.x[i] += (X - f.x[i]) * .6; f.y[i] += (Y - f.y[i]) * .6; } }
      for (let i = 0; i < N; i++) { const m = f.r[i] + 2, d = v.sdf(f.k, f.x[i], f.y[i]); if (d < m) { const gx = v.sdf(f.k, f.x[i] + 1.5, f.y[i]) - v.sdf(f.k, f.x[i] - 1.5, f.y[i]), gy = v.sdf(f.k, f.x[i], f.y[i] + 1.5) - v.sdf(f.k, f.x[i], f.y[i] - 1.5), q = Math.hypot(gx, gy); if (q > 1e-3) { f.x[i] += gx / q * (m - d); f.y[i] += gy / q * (m - d); } } }
    }
    for (let i = 1; i < N; i++) { const a = f.x[i] - f.x[i - 1], b = f.y[i] - f.y[i - 1], q = Math.hypot(a, b) || .01, m = klem(q, l * .88, l * 1.1) / q; f.x[i] = f.x[i - 1] + a * m; f.y[i] = f.y[i - 1] + b * m; }
    /* to fisk kan ikke være samme sted: hovedet er rundt og fylder mest */
    const tyk = (q, i) => i < 2 ? q.R * (i ? .7 : 1) : q.r[i];
    for (const o of alle) if (o !== f && o.k === f.k) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = f.x[i] - o.x[j], b = f.y[i] - o.y[j], q = Math.hypot(a, b) || .01, m = tyk(f, i) + tyk(o, j) + 1; if (q < m) { const e = Math.min(1.6, (m - q) * .3) / q; f.x[i] += a * e; f.y[i] += b * e; o.x[j] -= a * e; o.y[j] -= b * e; } }
    for (let i = 0; i < N; i++) for (let u = 0; u < 3; u++) { const d = v.sdf(f.k, f.x[i], f.y[i]); if (d > 2.5) break; const gx = v.sdf(f.k, f.x[i] + 1.5, f.y[i]) - v.sdf(f.k, f.x[i] - 1.5, f.y[i]), gy = v.sdf(f.k, f.x[i], f.y[i] + 1.5) - v.sdf(f.k, f.x[i], f.y[i] - 1.5), q = Math.hypot(gx, gy) || 1; f.x[i] += gx / q * (3 - d); f.y[i] += gy / q * (3 - d); }
    for (let i = 0; i < N; i++) { f.vx[i] = (f.x[i] - ox[i]) / DT; f.vy[i] = (f.y[i] - oy[i]) / DT; if (!f['d' + i] && v.sdf(f.k, f.x[i], f.y[i]) < f.r[i] + 2.6) { f.vx[i] *= .86; f.vy[i] *= .8; } }

    /* udtryk */
    f.fase += hz(f) * 2 * PI * DT; const ret = Math.abs(hx) > .22 ? Math.sign(hx) : f.m > 0 ? 1 : -1; f.m += klem(ret - f.m, -.11, .11); f.fin += DT * (f.kraft < .2 ? 7 : 11);
    /* hovedet holder sig op, læner sig med svømmeretningen og kigger lidt fremad. Hætten slæber efter */
    const op = f.m * klem(hy * ret * .75 - .2, -.95, .75), hf = klem(-f.vx[0] * .006, -.5, .5) || 0; f.op += (op - f.op) * .12; f.sno += (ret * .22 + hf * .5 - f.sno) * .09;
    let sx = f.til ? f.til[0] : f.x[0] + hx * 30, sy = f.til ? f.til[1] : f.y[0]; if (f.ser) { sx = f.ser[0]; sy = f.ser[1]; if (--f.ser[2] < 0) f.ser = null; } if (v.peger) { sx = v.peger[0]; sy = v.peger[1]; } const a = sx - f.x[0], b = sy - f.y[0], q = Math.hypot(a, b) || 1; f.ox += (a / q - f.ox) * .2; f.oy += (b / q - f.oy) * .2;
    if (--f.blink < 0) f.blink = 130 + r01() * 260; if (f.gab > 0) f.gab--; if (f.klemt > 0) f.klemt--;
    if (f.d > .9 && dybt && --f.bob < 0) { f.bob = 260 + r01() * 420; f.gab = 16; v.boble(f.k, f.x[0] + hx * 7, f.y[0] - 2, 2.6 + r01() * 1.6, f); }
  };
  const skraem = (fisk, k, x, y) => { let naer = null, bedst = 1e9; for (const f of fisk) { if (f.k !== k) continue; const a = f.x[1] - x, b = f.y[1] - y, q = Math.hypot(a, b) || 1; if (q < bedst) { bedst = q; naer = f; } if (q > 74 || f.d < .3) { if (f.d < .3) f.vy.forEach((_, i) => f.vy[i] -= 90); continue; } f.plan = 'flugt'; f.tilt = 34; f.bange = [x, y]; f.til = [f.x[0] + a / q * 80, f.y[0] + b / q * 60]; f.gab = 12; for (let i = 0; i < 3; i++) { f.vx[i] += a / q * 70; f.vy[i] += b / q * 50; } } return naer; };

  /* ---- tegningen ---- */
  /* MASCOT-hovedet er målt ud af den officielle tegning (maskotfisk.py). Det vises altid forfra og drejes kun i planet */
  const HOVED = {"kant":[[-1.001,-0.0],[-0.977,-0.223],[-0.895,-0.431],[-0.758,-0.605],[-0.585,-0.734],[-0.401,-0.832],[-0.194,-0.85],[0.0,-0.86],[0.195,-0.854],[0.4,-0.831],[0.583,-0.731],[0.757,-0.604],[0.896,-0.432],[0.977,-0.223],[1.0,0.0],[0.962,0.22],[0.88,0.424],[0.742,0.592],[0.566,0.71],[0.372,0.773],[0.184,0.804],[0.0,0.809],[-0.184,0.806],[-0.373,0.775],[-0.567,0.711],[-0.748,0.597],[-0.889,0.428],[-0.972,0.222]],"haette":[[-0.443,-0.809],[-0.357,-0.925],[-0.257,-1.032],[-0.139,-1.118],[0.001,-1.154],[0.141,-1.115],[0.26,-1.03],[0.361,-0.924],[0.443,-0.805]],"som":[[[-0.998,-0.073],[-0.86,-0.082],[-0.722,-0.066]],[[-0.656,-0.655],[-0.537,-0.548],[-0.462,-0.408]],[[-0.002,-0.853],[0.011,-0.696],[0.011,-0.539]],[[0.647,-0.658],[0.536,-0.552],[0.459,-0.42]],[[0.998,-0.073],[0.858,-0.082],[0.719,-0.063]],[[0.829,0.451],[0.717,0.33],[0.587,0.228]],[[0.324,0.761],[0.304,0.604],[0.252,0.454]],[[-0.331,0.761],[-0.309,0.611],[-0.262,0.466]],[[-0.832,0.46],[-0.725,0.335],[-0.594,0.235]]],"maske":[[-0.002,-0.535],[-0.118,-0.515],[-0.234,-0.495],[-0.344,-0.453],[-0.453,-0.408],[-0.513,-0.312],[-0.61,-0.245],[-0.682,-0.153],[-0.719,-0.042],[-0.711,0.074],[-0.653,0.176],[-0.563,0.252],[-0.496,0.338],[-0.4,0.406],[-0.29,0.45],[-0.177,0.475],[-0.06,0.487],[0.058,0.483],[0.174,0.463],[0.286,0.433],[0.396,0.389],[0.498,0.331],[0.562,0.241],[0.655,0.169],[0.714,0.069],[0.718,-0.049],[0.675,-0.157],[0.593,-0.242],[0.528,-0.331],[0.453,-0.42],[0.344,-0.462],[0.23,-0.495],[0.115,-0.518]],"oejne":[[-0.341,-0.014,0.298,0.239],[0.334,-0.022,0.303,0.237]]};
  const KOG = [0, 1, 2].map(k => Array.from({ length: 48 }, (_, i) => Math.sin(i * 7.13 + k * 2.4) * .3));
  const tegn = (g, f, lw, kog) => {
    const yd = .5, L = f.L, H = f.H, Q = f.R, ko = KOG[kog], kl = f.klemt ? [1.12, .86, .94, 1.05, 1][5 - f.klemt] || 1 : 1;
    const P = s => { const t = klem(s, 0, 1) * 5, i = Math.min(4, t | 0), u = t - i, q = A => { const a = A[Math.max(0, i - 1)], b = A[i], c = A[i + 1], d = A[Math.min(5, i + 2)]; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3); }; return [q(f.x), q(f.y)]; };
    /* punkt på kroppen: s langs ryggen, h tværs. vend = følger rygsiden */
    const K = (s, h, vend) => { const r = Math.min(s, .96), a = P(r - .04), b = P(r + .04), tx = b[0] - a[0], ty = b[1] - a[1], q = Math.hypot(tx, ty) || 1, p = P(s), e = s > 1 ? (s - 1) * L : 0, w = sving(f, s) + h * (vend ? f.m : 1); return [p[0] + tx / q * e - ty / q * w, p[1] + ty / q * e + tx / q * w]; };
    const sti = (p, luk) => { g.beginPath(); const n = p.length; if (luk) { g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const c = p[(i + 1) % n]; g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + c[0]) / 2, (p[i][1] + c[1]) / 2); } g.closePath(); } else { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n - 1; i++) { const sl = i === n - 2; g.quadraticCurveTo(p[i][0], p[i][1], sl ? p[n - 1][0] : (p[i][0] + p[i + 1][0]) / 2, sl ? p[n - 1][1] : (p[i][1] + p[i + 1][1]) / 2); } if (n === 2) g.lineTo(p[1][0], p[1][1]); } };
    g.lineCap = g.lineJoin = 'round';
    /* hovedets ramme: op er næsten altid op, lidt på skrå fremad */
    const c0 = K(.16, 0), ry = f.ryst > 0 && f.ryst < 22 ? Math.sin(f.ryst * 1.9) * .16 : 0, va = f.op + ry, ca = Math.cos(va), sa = Math.sin(va), A = (x, y) => { const X = x * Q * (f.klemt ? kl : 1), Y = y * Q * (f.klemt ? 2 - kl : 1); return [c0[0] + X * ca - Y * sa, c0[1] + X * sa + Y * ca]; };
    const pude = (s, b, w, i) => { const p = []; for (const [u, h] of [[-.5, .62], [-.28, .98], [.28, .98], [.5, .62], [.5, -.62], [.28, -.98], [-.28, -.98], [-.5, -.62]]) p.push(K(s + u * b * 1.12, h * w * 1.12 + ko[i++ % 48] * .5)); return p; };
    const vift = Math.sin(f.fase - 6) * .13, hs = H * (f.hale || 1) * 1.05, h0 = .5, hb = .48;
    const hale = [K(h0, H * .18), K(h0 + hb * .45, hs * .62), K(h0 + hb * .8, hs * (1.2 + vift)), K(h0 + hb * 1.04, hs * (1.14 + vift)), K(h0 + hb * .98, hs * .6), K(h0 + hb * .56, 0), K(h0 + hb * .98, -hs * .6), K(h0 + hb * 1.04, -hs * (1.14 - vift)), K(h0 + hb * .8, -hs * (1.2 - vift)), K(h0 + hb * .45, -hs * .62), K(h0, -H * .18)];
    const lag = [];
    lag.push(hale);
    lag.push(pude(.46, .17, H * .66, 5));
    /* luffen: et led og en rund vante, der padler */
    const pa = Math.sin(f.fin) * (f.kraft < .2 ? .5 : .3) - .25, vs = .3, vh = -Q * .66, l0 = K(vs, vh, 1), l1 = K(vs + .06, vh - Q * .5, 1), re = [l1[0] - l0[0], l1[1] - l0[1]], rq = Math.hypot(...re) || 1, rx = re[0] / rq, ry2 = re[1] / rq, vx = rx * Math.cos(pa * f.m) - ry2 * Math.sin(pa * f.m), vy = rx * Math.sin(pa * f.m) + ry2 * Math.cos(pa * f.m), G = (a, b) => [l0[0] + vx * a - vy * b, l0[1] + vy * a + vx * b], vl = Q * .72, vb = Q * .33;
    const luffe = [G(-1, -vb * .6), G(vl * .5, -vb * 1.1), G(vl, -vb * .95), G(vl * 1.12, 0), G(vl, vb * .95), G(vl * .5, vb * 1.1), G(-1, vb * .6)];
    const kant = HOVED.kant.map(([x, y], i) => { const a = A(x, y); return [a[0] + ko[i] * .5, a[1] + ko[i + 7] * .5]; }), hoeld = f.sno || 0, hj = HOVED.haette.map(([x, y]) => { const c = Math.cos(hoeld), s = Math.sin(hoeld); const e = y < -.72 ? 1.1 : 1; return A((x * c - y * s) * e, (x * s + y * c) * e); });
    const haette = [...hj, A(0, -.3)];
    const alle = [...lag, haette, luffe, kant];
    g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = lw * yd + 2.6; for (const p of alle) { sti(p, 1); g.fill(); g.stroke(); }
    g.strokeStyle = '#000'; g.lineWidth = lw * yd; const st = (p, luk = 1) => { sti(p, luk); if (luk) g.fill(); g.stroke(); };
    for (const p of lag) st(p);
    st(luffe); st(haette); st(kant);
    g.lineWidth = lw * yd; for (const i of f.som || []) if (HOVED.som[i]) st(HOVED.som[i].map(([x, y]) => A(x, y)), 0);
    /* masken og øjnene */
    g.fillStyle = '#000'; sti(HOVED.maske.map(([x, y]) => A(x * f.ms, y * f.ms)), 1); g.fill();
    const stor = f.gab > 0 ? 1.12 : 1, lukket = f.blink < 7;
    for (const [x, y, a, b] of HOVED.oejne) { const [X, Y] = A(x * f.ms, y * f.ms), ra = a * Q * f.oeS * stor, rb = b * Q * f.oeS * stor; g.save(); g.translate(X, Y); g.rotate(va); if (!lukket) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, ra, rb, 0, 0, 7); g.fill(); if (f.sur && !f.gab) { g.fillStyle = '#000'; const u = x < 0 ? 1 : -1; g.beginPath(); g.moveTo(-ra - 1, -rb - 1); g.lineTo(ra + 1, -rb - 1); g.lineTo(ra + 1, -rb * (u > 0 ? .02 : .62)); g.lineTo(-ra - 1, -rb * (u > 0 ? .62 : .02)); g.fill(); }
        const ox = (f.ox * ca + f.oy * sa) * Math.max(0, ra - lw * .5 * yd) * .5, oy = (-f.ox * sa + f.oy * ca) * rb * .3 + (f.sur && !f.gab ? rb * .3 : 0), pl = rb * (f.sur && !f.gab ? .28 : .42); g.strokeStyle = '#000'; g.lineWidth = lw * .46; g.beginPath(); g.moveTo(ox, oy - pl); g.lineTo(ox, oy + pl); g.stroke(); } else { g.strokeStyle = '#fff'; g.lineWidth = lw * .8 * yd; g.beginPath(); g.moveTo(-ra * .7, 0); g.lineTo(ra * .7, 0); g.stroke(); } g.restore(); }
  };
  return { SLAGS, lav, skub, ved, ud, trin, skraem, tegn };
})();
