/* laege.js: lægen som dukke af løse tuschlag. En stilling P sættes 12 gange i sekundet; manus = [slag, ændringer].
   Papir, damp og skuldre gentegnes i hver fase, så stregen altid er 2,5 pt. Hovedet er den godkendte tegning, kun flyttet og drejet. */
const LAEGE = (() => {
  const { blaek, prik } = TEGN, S = SPOR.hoved, s = .132, HX = 112, HY = 22;
  const boks = d => { const v = d.match(/-?[\d.]+/g).map(Number), x = v.filter((_, i) => !(i % 2)), y = v.filter((_, i) => i % 2); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  const del = d => d.split(/(?=M)/).filter(q => q.trim());
  const flade = d => `<path fill="#fff" d="${d}Z"/>`;
  const hvid = (d, n) => flade(d) + blaek(d + 'L' + d.slice(1).split('L')[0], n);

  /* hoved: ansigtets to huller er øjnene, de to korte lodrette streger er pupillerne */
  const oejne = del(S.f).slice(1).map(d => [d, boks(d)]);
  const erPupil = d => { const [a, b, c, e] = boks(d); return oejne.some(([, o]) => a > o[0] && c < o[2] && b > o[1] && e < o[3]); };
  const pupil = del(S.d).filter(erPupil), resten = del(S.d).filter(d => !erPupil(d));
  const HOVED = `<path fill="#fff" d="${'M340 215Q500 60 650 215Q800 280 942 499Q900 640 850 730L720 850Q500 900 300 850L170 730Q90 600 90 499Q110 330 200 260Z'.replace(/-?[\d.]+/g, v => (v * s).toFixed(1))}"/><path fill-rule="evenodd" transform="scale(${s})" d="${S.f}"/>` + resten.map((d, i) => blaek(d, 'hoved' + i, s, .35)).join('');
  const PUPIL = pupil.map((d, i) => blaek(d, 'pupil' + i, s, .2)).join('');
  const KLIP = oejne.map(([d], i) => `<clipPath id="oeje${i}"><path d="${d}" transform="scale(${s})"/></clipPath>`).join('') + '<clipPath id="bagbord"><rect x="-20" y="-60" width="390" height="236"/></clipPath>';
  const laag = h => oejne.map(([, o], i) => { const [x, y, X, Y] = o.map(v => v * s), H = Y - y; return `<rect clip-path="url(#oeje${i})" x="${x - 1}" y="${y - 1}" width="${X - x + 2}" height="${h === 1 ? H * .52 : H + 2}"/>` + (h === 2 ? `<g fill="#fff">${blaek(`M${x + 6} ${y + H * .6}Q${(x + X) / 2} ${y + H * .72} ${X - 6} ${y + H * .6}`, 'lukket' + i, 1, .2)}</g>` : ''); }).join('');
  const LAAG = ['', laag(1), laag(2)];

  /* skuldre i højderne 0, 0,5 og 1 (åndedræt) og 2-3 (suk) */
  const kittel = l => { const u = -l; return `<path fill="#fff" d="M94 190L94 ${168 + u}Q98 ${146 + u} 122 ${138 + u}Q138 134 148 137L176 166L206 137Q232 ${136 + u} 248 ${148 + u}Q260 ${158 + u} 262 190Z"/>` + blaek(`M92 178Q94 ${146 + u} 122 ${138 + u}Q138 ${134 + u * .5} 148 137L176 166L206 137Q232 ${136 + u} 250 ${148 + u}Q260 ${158 + u} 262 178M148 137L140 156L158 158M206 137L213 156L196 158`, 'kittel'); };
  const KITTEL = {}; const kit = l => KITTEL[l] ??= kittel(l);

  /* papirets faser. A = forside med tekst, B = bagside */
  const ark = (d, n, streger = '', tekst = '') => hvid(d, n) + (streger ? blaek(streger, n + 't', 1, .3) : '') + tekst;
  const bag = (y, r) => `<text x="174" y="${y}" font-size="17" text-anchor="middle" transform="rotate(${r} 174 ${y - 5})">bagsiden</text>`;
  const PAPIR = {
    A: ark('M130 156L214 156L221 188L126 189', 'pA', 'M142 165L200 165M140 173L190 173M138 181L172 181'),
    tryk: ark('M129 160L215 160L222 188L125 189', 'pT', 'M141 167.5L200 167.5M139 174.5L190 174.5M137 181.5L172 181.5'),
    loeft: ark('M131 144L213 140L220 169L127 173', 'pL', 'M143 151.5L199 149M142 158.5L189 156.5M140 165.5L172 164'),
    kant: ark('M128 146L220 141L221 148L127 153', 'pK'),
    bfald: ark('M133 149L213 144L220 179L128 184', 'pBf', '', bag(170, -3)),
    bover: ark('M134 162L212 158L223 189L125 191', 'pBo', '', bag(180.5, -2)),
    B: ark('M133 156L212 153L221 188L126 189', 'pB', '', bag(178, -2)),
    afald: ark('M130 147L212 150L221 182L127 181', 'pAf', 'M142 156L200 158M140 164L190 166M138 172L172 173'),
    aover: ark('M130 161L215 160L223 190L124 191', 'pAo', 'M142 168.5L200 168.5M140 175.5L190 175.5M138 182.5L172 182.5'),
  };
  const DAMP = [0, 1, 2, 3].map(i => { const y = -i * 1.5, k = i % 2 ? 1 : -1; return blaek(`M50 ${146 + y}Q${50 + 4 * k} ${140 + y} ${51 + k} ${134 + y}M61 ${146 + y}Q${61 - 4 * k} ${141 + y} ${62 - k} ${138 + y}`, 'damp' + i, 1, .3); });
  /* luffe på bordkanten med ærmegab: v = -1 venstre, 1 højre (tommelen vender ind mod papiret) */
  const haand = (x, v, n) => { const q = (a, b) => `${(x + a * v).toFixed(1)} ${b}`; return hvid(`M${q(13, 163)}Q${q(9, 157)} ${q(1, 158.5)}Q${q(-8, 160)} ${q(-12, 167)}Q${q(-15, 173)} ${q(-13, 179)}Q${q(-10, 183.5)} ${q(-5, 181.5)}Q${q(-1, 184.5)} ${q(3, 181.5)}Q${q(8, 183)} ${q(11, 178)}Q${q(16, 172)} ${q(13, 163)}`, n) + blaek(`M${q(-5, 181)}L${q(-5.5, 175)}M${q(3, 181)}L${q(3, 175)}`, n + 'f', 1, .2); };
  const FAST = {
    diplom: hvid('M20 20L92 18L93 66L21 68', 'diplom') + blaek('M34 32L78 31M34 43L70 42M34 54L60 53', 'diplomt'),
    stativ: blaek('M290 30L290 156M274 44L306 44M274 44Q268 52 276 58M306 44Q312 52 304 58', 'stativ'),
    bord: flade('M8 176L342 172L338 246L14 246') + blaek('M6 176L344 173L343 190L7 193L6 176M20 193L22 246M330 191L328 246M22 246L328 246', 'bord'),
    kop: flade('M42 174L44 154L70 153L71 173') + blaek('M42 174L44 154L70 153L71 173L42 174M71 158Q82 156 81 163Q80 170 71 168', 'kop'),
    bunke: hvid('M250 172.5L248 164L312 162L313 171.5', 'bog1') + hvid('M252 163L251 155L306 153L307 162', 'bog2'), bog: hvid('M256 154L256 147L300 145L301 153', 'bog3'),
  };

  const RO0 = { fy: 0, sx: 1, sy: 1, hy: 0, hr: 1.5, px: 0, py: 0, laag: 0, kit: 0, papir: 'A', hx: 0, hh: 0, vh: 0, ky: 0, kr: 0, st: 0, di: 0, by: 0, bx: 0, dampy: 0, qx: 0, qr: 0 };
  const felt = (n, x, y, w, h) => `<rect data-ting="${n}" fill="none" pointer-events="all" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const tegn = vendt => TEGN.svg(350, 250, `<defs>${KLIP}</defs><g data-l="diplom">${FAST.diplom}</g><g data-l="stativ">${FAST.stativ}</g><g clip-path="url(#bagbord)"><g data-l="figur"><g data-l="hoved"><g transform="translate(${HX} ${HY})">${HOVED}<g data-l="pupil">${PUPIL}</g><g data-l="laag"></g></g></g><g data-l="kittel">${kit(0)}</g></g></g>${FAST.bord}<g data-l="vhaand">${haand(103, -1, 'vh')}</g><g data-l="papir">${PAPIR[vendt ? 'B' : 'A']}</g><g data-l="hhaand">${haand(238, 1, 'hh')}</g><g data-l="bunke">${FAST.bunke}<g data-l="bog">${FAST.bog}</g></g><g data-l="kop">${FAST.kop}<g data-l="damp">${DAMP[0]}</g></g>` + felt('laegen', 118, 20, 118, 132) + felt('kop', 26, 124, 66, 54) + felt('diplom', 14, 10, 86, 66) + felt('bog', 246, 132, 74, 44) + felt('stativ', 264, 30, 54, 100) + felt('papir', 124, 146, 100, 46));

  const om = (x, y, a, dx, dy, sx = 1, sy = 1) => `translate(${dx} ${dy})` + (a ? ` rotate(${a} ${x} ${y})` : '') + (sx !== 1 || sy !== 1 ? ` translate(${x} ${y}) scale(${sx} ${sy}) translate(${-x} ${-y})` : '');
  const tilf = (a, b) => a + Math.random() * (b - a), hel = (a, b) => Math.round(tilf(a, b));

  /* manuskripter: [slag, stilling]. 1 slag = 83 ms */
  const BLINK = [[0, { laag: 1 }], [1, { laag: 2 }], [2, { laag: 1 }], [3, { laag: 0 }]];
  const senere = (m, d) => m.map(([t, p]) => [t + d, p]);
  const kig = (x, y, n) => [[0, { px: x * 1.2, py: y * 1.2 }], [1, { px: x, py: y }], [1 + n, { px: 0, py: 0 }]];
  const IND = [[0, { fy: 160, py: 3, vh: 99, hh: 99 }], [2, { fy: 96, st: 1 }], [3, { fy: 28 }], [4, { fy: -13, sy: 1.04, vh: -9, hh: -9, st: 3 }], [5, { fy: -15, sy: 1.02, vh: -11, hh: -11, st: 2 }], [6, { fy: 4, sx: 1.05, sy: .94, vh: 1, hh: 1, ky: -4, by: -3, st: -3, di: 2 }], [7, { fy: -5, sx: 1, sy: 1.02, vh: 0, hh: 0, ky: -1, by: 0, st: 2, di: -1 }], [8, { fy: 2, sx: 1.02, sy: .98, ky: 1, st: -1, di: 1 }], [9, { fy: -1, sx: 1, sy: 1, ky: 0, st: .5, di: 0 }], [10, { fy: 0, st: 0 }], [13, { py: -1 }], [14, { py: 0 }], ...senere(BLINK, 17)];
  const HEJ = [[0, { fy: 3, sx: 1.03, sy: .97 }], [1, { fy: -3, sx: 1, sy: 1 }], [2, { fy: -1 }], [3, { fy: 0 }], ...senere(BLINK, 5)];
  const VEND = [[0, { py: 3, hx: -8, hh: -2 }], [1, { hy: 2, hr: -2, hx: -13, hh: -1, papir: 'tryk' }], [2, { hy: 0, hr: 1, papir: 'loeft', hh: -17, hx: -10 }], [3, { hy: -3, hr: 5, papir: 'kant', hh: -26, hx: -7, vh: -3 }], [4, { papir: 'bfald', hh: -22, hx: -4, vh: 0 }],
    [5, { hy: 2, hr: 3, papir: 'bover', hh: 1, hx: -2, ky: -3, by: -3, st: 2.5, di: 1.5 }], [6, { hy: 0, hr: 1, papir: 'B', hh: 0, hx: 0, ky: 1, by: 0, st: -1.5, di: -1 }], [7, { hr: 1.5, ky: 0, st: .7, di: 0 }], [8, { st: 0 }], [13, { py: -1 }], [14, { py: 0 }], ...senere(BLINK, 16)];
  const TILBAGE = [[0, { hx: -8, hh: -10, papir: 'bfald' }], [1, { papir: 'kant', hh: -20, hx: -8 }], [2, { papir: 'afald', hh: -12 }], [3, { papir: 'aover', hh: 1, hx: -2, ky: -2, by: -2, st: -2 }], [4, { papir: 'A', hx: 0, hh: 0, ky: 1, by: 0, st: 1 }], [5, { ky: 0, st: 0 }], ...senere(BLINK, 7)];
  const SUK = [[0, { kit: 2, hy: -1 }], [2, { kit: 3, hy: -2 }], [4, { kit: -2, hy: 2 }], [6, { kit: 0, hy: 0 }]];
  const TING = {
    laegen: n => n % 3 === 2 ? BLINK : [[0, { fy: 3, sx: 1.04, sy: .95, hr: 0 }], [1, { fy: -4, sx: .98, sy: 1.03, hr: 4 }], [2, { fy: 1, sx: 1, sy: 1, hr: 3 }], [3, { fy: 0, hr: 4 }], [11, { hr: 1.5, px: n % 2 ? 4 : -4 }], [18, { px: 0 }]],
    kop: () => [[0, { ky: -4, kr: -5, px: -3.5, py: 2 }], [1, { ky: -5, kr: 4 }], [2, { ky: 1, kr: 0 }], [3, { ky: -1 }], [4, { ky: 0 }], [14, { px: 0, py: 0 }]],
    diplom: (n, P) => { const m = P.di > 2 ? 0 : 5; return [[0, { di: m ? 9 : -3 }], [1, { di: m ? 2 : 2 }], [2, { di: m ? 7 : -1 }], [3, { di: m }]]; },
    bog: (n, P) => { const m = P.bx ? 0 : 6; return [[0, { by: -2, bx: m ? 8 : -2, px: 4, py: 2 }], [1, { by: 0, bx: m ? 5 : 1 }], [2, { bx: m }], [12, { px: 0, py: 0 }]]; },
  };

  TING.stativ = () => [[0, { st: 7, px: 4, py: -1 }], [1, { st: -6 }], [2, { st: 4.5 }], [3, { st: -3 }], [4, { st: 1.5 }], [5, { st: 0 }], [13, { px: 0, py: 0 }]];
  /* papiret er skubbet: han kigger, venter, retter det ind og rammer lidt for langt */
  const RETUR = q => { const v = Math.sign(q); return [[0, { px: v * 3.5, py: 3 }], [5, { hy: 1, hr: v * 3, hx: v > 0 ? 6 : -4, hh: -4 }], [6, { qx: q * .45, qr: q * .12, hh: 0 }], [7, { qx: -v * 3, qr: -v, hx: -v * 3 }], [10, { qx: 0, qr: 0, hx: 0, hy: 0, hr: 1.5 }], [13, { px: 0, py: 0 }], ...senere(BLINK, 15)]; };
  const BUND = [[0, { di: 7, st: -4, ky: -3 }], [1, { di: -5, st: 3, ky: 1 }], [2, { di: 4, st: -2, ky: 0 }], [3, { di: -2, st: 1 }], [4, { di: 1, st: 0 }], [5, { di: 0 }]];
  /* efter hver tredje vending ser han efter, om der er andre på arbejde */
  const ANDRE = [[10, { px: -4, hr: -3 }], [17, { px: 4, hr: 4 }], [24, { px: 0, hr: 1.5 }]];

  let laast = null, moedt = false, vendinger = 0;
  /* sætter dukken i gang i elementet .kontor */
  const start = (rod, vendt) => {
    laast?.(); const L = {}; rod.querySelectorAll('[data-l]').forEach(g => L[g.dataset.l] = g);
    const P = { ...RO0, papir: vendt ? 'B' : 'A' }, set = {}, saet = (n, k, v) => { if (set[n + k] !== v) { set[n + k] = v; k === 'ind' ? L[n].innerHTML = v : L[n].setAttribute(k, v); } };
    let manus = null, t0 = 0, efter = null, nr = 0, damp = 0, aande = 0, naeste = 40, rolig = 0, rul = 0, bx = 0, by = 0, blik = 0, sidstBund = -99, traek = null; const tryk = {}, klem = (v, a, b) => Math.max(a, Math.min(b, v));
    const vis = () => {
      saet('figur', 'transform', om(176, 176, rul * .35, 0, P.fy, P.sx, P.sy)); saet('hoved', 'transform', om(176, 140, P.hr, 0, P.hy - aande - rul * .8)); saet('pupil', 'transform', `translate(${klem(P.px + bx, -4.8, 4.8)} ${klem(P.py + by + rul, -3.5, 3.6)})`); saet('papir', 'transform', om(174, 172, P.qr, P.qx, 0));
      saet('laag', 'ind', LAAG[P.laag]); saet('kittel', 'ind', kit(P.kit || aande)); saet('papir', 'ind', PAPIR[P.papir]); saet('hhaand', 'transform', P.hh === 99 ? 'scale(0)' : `translate(${P.hx} ${P.hh})`); saet('vhaand', 'transform', P.vh === 99 ? 'scale(0)' : `translate(0 ${P.vh})`);
      saet('kop', 'transform', om(56, 174, P.kr, 0, P.ky)); saet('damp', 'ind', DAMP[damp]); saet('stativ', 'transform', om(290, 154, P.st, 0, 0)); saet('diplom', 'transform', om(56, 19, P.di, 0, 0)); saet('bunke', 'transform', `translate(0 ${P.by})`); saet('bog', 'transform', `translate(${P.bx} 0)`);
    };
    /* et nyt manus afbryder det gamle: figuren går hjem, men skæve ting forbliver skæve */
    const hjem = () => { const { di, bx, papir } = P; Object.assign(P, RO0, { di: di > 2 ? 5 : 0, bx: bx > 2 ? 6 : 0, papir: { A: 'A', B: 'B' }[papir] || (vendt ? 'B' : 'A') }); };
    const spil = (m, slut) => { efter?.(); hjem(); manus = [...m].sort((a, b) => a[0] - b[0]); t0 = nr; efter = slut || null; };
    const slag = () => {
      if (!rod.isConnected) return false;
      nr++; if (nr % 4 === 0 || P.ky < 0) damp = (damp + 1) % 4;
      const a = nr % 52; aande = a < 22 ? 1 : a === 22 || a === 51 ? .5 : 0;
      if (manus) { while (manus.length && manus[0][0] <= nr - t0 - 1) { const [, p, f] = manus.shift(); Object.assign(P, p); f?.(); } if (!manus.length) { manus = null; efter = null; naeste = nr + hel(20, 45); } }
      else if (nr >= naeste && !traek) { const v = Math.random(); naeste = 1e9; rolig++;
        spil(v < .5 ? (rolig % 5 ? BLINK : [...BLINK, ...senere(BLINK, 5)]) : v < .68 ? kig(-3, 2, hel(8, 14)) : v < .84 ? kig(0, 3, hel(8, 14)) : [[0, { hr: -1 }], [1, { hr: -3 }], [2, { hr: -2.5 }], [20, { hr: 0 }], [21, { hr: 2 }], [22, { hr: 1.5 }]]); }
      if (blik && --blik === 0) bx = by = 0; vis(); rul = Math.abs(rul) < 1 ? 0 : rul * .45;
    };
    vis(); if (LIV.RO.matches) { laast = null; return { rul() {}, vend: (v, skift) => { vendt = v; P.papir = v ? 'B' : 'A'; vis(); skift(); } }; }
    spil(moedt ? HEJ : IND); moedt = true; slag(); laast = LIV.paa(slag);
    rod.onclick = e => { const n = e.target.dataset?.ting; if (!TING[n] || efter) return; tryk[n] = (tryk[n] ?? -1) + 1; spil(TING[n](tryk[n], P)); slag(); };
    /* øjnene følger fingeren eller musen; papiret kan skubbes til siden. Lodret rul har altid forrang (touch-action: pan-y) */
    const ptk = e => { const r = rod.querySelector('svg').getBoundingClientRect(); return [(e.clientX - r.left) * 350 / r.width, (e.clientY - r.top) * 250 / r.height]; };
    const blikPaa = (x, y) => { bx = klem((x - 176) / 28, -4, 4); by = klem((y - 80) / 34, -2.5, 3); blik = 16; };
    rod.onpointerdown = e => { blikPaa(...ptk(e)); if (e.target.dataset?.ting === 'papir' && !efter) traek = { x: ptk(e)[0], id: e.pointerId, i: false }; };
    rod.onpointermove = e => { const [x, y] = ptk(e); blikPaa(x, y);
      if (!traek || traek.id !== e.pointerId || efter) return; const d = x - traek.x; if (!traek.i && Math.abs(d) < 4) return; if (!traek.i) { traek.i = true; manus = null; hjem(); try { rod.setPointerCapture(e.pointerId); } catch {} } P.qx = 26 * d / (26 + Math.abs(d)) * 1.25; P.qr = P.qx * .32; vis(); };
    rod.onpointerup = rod.onpointercancel = () => { const t = traek; traek = null; if (!t?.i || efter) return; const { qx, qr } = P; spil(RETUR(qx)); P.qx = qx; P.qr = qr; bx = by = blik = 0; };
    return { rul: (d, bund) => { rul = klem(rul + d / 9, -3, 3); if (bund && d > 2 && nr - sidstBund > 30 && !efter && !traek) { sidstBund = nr; const skaev = P.di > 2; if (!skaev) spil(BUND); } }, vend: (v, skift) => {
      let gjort = false; const en = () => { if (!gjort) { gjort = true; skift(); } }; efter?.(); vendt = v; vendinger++;
      const suk = v && vendinger % 5 === 0, m = v ? VEND : TILBAGE, d = suk ? 7 : 0, andre = v && !suk && vendinger % 3 === 0 ? ANDRE : [], k = (v ? 3 : 1) + d;
      P.papir = v ? 'A' : 'B'; traek = null; spil([...(suk ? SUK : []), ...senere(m, d), ...andre, [k, {}, en]], en); slag();
    } };
  };
  return { tegn, start };
})();
