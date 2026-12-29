/* tegn.js: motiver som pennespor i pt. Alt går gennem TUSCH.streg, så bredden altid er TUSCH.W, uanset størrelse. */
const TEGN = (() => {
  const NS = 'http://www.w3.org/2000/svg', gem = {};
  const maaler = document.createElementNS(NS, 'path');
  /* SVG-sti -> lister af punkter (én pr. strøg), skaleret */
  const punkter = (d, s = 1) => d.split(/(?=M)/).filter(x => x.trim()).map(x => {
    maaler.setAttribute('d', x); const l = maaler.getTotalLength(), n = Math.max(2, Math.ceil(l * s / 1.5)), o = [];
    for (let i = 0; i <= n; i++) { const p = maaler.getPointAtLength(l * i / n); o.push([p.x * s, p.y * s]); }
    return o;
  });
  const blaek = (d, navn, s = 1, haand) => punkter(d, s).map((p, i) => p.length < 4 && Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < 1 ? `<circle cx="${p[0][0]}" cy="${p[0][1]}" r="1.7"/>` : `<path d="${TUSCH.streg(p, navn + i, { haand: haand ?? Math.min(.8, p.length / 60 + .15) })}"/>`).join('');
  const prik = (x, y, r = TUSCH.W * .72) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
  const svg = (w, h, ind, k = '') => `<svg class="t ${k}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${ind}</svg>`;

  /* ikoner 28 x 28. F = lukkede flader, der kan fyldes, når fanen er valgt */
  const IK = {
    lunge: 'M14 2.5L14 10M14 10C12 13 11 11 9.5 9.5C6 8 2.5 15 2.5 21.5C2.5 26 8 25 11 22.5C12.5 21 11.5 16 14 10M14 10C16 13 17 11 18.5 9.5C22 8 25.5 15 25.5 21.5C25.5 26 20 25 17 22.5C15.5 21 16.5 16 14 10',
    sko: 'M3.5 9C4 13 3 16 2.5 19.5L25 20C26.5 16.5 22 15 18.5 13.5C15.5 12.5 13.5 10.5 12.5 7C10 9.5 6.5 10 3.5 9M2.5 19.5L3 24L25 24.5L25 20M14.5 14L17 10.5',
    seng: 'M3 5L3 24M3 19.5L25.5 19.5L25.5 24M25.5 19.5C26 13.5 22 12.5 12.5 13L12 19.5M7.5 10.5C5 10.5 5 15 7.5 15C10 15 10 10.5 7.5 10.5',
    hjerte: 'M14 24.5C6 18.5 2 13.5 3 8.5C4 3 11.5 3 14 8.5C16.5 3 24 3 25 8.5C26 13.5 22 18.5 14 24.5C13.5 24 13 23.6 12.6 23.3',
    skaerm: 'M8.5 2.5L19.5 3C21.5 3 22 4 22 5.5L21.5 22.5C21.5 25 20.5 25.5 19 25.5L8.5 25C6.5 25 6 24 6 22.5L6.5 5C6.5 3 7 2.5 8.5 2.5M13 20.8L15 20.8',
    lomme: 'M3.5 4L24.5 4.5L24 17C21 21.5 17 22.5 14 25.5C11 22.5 6.5 21.5 4 17L3.5 4M3.8 10L24.2 10.4',
    haette: 'M4 25.5C1.5 13 6 2.5 14 2.5C22 2.5 26.5 13 24 25.5M9.5 21.5C7 14 9 8.5 14 8.5C19 8.5 21 14 18.5 21.5C16 24 12 24 9.5 21.5',
    vej: 'M14 25.8C8 18.5 4.8 15 5 10C5.3 0 22.7 0 23 10C23.2 15 20 18.5 14 25.8M14 7.5C10.8 7.5 10.8 12.8 14 12.8C17.2 12.8 17.2 7.5 14 7.5',
    pose: 'M5.5 9.5L22.5 9L24.5 25L3.5 25.5L5.5 9.5M9.5 13L9.8 7C10.5 1.5 17.5 1.5 18 7L18.3 12.5',
    lighter: 'M7 13L20 13L20.5 25.5L7 25.5L7 13M9 13L9 9L14.5 9L14.5 13M20 9.5C16.5 8 18 5 20.5 2.5C21 5 24 7.5 20 9.5',
    koel: 'M7 2.5L21 2.5L21.5 25.5L6.5 25.5L7 2.5M6.8 11L21.2 11M11 5.8L11 7.6M11 15L11 19',
    faner: 'M2.8 10.5L2.8 24.5L25.2 24.5L25.2 10.5L2.8 10.5M4 10.3L6 4.5L12.5 4.5L14.5 10.3M15 5L20 5L22 10.2',
    vand: 'M5.5 3.5L8 25.2L20 25.2L22.5 3.5M9.3 20.5L11.5 20.5',
    tendens: 'M2.8 22.5L10 13.5L15.5 18L25 6M17 5.5L25 6L25 14',
    laege: 'M4.5 3L4.8 10C5 17.5 15.5 17.5 15.8 10L16 3M10.3 15.6L10.5 19.5C11 27 21.5 27 22 19L22 16.8M22 11.2C18.9 11.2 18.9 16.7 22 16.7C25.1 16.7 25.1 11.2 22 11.2',
    lup: 'M12 3C.5 3.5 .8 20 12 20.3C23.5 20.3 23.3 3 12 3M18.3 18L25.3 25.3',
    sok: 'M9 3L18.5 4L17.5 14C19 16 23.5 17.5 24.5 20C25 24 20.5 25 17 24C13 22.5 8 20 7.5 16L9 3M9 7.5L18 8.3',
    plus: 'M14 6L14 22M6 14L22 14', kryds: 'M9.5 9.5L18.5 18.5M18.8 9.3L9.3 18.8', tilbage: 'M17 6.5L10 14L17.5 21.5', mere: 'M6 14L6.1 14M14 14L14.1 14M22 14L22.1 14',
  };
  const ik = (n, st = 28, fyld) => gem['i' + n + st + fyld] ??= svg(st, st, (fyld ? `<path d="${IK[n].split(/(?=M)/)[0]}Z" transform="scale(${st / 28})"/>` : '') + blaek(IK[n], n, st / 28, .3), 'ik');
  const pil = navn => svg(9, 14, blaek('M2 1.8Q4.5 4 7 7Q4.5 9.8 1.8 12.3', 'pil' + navn, 1, .3), 'pil');

  /* sporet fra en godkendt tegning, i bredden b */
  const spor = (n, b, froe = '') => { const S = SPOR[n], s = b / 1000; return (S.f ? `<path fill-rule="evenodd" transform="scale(${s})" d="${S.f}"/>` : '') + DELE.saml(n, S.d, blaek(S.d, n + froe, s, .35)) + S.p.map(p => prik(p[0] * s, p[1] * s)).join(''); };

  /* motiv: tegning af en løgn, tilpasset b x h; korte detaljer udelades, når den er lille */
  const motiv = (n, b, h, min = 0, v = '') => gem['mo' + n + b + h + v] ??= (() => { const S = MOTIV[n], s = Math.min(b / S.w, h / S.h), d = S.d.split(/(?=M)/).filter(q => { if (!min) return true; const v = (q.match(/-?[\d.]+/g) || []).map(Number); let l = 0; for (let i = 2; i < v.length - 1; i += 2) l += Math.hypot(v[i] - v[i - 2], v[i + 1] - v[i - 1]); return l * s > min; }).join(''); return svg(Math.round(S.w * s), Math.round(S.h * s), `<g transform="translate(${-S.x * s} ${-S.y * s})">${v || !min ? DELE.saml(n, d, blaek(d, 'mo' + n + v, s, v ? .9 : .3), S.x, S.y, S.w, S.h, min ? [] : S.p.map(p => [p[0], p[1], prik(p[0] * s, p[1] * s)])) : blaek(d, 'mo' + n + v, s, .3)}</g>`, 'mo').replace('<svg ', `<svg data-liv="${n}" `); })();
  /* skravering = Apples toning: tæt foroven, åben forneden */
  const toning = (b, tr = 0) => gem['to' + b + '/' + tr] ??= (() => { const r = TUSCH.froe('toning'), g = []; for (let x = -20, i = 0; x < b + 90; x += 11, i++) { const l = [70, 34, 52, 22][i % 4] + r() * 16 + tr * [5, 2.5, 4, 1.5][i % 4]; g.push(`M${x.toFixed(1)} ${-6 + r() * 3}L${(x - l * .62).toFixed(1)} ${l.toFixed(1)}`); } return svg(b, 92, blaek(g.join(''), 'toning', 1, .5), 'toning'); })();
  /* søjle med kontur og skrå tusch; hel = helt sort */
  const skrav = (x, y, w, h, n) => { let g = `M${x + 1.3} ${y + h}L${x + 1.3} ${y + 5}Q${x + 1.5} ${y + 1.3} ${x + 5} ${y + 1.3}L${x + w - 5} ${y + 1.4}Q${x + w - 1.4} ${y + 1.5} ${x + w - 1.3} ${y + 5}L${x + w - 1.3} ${y + h}`; for (let q = y + 13; q < y + h + w * .5; q += 11) { const y1 = Math.min(q, y + h), x1 = x + 1.3 + (q - y1) / .7, y2 = q - (w - 2.6) * .7; if (x1 < x + w - 5 && y2 > y + 2) g += `M${x1} ${y1}L${x + w - 1.3} ${y2}`; } return blaek(g, n, 1, .25); };
  /* 13 minigrafer på Apples 80 x 50. s = forstørrelse (stregen vokser ikke med) */
  const tx = (x, y, t, s, st = 12) => `<text x="${x * s}" y="${y * s}" font-size="${st * Math.min(1.7, s)}" text-anchor="middle">${t}</text>`;
  const soejle = (x, y, w, h, n) => `<g class="fyld"><path d="${TUSCH.fyld(x + 1, y + 1.5, w - 2, h - 2.5, n)}"/>` + blaek(`M${x + 1.2} ${y + h - 1.2}L${x + 1.4} ${y + 4}Q${x + 1.6} ${y + 1.2} ${x + 4.6} ${y + 1.2}L${x + w - 4.6} ${y + 1.4}Q${x + w - 1.4} ${y + 1.4} ${x + w - 1.3} ${y + 4.4}L${x + w - 1.2} ${y + h - 1.2}L${x + 1.2} ${y + h - 1.2}`, n + 'k', 1, .2) + '</g>';
  const MG = {
    ingen: s => blaek('M4 46L10 46M15.5 46L21.5 46M27 46L33 46M38.5 46L44.5 46M50 46L56 46M61.5 46L67.5 46M73 46L79 46', 'ingen', s, .3),
    roeget: s => blaek('M2 42L78 42M78 6L48 6M78 6L55 25M78 6L78 41M62 6.5Q63 14 65.5 17Q71 20 78 21M52 6.5Q52 16 57.5 23.5Q67 31 78 32', 'web', s),
    soevn: s => blaek('M3 8L3 48M3 40L77 40L77 48M7 12L30 12Q34 12 34 15.5Q34 19 30 19L7 19Q4.5 19 4.5 15.5Q4.5 12 7 12M7 22L30 22M7 29L30 29M7 22Q4.5 22 4.5 25.5Q4.5 29 7 29M7 32L30 32', 'soevn', s) + `<path fill="#fff" d="M${28 * s} ${8 * s}Q${52 * s} ${3 * s} ${74 * s} ${12 * s}L${76 * s} ${39 * s}L${28 * s} ${39 * s}Z"/>` + blaek('M28 38Q33 24 27 9Q50 3 72 11Q78 24 76 39', 'dyne', s) + tx(44, 27, 'zZ', s, 15),
    puls: s => blaek('M2 36L43 36L47 9L52 47L55.5 36L78 36', 'puls', s, .4) + tx(66, 20, 'marts', s, 13),
    skaerm: s => blaek('M30 6C3 6.5 3 47 30 47C57 47 57 6 30 6M30 14L30 27L40 32M66 5L77 7L75.5 20L63.5 18L66 5', 'ur', s) + tx(70.4, 17, '25', s, 11),
    lomme: s => blaek('M2 17C20 17 24 44 41 44C58 44 62 17 78 17M29 23C20.5 23 20.5 35.5 29 35.5C37.5 35.5 37.5 23 29 23M35.5 29.5L60 29.5L60 36M53 29.5L53 35', 'noegle', s),
    haette: s => blaek('M30 4C2 4.5 2 47 30 47C58 47 58 4 30 4M30 25L30 4M30 25L39 6.5M12.4 22.6L27.0 8.0M12.6 29.5L27.5 14.7M14.6 34.6L27.5 21.7M18.5 39.2L43.6 14.1M22.9 41.9L46.3 18.5M28.5 43.3L47.7 24.1M35.8 42.4L46.8 31.4', 'lag', s) + tx(66, 16, 'bad', s, 13) + blaek('M37 13L54 12.5', 'badpil', s),
    vej: s => blaek('M3 46C22 46 42 38 55 25C62 17 55 7 46 11C34 17 20 18 5 11M11 6L5 11L12 16.5M69 47L69 6L79 11L69 17', 'vej', s),
    poser: s => blaek('M12 14L68 13L73 48L7 48L12 14M29 15L29.5 8Q31 2 40 2Q49 2 50.5 8L51 14M24 26L56 26L58 47M22 47L24 26M34 26Q35 20.5 40 20.5Q45 20.5 46 26M34 37L46 37L47 47M33 47L34 37', 'pose3', s),
    lightere: s => soejle(8 * s, 2 * s, 22 * s, 36 * s, 'ud' + s) + blaek('M3 39L76 39M68.0 25.0L67.9 28.1L66.3 30.5L63.3 32.0L59.5 32.3L55.6 31.3L52.6 29.3L51.1 26.5L51.4 23.3L53.5 20.2L56.7 17.8L60.4 16.5L63.9 16.6L66.7 18.2L68.5 21.2L69.2 25.2L68.6 29.3L66.7 33.0L63.6 35.4L59.6 36.0L55.1 34.7L50.9 31.5L48.1 27.1L47.4 22.3L49.1 17.9L53.2 14.7L58.8 13.4L64.5 14.2L69.2 16.9L71.8 20.8L71.9 25.4L69.7 29.6L65.9 32.8L61.6 34.5M38 20L44 20M36 27L43 27', 'flue', s) + tx(19, 50.5, 'ud', s, 12) + tx(60, 50.5, 'retur', s, 12),
    koel: s => [2, 29, 56].map((x, i) => blaek(`M${x} 3L${x + 21} 3L${x + 21} 47L${x} 47L${x} 3M${x} 17L${x + 21} 17M${x + 6} 34Q${x + 7} 29 ${x + 14} 30Q${x + 17} 33 ${x + 14} 36L${x + 6} 34`, 'k' + i, s)).join(''),
    faner: s => blaek('M2 17L2 47L78 47L78 17L2 17M4 17L7 5L22 5L25 17M27 5L38 5L41 17M43 5L50 5L53 17M55 5L59 5L61 17M65 5L67 17M71 5L72 17M76 6L76 17M35 39Q30 36 30 40Q32 43 35.5 40L35.5 25L48 23L48 37Q43 34 43 38Q45 41 48 37', 'faner', s),
    vand: s => blaek('M22 3L27 47L51 47L56 3M53 14L47 14M52 25L46.5 25M50.5 36L46 36M75 43L62 43M67 38L62 43L67.5 48', 'glas', s) + tx(69, 34, '0', s, 15),
    tendens: s => blaek('M4 3L4 45L52 45M8 38L20 27L28 32L41 16C52 5 66 8 69 21C71 30 71 36 71 46M64.5 40L71 47L77 39.5', 'tend', s),
  };
  const mg = (n, s = 1) => gem['m' + n + s] ??= svg(Math.round(80 * s), Math.round(52 * s), MG[n](s), 'mg');

  /* små lunger med de tre fisk til kortet, 124 x 104 */
  const smaa = () => gem.smaa ??= svg(124, 104, blaek('M57 4L57 26M67 4L67 26M62 10L62.1 10M62 17L62.1 17M57 26Q56 34 50 38M67 26Q68 34 74 38M50 38C44 10 24 20 14 48C4 74 4 96 18 96C32 97 48 92 52 82C54 66 48 52 50 38M74 38C80 10 100 20 110 48C120 74 120 96 106 96C92 97 76 92 72 82C70 66 76 52 74 38M82.2 69.0C82.2 72.7 85.3 75.8 89.0 75.8C92.7 75.8 95.8 72.7 95.8 69.0C95.8 65.3 92.7 62.2 89.0 62.2C85.3 62.2 82.2 65.3 82.2 69.0M89.7 67.8L89.7 70.5M85.6 67.8L85.6 70.5M95.8 66.6C99.9 67.0 102.6 64.2 106.0 61.5C107.4 64.9 105.3 67.0 103.6 69.0C105.3 71.0 107.4 73.1 106.0 76.5C102.6 73.8 99.9 71.0 95.8 71.4M94.1 64.2C93.8 58.8 89.3 58.1 88.3 62.2M45.2 50.0C45.2 53.4 42.4 56.2 39.0 56.2C35.6 56.2 32.8 53.4 32.8 50.0C32.8 46.6 35.6 43.8 39.0 43.8C42.4 43.8 45.2 46.6 45.2 50.0M38.4 48.9L38.4 51.4M42.1 48.9L42.1 51.4M32.8 47.8C29.1 48.1 26.6 45.7 23.5 43.2C22.3 46.3 24.1 48.1 25.7 50.0C24.1 51.9 22.3 53.7 23.5 56.8C26.6 54.3 29.1 51.9 32.8 52.2M34.4 45.7C34.7 40.7 38.7 40.1 39.6 43.8M20.8 77.0C20.8 80.4 23.6 83.2 27.0 83.2C30.4 83.2 33.2 80.4 33.2 77.0C33.2 73.6 30.4 70.8 27.0 70.8C23.6 70.8 20.8 73.6 20.8 77.0M27.6 75.9L27.6 78.4M23.9 75.9L23.9 78.4M33.2 74.8C36.9 75.1 39.4 72.7 42.5 70.2C43.7 73.3 41.9 75.1 40.3 77.0C41.9 78.9 43.7 80.7 42.5 83.8C39.4 81.3 36.9 78.9 33.2 79.2M31.6 72.7C31.3 67.7 27.3 67.1 26.4 70.8', 'smaa')).replace('<svg ', '<svg data-liv="lunger" ');

  /* lægens kontor 350 x 250: skrivebord og papir om det godkendte MASCOT-hoved */
  const kontor = vendt => svg(350, 250,
    blaek('M20 20L92 18L93 66L21 68L20 20M34 32L78 31M34 43L70 42M34 54L60 53', 'diplom') + blaek('M290 30L290 150M274 44L306 44M274 44Q268 52 276 58M306 44Q312 52 304 58', 'stativ') +
    `<g transform="translate(112 22)">${spor('hoved', 132)}</g>` +
    `<path fill="#fff" d="M96 150Q120 132 146 136L176 160L208 136Q236 134 256 152L262 190L90 190Z"/>` + blaek('M92 176Q94 146 122 138Q138 134 148 137L176 166L206 137Q232 134 250 146Q260 156 262 176M148 137L140 156L158 158M206 137L213 156L196 158', 'kittel') +
    `<path fill="#fff" d="M8 176L342 172L338 246L14 246Z"/>` + blaek('M6 176L344 173L343 190L7 193L6 176M20 193L22 246M330 191L328 246M22 246L328 246', 'bord') +
    (vendt ? `<path fill="#fff" d="M134 158L212 152L220 186L128 190Z"/>` + blaek('M134 158L212 152L220 186L128 190L134 158', 'papirB') + `<text x="175" y="179" font-size="17" text-anchor="middle" transform="rotate(-3 175 175)">bagsiden</text>`
      : `<path fill="#fff" d="M130 156L214 156L222 188L124 189Z"/>` + blaek('M130 156L214 156L222 188L124 189L130 156M142 165L200 165M140 173L190 173M138 181L172 181', 'papirA')) +
    blaek('M42 174L44 154L70 153L71 173M71 158Q82 156 81 163Q80 170 71 168M50 146Q46 140 51 134M61 146Q57 140 62 133', 'kop') + blaek('M250 172L248 164L312 162L313 171M252 163L251 155L306 153L307 162M256 154L256 147L300 145L301 153', 'bunke'));

  return { svg, blaek, prik, ik, pil, spor, mg, smaa, kontor, soejle, motiv, toning, skrav, punkter };
})();
