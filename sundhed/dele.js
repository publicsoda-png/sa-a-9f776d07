/* dele.js: løse ting inde i tegningerne (fluen, foden, lynlåsen). En ting er de strøg, der ligger helt inden for et felt,
   så tegningen er nøjagtig den samme, når den står stille. Felter er [x, y, X, Y] i brøkdele af tegningen. */
const DELE = (() => {
  const FELT = {
    lunger: { laas: [.47, .078, .525, .176] },
    vand: { flue: [.62, .66, 1.02, 1.02] }, soevn: { fod: [.27, .56, .43, .86] }, haette: { boble1: [.16, .1, .27, .24], boble2: [.5, .19, .59, .31] },
    lomme: { noegle: [-.01, -.01, .43, .33], fyr: [.42, .02, .74, .33] }, koel: { citron: [.2, .55, .37, .74], glas: [.62, .62, .8, .86] }, tendens: { pil1: [.1, .02, .97, .26], pil2: [-.01, .22, .82, .45], pil3: [.2, .43, 1.01, .63] },
    lightere: { greb: [.18, .5, .4, .69] }, skaerm: { stik: [.4, .02, .62, .2] }, vej: { skilt: [-.01, -.01, .27, .32] }, poser: { top: [-.01, -.01, 1.01, .44] }, faner: { ark: [-.01, -.01, .9, .42] },
  };
  const boks = d => { const v = d.match(/-?[\d.]+/g).map(Number); let a = 1e9, b = 1e9, c = -1e9, e = -1e9; for (let i = 0; i < v.length - 1; i += 2) { a = Math.min(a, v[i]); c = Math.max(c, v[i]); b = Math.min(b, v[i + 1]); e = Math.max(e, v[i + 1]); } return [a, b, c, e]; };
  const hvor = {};
  /* d = stien, blaek = de færdige strøg i samme rækkefølge */
  const saml = (navn, d, blaek, x = 0, y = 0, w = 1000, h = 1000, prikker = []) => {
    const F = FELT[navn], alle = prikker.map(p => p[2]).join(''); if (!F) return blaek + alle; const s = blaek.split(/(?=<)/), g = {};
    const H = hvor[navn] ??= d.split(/(?=M)/).filter(q => q.trim()).map(q => { const [a, b, c, e] = boks(q); return Object.keys(F).find(k => { const f = F[k]; return (a - x) / w >= f[0] && (b - y) / h >= f[1] && (c - x) / w <= f[2] && (e - y) / h <= f[3]; }); });
    if (H.length !== s.length) return blaek + alle; const fri = prikker.filter(([a, b, m]) => { const k = Object.keys(F).find(k => { const f = F[k]; return (a - x) / w > f[0] && (b - y) / h > f[1] && (a - x) / w < f[2] && (b - y) / h < f[3]; }); if (k) g[k] = (g[k] || '') + m; return !k; }).map(p => p[2]).join('');
    return s.filter((q, i) => H[i] ? (g[H[i]] = (g[H[i]] || '') + q, false) : true).join('') + fri + Object.keys(g).map(k => `<g data-del="${k}">${g[k]}</g>`).join('');
  };

  const P = Math.PI, B = '50% 100%', M = '50% 50%';
  const FLYV = Array.from({ length: 26 }, (_, i) => { const t = (i + 1) / 27; return [18 * Math.sin(P * t) + 12 * Math.sin(3 * P * t), -78 * Math.sin(P * t) + 9 * Math.sin(7 * P * t), 16 * Math.sin(5 * P * t)]; });
  const VIP = n => [[0, 0, n], [0, 0, -n * .75], [0, 0, n * .45], [0, 0, -n * .25]];
  /* [del, drejepunkt, hold, vent, billeder] */
  const LEG = {
    vand: [['flue', M, 1, 0, FLYV]], soevn: [['fod', '60% 100%', 2, 1, VIP(-9)]],
    haette: [['boble1', M, 2, 0, [[0, -5], [2, -11], [0, -16], [-2, -14], [0, -8], [1, -3]]], ['boble2', M, 2, 2, [[1, -5], [-1, -10], [1, -8], [0, -3]]]],
    lomme: [['noegle', B, 1, 0, [[0, -7, -4], [0, -10, 5], [0, -10, -4], [0, -9, 2], [0, 2], [0, -1]]], ['fyr', B, 1, 3, [[0, -5], [0, -6, 2], [0, 1]]]],
    koel: [['citron', M, 1, 1, [[-3, 0, -16], [2, 0, 12], [5, 0, 24], [5, 0, 24], [1, 0, 6], [-1, 0, -4]]], ['glas', B, 1, 3, [[0, -3], [0, 1], [0, -1]]]],
    tendens: [['pil1', M, 1, 0, VIP(-8)], ['pil2', M, 1, 1, VIP(7)], ['pil3', M, 1, 2, VIP(-6)]],
    lightere: [['greb', '50% 0%', 1, 1, [[-2, 4], [-3, 6], [0, -2], [0, 1]]]], skaerm: [['stik', '0% 100%', 1, 1, VIP(12)]], vej: [['skilt', B, 2, 1, VIP(6)]],
    poser: [['top', B, 1, 1, [[0, -5, -1], [0, 2, 1], [0, -2], [0, 1]]]], faner: [['ark', '0% 100%', 1, 1, [[0, -5, -1], [0, -9, -2], [0, -9, -1], [0, 1], [0, -2], [0, 0]]]],
    lunger: [['laas', M, 1, 1, [[0, 4], [0, 9], [0, 9], [0, 3], [0, -1]]]],
  };
  const faa = (rod, l) => { const [n, om, hold, vent, b0] = l, b = n === 'flue' ? b0 : b0.map(([x = 0, y = 0, r = 0]) => [x * 1.2, y * 1.2, r * 1.4]); rod.querySelectorAll(`[data-del="${n}"]`).forEach(g => LIV.spil(g, b, { om, hold, vent: vent / hold })); };
  const leg = (rod, navn) => LEG[navn]?.forEach(l => faa(rod, l));
  const en = (rod, navn) => { const l = LEG[navn]; if (!l) return false; faa(rod, l[Math.floor(Math.random() * l.length)]); return true; };
  return { saml, leg, en };
})();
