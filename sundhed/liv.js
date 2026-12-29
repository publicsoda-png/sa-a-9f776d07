/* liv.js: ét ur på 12 billeder i sekundet. Alt er faste stillinger, aldrig glat mellemregning, så det ligner tegnefilm og stregen holder sin bredde.
   Bruger CSS' translate/rotate/scale, så elementets egen transform er urørt. Står stille ved reduceret bevægelse og skjult side. */
const LIV = (() => {
  const RO = matchMedia('(prefers-reduced-motion:reduce)'), TAKT = 1000 / 12;
  const ting = new Set(); let ur = 0, sidst = 0, nr = 0;
  const slag = t => {
    ur = 0; if (document.hidden || !ting.size) return;
    if (t - sidst >= TAKT - 4) { sidst = t; nr++; for (const f of [...ting]) if (f(nr) === false) ting.delete(f); }
    ur = requestAnimationFrame(slag);
  };
  const vaek = () => { if (!ur && ting.size && !document.hidden) ur = requestAnimationFrame(slag); };
  const paa = f => { ting.add(f); vaek(); return () => ting.delete(f); };
  document.addEventListener('visibilitychange', vaek);
  const nul = e => { e.style.translate = e.style.rotate = e.style.scale = ''; };
  const stil = (e, [x = 0, y = 0, r = 0, sx = 1, sy = 1]) => { e.style.translate = x || y ? `${x}px ${y}px` : ''; e.style.rotate = r ? r + 'deg' : ''; e.style.scale = sx !== 1 || sy !== 1 ? `${sx} ${sy}` : ''; };
  /* billeder: liste af [x, y, grader, sx, sy]; hold = antal slag pr. billede. Nyt kald på samme element afløser det gamle. */
  const igang = new WeakMap();
  const spil = (e, billeder, o = {}) => {
    if (!e) return; igang.get(e)?.(); if (RO.matches) { nul(e); return o.slut?.(); }
    if (o.om) e.style.transformOrigin = o.om; let i = -(o.vent || 0) * (o.hold || 1);
    const trin = () => { if (!e.isConnected) return false; const k = Math.floor(i++ / (o.hold || 1)); if (k < 0) return; if (k >= billeder.length) { nul(e); igang.delete(e); o.slut?.(); return false; } stil(e, billeder[k]); };
    igang.set(e, paa(trin)); if (!o.vent) trin();
  };
  /* faser: liste af funktioner eller markup, én pr. slag */
  const faser = (g, liste, vent = 0) => { if (!g) return; if (RO.matches) { g.innerHTML = liste.at(-1); return; } let i = -vent; paa(() => { if (!g.isConnected) return false; if (i >= 0) g.innerHTML = liste[i]; return ++i < liste.length ? undefined : false; }); };
  const optaget = e => igang.has(e);

  /* 12 tegninger, 12 temperamenter: [drejepunkt, hold, billeder] */
  const EGEN = {
    soevn: ['50% 100%', 2, [[0, 3, 0, 1.02, .97], [0, 3, .8], [0, 0, -.6], [0, -1, 0]]],
    puls: ['50% 90%', 1, [[0, -5, 0, .98, 1.03], [0, -2], [0, 1, 0, 1.04, .96], [0, 0], [0, -3], [0, 1, 0, 1.02, .98], [0, 0]]],
    skaerm: ['50% 50%', 1, [[-2, 0, -1], [2, 0, 1], [-2, -1, -1], [2, 0, 1], [0, 0], [0, 0], [-2, 0, -1], [2, 0, 1], [-1, 0]]],
    lomme: ['50% 0%', 1, [[0, 5, 0, .98, 1.03], [0, 5, 2], [0, 1, -2], [0, 3, 1], [0, -1, 0]]],
    haette: ['50% 100%', 1, [[0, -5, 0, .98, 1.03], [0, -6], [0, -6], [0, 2, 0, 1.04, .96], [0, -1]]],
    vej: ['50% 100%', 1, [[-3, 0, -2], [6, 0, 2], [7, 0, 3], [-2, 0, -1], [1, 0]]],
    poser: ['50% 0%', 2, [[0, 0, 4], [0, 0, -4], [0, 0, 2.5], [0, 0, -1.5]]],
    lightere: ['50% 100%', 1, [[0, 2, 0, 1.03, .97], [0, -5, 5], [0, -3, 3], [0, 1, 0, 1.02, .98], [0, 0]]],
    koel: ['50% 100%', 1, [[0, 0, -2], [0, 0, 1.6], [0, 0, -1], [0, -1, 1], [0, 1, 0]]],
    faner: ['0% 100%', 1, [[4, 0, 2.5], [5, -1, 3], [-2, 0, -1], [1, 0, .5]]],
    vand: ['50% 100%', 2, [[0, 0, 4], [0, 0, -3], [0, 0, 2], [0, 0, -1]]],
    tendens: ['0% 100%', 1, [[-2, 2, 1], [5, -6, -3], [6, -7, -3], [-1, 1, 1], [1, -1]]],
    lunger: ['50% 20%', 1, [[0, -5, 0, 1.03, 1.03], [0, -6], [0, 3, -1, .98, .97], [0, -3, 1], [0, 1]]],
    sko: ['20% 100%', 1, [[0, 0, -7], [0, 0, -8], [0, 1, 0], [0, 0, 0], [0, 0, -5], [0, 1, 0]]],
    hoved: ['50% 85%', 3, [[0, 0, -7], [0, 0, -7], [0, -1, 5], [0, 0, 5], [0, 0, -1]]],
    medalje: ['50% 0%', 2, [[0, 0, 5], [0, 0, -4], [0, 0, 2.5], [0, 0, -1.5]]],
  };
  const LAND = [[0, -7], [0, 2, 0, 1.03, .96], [0, -2], [0, 1]];
  const egen = (e, vent) => { const m = EGEN[e?.dataset.liv]; if (m && !optaget(e)) spil(e, m[2], { om: m[0], hold: m[1], vent }); };

  return { RO, paa, spil, stil, faser, egen, optaget, LAND, EGEN };
})();
