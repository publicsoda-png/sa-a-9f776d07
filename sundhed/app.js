/* SUNDHED (F30, docs/review/F30-sundhed/LAES-MIG.md). `eks` er slået fra: skridttal må aldrig være opdigtede, så grafen vises først med ægte skridt. */
{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const T = TEGN, st = { fane: 'oversigt', stak: [], eks: false, luk: false, seg: 'U', vendt: false, fund: 0 };
const UGE = ['man.', 'tirs.', 'ons.', 'tors.', 'fre.', 'lør.', 'søn.'], EKS = [4210, 6890, 3120, 8450, 7300, 10240, 2680];
/* tallene er løgn med vilje; kun skridt er ægte, og dem har en browser ikke */
const L = {
  soevn: ['Søvnbehov', '184', 'år', 'Du ligger lidt bagud.', 'seng', 'soevn'], puls: ['Hvilepuls', '0,7', 'slag om året', 'Sidst i marts.', 'hjerte', 'puls'],
  skaerm: ['Skærmtid', '25', 'timer i dag', 'Vi spørger ikke hvordan.', 'skaerm', 'skaerm'], lomme: ['Lommeindhold', '82', 'kg', 'Heraf én nøgle.', 'lomme', 'lomme'],
  haette: ['Hætte oppe', '93', '% af døgnet', 'Resten var bad.', 'haette', 'haette'], vej: ['Tid på vej', '14', 'år', 'Du skrev: er der om 5.', 'vej', 'vej'],
  poser: ['Forbrug af poser', '8.401', 'poser', 'De ligger i en pose.', 'pose', 'poser'], lightere: ['Lightere lånt ud', '3.400', 'stk.', 'Retur: 0.', 'lighter', 'lightere'],
  koel: ['Tid foran køleskabet', '3,8', 'år', 'Stadig det samme derinde.', 'koel', 'koel'], faner: ['Åbne faner', '92.440', 'faner', 'Én spiller musik.', 'faner', 'faner'],
  vand: ['Vand', '0,0', 'liter', 'Sodavand tæller ikke. Kaffe heller ikke.', 'vand', 'vand'], tendens: ['Tendens', 'Ja', '', 'Du går længere og længere væk fra det, du skulle.', 'tendens', 'tendens'],
};
const OM = {"soevn": "Regnet fra din fødsel. Middagslure tæller minus.", "puls": "Det var en tirsdag. Vi så det ikke selv.", "skaerm": "Døgnet har 24. Den sidste time kan vi heller ikke forklare.", "lomme": "Resten er mønter, du ikke tør tælle.", "haette": "Talt fra gaden. Også indendørs.", "vej": "Du var ikke gået hjemmefra.", "poser": "Posen med poser ligger i en større pose.", "lightere": "Vi har spurgt alle. Ingen har set dem.", "koel": "Lyset virker. Det var det, du ville tjekke.", "faner": "Du skal bruge dem alle sammen. Snart.", "vand": "Glasset står der stadig. Fluen er flyttet ind.", "tendens": "Vi spurgte om vej. Nu er vi også væk."};
const FUND = ['en cykellygte. Ikke din.', 'en enkelt sok. Den anden har det godt.', 'fjernbetjeningen.', '2 kr.', 'en nøgle til en cykel, du ikke har.', 'en kuglepen. Du ledte efter en lighter.', 'en kvittering fra 2019. Alt er væk.'];
const kort = (ind, o = {}) => `<${o.til ? 'button' : 'div'} class="kort ${o.k || ''}" data-r="${o.r || 26}" ${o.til ? `data-til="${o.til}"` : ''}>${ind}</${o.til ? 'button' : 'div'}>`;
const stempel = t => `<span class="stp" data-r="6">${t}</span>`;
const pille = (t, a) => `<button class="pille" data-r="15" data-a="${a}">${t}</button>`;
const sek = (t, h = '') => `<div class="sek"><h2>${t}</h2>${h}</div>`;
const raek = (i, n, o = {}) => `<${o.til ? `button data-til="${o.til}"` : 'div'} class="raek">${i ? T.ik(i) : ''}<span class="n">${n}</span>${o.v ? `<span class="v">${o.v}</span>` : ''}${o.til ? T.pil(n) : ''}</${o.til ? 'button' : 'div'}>`;
const maaling = (i, n, tal, enh, graf, s, til, note = '') => kort(`<span class="top">${T.ik(i, 24)}<b>${n}</b>${s ? stempel(s) : ''}${T.pil(n)}</span><span class="bund"><span class="tal"><b>${tal}</b> <i>${enh}</i>${note ? `<em>${note}</em>` : ''}</span>${graf}</span>`, { til, k: 'maal' });
const minisoejler = () => T.svg(82, 52, EKS.map((v, i) => i === 6 ? T.soejle(1 + i * 11.4, 50 - v / 205, 9.4, v / 205, 'ms' + i) : T.blaek(`M${2.3 + i * 11.4} 50L${2.3 + i * 11.4} ${52 - v / 205}Q${2.6 + i * 11.4} ${50.5 - v / 205} ${5.7 + i * 11.4} ${50.5 - v / 205}Q${8.8 + i * 11.4} ${50.5 - v / 205} ${9.1 + i * 11.4} ${52 - v / 205}L${9.1 + i * 11.4} 50L${2.3 + i * 11.4} 50`, 'mk' + i, 1, .15)).join(''));
const loegn = k => { const [n, t, e, u, i] = L[k]; return maaling(i, n, t, e, T.motiv(k, 120 * lille(), 88, 7), 'opdigtet', 'l-' + k, u); };
const top = (n, h = '') => `<header class="nav"><button class="rund" data-r="22" data-a="tilbage" aria-label="Tilbage">${T.ik('tilbage')}</button><b>${n}</b>${h}</header>`;

const stral = () => T.svg(64, 64, [200, 236, 272, 308, 344, 164].map((g, i) => { const a = g * Math.PI / 180, q = 25.6, z = 30.5; return T.blaek(`M${32 + Math.cos(a) * q} ${32 + Math.sin(a) * q}L${32 + Math.cos(a) * z} ${32 + Math.sin(a) * z}`, 'st' + i); }).join('') + `<g transform="translate(10 10)">${T.spor('lille', 44)}</g>`, 'pf').replace('<svg ', '<svg data-liv="hoved" ');

const S = {
  oversigt: () => T.toning(bredde()) + `<h1>Sundhed</h1><div class="profil">${stral()}</div>` +
    (st.luk ? '' : kort(`<div class="sh"><span>Status for sandhed</span><button class="luk" data-r="12" data-a="luk" aria-label="Luk">${T.ik('kryds', 22)}</button></div><b>Én ting er målt.</b><p>Resten har vi fundet på.</p>${pille('Se den ægte ting', 'skridt')}`, { k: 'status' })) +
    sek('Fastgjort', `<button class="link" data-a="rediger">Rediger</button>`) +
    (st.eks ? maaling('sko', 'Skridt', '6.890', 'skridt', minisoejler(), 'eksempel', 'skridt') : maaling('sko', 'Skridt', 'Ingen data', '', T.mg('ingen', lille()), '', 'skridt', 'En browser kan ikke se dine ben.')) +
    maaling('lunge', 'Røget', '2.000.000', 'j0ints', T.smaa(), 'opdigtet', 'roeget', 'Også mens du sov.').replace('maal', 'maal stor') +
    ['soevn', 'puls', 'lomme'].map(loegn).join('') +
    kort(raek('hjerte', 'Vis alle målinger', { til: 'maalinger' })) +
    sek('Dagens indsigt') + kort(`${T.svg(66, 66, T.spor('sko', 66))}<div><b>Ugens rapport er klar</b><p>Den er på én linje.</p>${pille('Fint', 'fint')}</div>`, { k: 'ind' }),
  skridt: () => top('Skridt', `<button class="rund h" data-r="22" data-a="plus" aria-label="Tilføj">${T.ik('plus')}</button>`) + seg() +
    `<div class="stort">${st.eks ? `<b>${graf().sum}</b> <i>skridt</i>${stempel('eksempel')}` : '<b>Ingen data</b>'}</div><div class="dato">${st.eks ? 'Eksempel, ikke dine ben' : 'En browser kan ikke se dine ben'}</div>${graf().svg}` +
    sek('Om skridt') + kort(`<p>Det eneste her, der er målt. Telefonen tæller selv. Vi kan ikke rette tallet, og det kan du heller ikke.</p>`, { k: 'tekst' }) +
    sek('Næste baggrund', stempel('snart')) + kort(`${vej()}<b>Fortov</b><p>Kommer ved 50.000 skridt i alt. Bagefter Omvej, Sålen og To millioner.</p>`, { k: 'tekst' }) +
    sek('Valg') + kort(raek('', 'Point for skridt', { v: 'Snart' }) + raek('', 'Datakilde', { v: 'Dine ben' }), { k: 'liste u' }),
  roeget: () => top('Røget') + `<button class="lunger" data-a="host" aria-label="Tryk på lungerne">${lunger()}</button><p class="fund" role="status">Tryk på dem.</p>` +
    kort(`<div class="rt"><b>2.000.000</b><i>j0ints</i>${stempel('opdigtet')}</div><div class="rt"><b>400.000</b><i>bong hits</i></div><div class="rt"><b>1</b><i>pibe. Den var ikke din.</i></div>`, { k: 'liste u' }) + `<p class="fod">Det er én hvert 16. sekund i et helt år. Også mens du sov.</p>` +
    sek('Siden i går') + kort(`<span class="bund"><span class="tal"><b>+0</b><em>Vi tæller ikke. Vi har aldrig talt.</em></span>${T.mg('roeget', lille())}</span>`, { k: 'maal lav' }) +
    sek('Ikke røget', stempel('opdigtet')) + kort(['Crack', 'Heroin', 'Meth'].map(n => raek('', n, { v: '<strong>0</strong>' })).join(''), { k: 'liste u' }) + `<p class="fod">I år. Det skal også siges.</p>` +
    kort(`${T.svg(96, 96, T.spor('medalje', 96)).replace('<svg ', '<svg data-liv="medalje" ')}<h3>Diplom</h3><p>For ikke at have røget crack, heroin eller meth i år.</p><p>Tre ud af tre. Din mor har fået besked.</p>${T.svg(120, 26, T.blaek('M4 18C12 2 18 4 14 16C12 24 22 20 28 10C32 4 34 16 40 14C48 10 50 6 54 14C58 20 66 8 74 12C84 18 96 12 116 9', 'uskrift')).replace('<svg ', '<svg data-skriv ')}`, { k: 'dipl' }) + `<p class="fod">Vi har ikke tjekket. Vi er bare stolte.</p>` +
    `<p class="slut">Kilde: en fra parallelklassen.<br>Giver 0 XP. For altid.</p>`,
  maalinger: () => `<h1>Målinger</h1><p class="under">Målt med øjemål.</p><div class="skilt">${T.motiv('tendens', 90, 92, 5)}</div>` + liste(''),
  laege: () => `<h1>Læge</h1><div class="kontor">${LAEGE.tegn(st.vendt)}</div>` + kort(`<b>${st.vendt ? 'Anden vurdering' : 'Lægen har set på det'}</b><p>${st.vendt ? 'Den er tom. Det er et godt tegn.' : 'Har kigget på tallene. Har lagt dem tilbage.'}</p>`, { k: 'tekst' }) +
    `<button class="bred" data-r="24" data-a="vend">${st.vendt ? 'Vend papiret igen' : 'Få en anden vurdering'}</button>` + sek('Journal') + kort(raek('', 'Seneste besøg', { v: 'Aldrig' }) + raek('', 'Recept', { v: 'Gå en tur' }) + raek('', 'Næste tid', { v: 'Nej' }), { k: 'liste u' }) + `<p class="fod midt">Intet sendes. Der er ingen læge.</p>`,
};
for (const k in L) S['l-' + k] = () => { const [n, t, e, u] = L[k]; return top(n) + seg() + `<div class="stort"><b>${t}</b> <i>${e}</i>${stempel('opdigtet')}</div><div class="dato">${u}</div><button class="graf stor" data-liv="${k}" data-a="rok" aria-label="Tryk på tegningen">${['', 1, 2].map(v => T.motiv(k, Math.min(320, bredde() - 60), 250, 0, v)).join('')}</button>` + sek('Om ' + n.toLowerCase()) + kort(`<p>${{ D: 'Tallet er det samme i dag.', U: OM[k], M: 'Også det samme på en måned.', '6 MD.': 'Et halvt år senere: det samme.', 'Å': 'Vi kigger på det igen næste år. Det er det samme.' }[st.seg]}</p>`, { k: 'tekst' }); };
const lille = () => bredde() < 350 ? .875 : 1;
const bredde = () => $('.tlf').clientWidth;
const seg = () => `<div class="seg" data-r="14.5">${['D', 'U', 'M', '6 MD.', 'Å'].map(x => `<button data-seg="${x}" aria-pressed="${st.seg === x}">${x}</button>`).join('')}</div>`;
const liste = q => { const m = k => L[k][0].toLowerCase().includes(q.toLowerCase()), r = ks => ks.filter(m).map(k => raek(L[k][4], L[k][0], { til: 'l-' + k })).join(''), K = Object.keys(L), a = r(K.slice(0, 5)), b = r(K.slice(5));
  return (a ? sek('Favoritter') + kort(a, { k: 'liste' }) : '') + (b ? sek('Resten') + kort(b, { k: 'liste' }) : '') + (a || b ? '' : '<p class="fund">Det har vi ikke målt. Heller ikke det.</p>'); };
const SOEJ = [];
const graf = () => {
  const B = bredde(), x1 = B - 49, n = { D: 12, U: 7, M: 10, '6 MD.': 6, 'Å': 12 }[st.seg], mult = { D: .09, U: 1, M: 1, '6 MD.': 1, 'Å': 1 }[st.seg], w = (x1 - 16) / n, H = 265, max = st.seg === 'D' ? 1200 : 12000;
  const v = Array.from({ length: n }, (_, i) => Math.round(EKS[(i * 3 + (st.seg === 'U' ? 0 : 2)) % 7] * mult)), vv = st.seg === 'U' ? EKS : v;
  const navne = { U: UGE, D: ['00', '', '', '06', '', '', '12', '', '', '18', '', ''], M: ['1.', '', '', '10.', '', '', '20.', '', '', '30.'], '6 MD.': ['juli', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'], 'Å': 'JFMAMJJASOND'.split('') }[st.seg];
  let g = ''; SOEJ.length = 0;
  for (let k = 0; k < 4; k++) g += k === 3 ? T.blaek(`M16 ${H}L${x1} ${H}`, 'bund') : T.blaek(Array.from({ length: Math.floor((x1 - 16) / 17) }, (_, i) => `M${18 + i * 17} ${6 + k * H / 3}L${18.6 + i * 17} ${6 + k * H / 3}`).join(''), 'gx' + k, 1, .3);
  if (st.eks) vv.forEach((q, i) => { const bw = Math.min(30, w * .66), h = q / max * (H - 6); SOEJ[i] = f => (i === n - 1 ? T.soejle : T.skrav)(16 + w * i + (w - bw) / 2, H - h * f, bw, h * f, 'gs' + st.seg + i); g += `<g class="sj">${SOEJ[i](1)}</g>`; }); else g += `<g transform="translate(${(x1 + 16) / 2 - 55} ${H - 88})"><g data-liv="sko">${T.spor('sko', 110)}</g></g>`;
  [3, 2, 1, 0].forEach((q, k) => g += `<text x="${x1 + 6}" y="${(k === 3 ? H : 6 + k * H / 3) + 4}" font-size="15">${q ? (max / 3 * q).toLocaleString('da-DK') : 0}</text>`);
  navne.forEach((q, i) => g += `<text x="${16 + w * i + w / 2}" y="${H + 19}" font-size="15" text-anchor="middle">${q}</text>`);
  const sum = st.seg === 'U' ? EKS.reduce((a, b) => a + b) : vv.reduce((a, b) => a + b);
  return { svg: `<div class="graf">${T.svg(B, H + 26, g)}</div>`, sum: (['M', '6 MD.', 'Å'].includes(st.seg) ? Math.round(sum / n) : sum).toLocaleString('da-DK') };
};
const vej = () => { const b = Math.min(300, bredde() - 76); let g = T.blaek(`M4 58Q${b * .3} 62 ${b * .45} 40T${b - 24} 30M${b - 18} 56L${b - 18} 4L${b - 2} 10L${b - 18} 17`, 'vejen'); [.1, .2, .3].forEach((q, i) => g += T.blaek(`M${b * q} ${44 - i * 2}q6 -5 9 0q-1 5 -5 4q-4 0 -4 -4`, 'fod' + i, 1, .2)); return T.svg(b, 66, g); };
const lunger = () => { const b = Math.min(320, bredde() - 40); return [0, 1, 2].map(i => T.svg(b, Math.round(b * .96), T.spor('lunger', b, i || ''), 'l' + i)).join(''); };

/* tre røgringe ud af luftrøret, til højre under titellinjen */
const roeg = e => { if (LIV.RO.matches) return; const b = e.offsetWidth, s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'roeg'); s.setAttribute('width', b); s.setAttribute('height', 10); e.append(s); let i = 0; LIV.paa(() => { if (!s.isConnected) return false; if (i > 15) { s.remove(); return false; } s.innerHTML = [0, 1, 2].map(k => { const t = i - k * 3; if (t < 0 || t > 9) return ''; const d = 9 + t * 1.6; return `<g transform="translate(${b / 2 + 10 + t * 11 - d / 2} ${5 + t * .9 + (t % 2) - d / 2})"><path d="${TUSCH.ring(d, 'roeg' + k + t % 3)}"/></g>`; }).join(''); i++; }); };

/* håndtegnede rammer efter elementets rigtige mål */
const rammer = rod => $$('[data-r]', rod).forEach(e => {
  const w = e.offsetWidth, h = e.offsetHeight; if (!w || e.dataset.m === w + 'x' + h) return; e.dataset.m = w + 'x' + h; $(':scope>.rm', e)?.remove();
  const r = +e.dataset.r, id = (e.textContent || 'x').slice(0, 24) + w, d = Math.abs(w - h) < 2 && r * 2 >= w - 2 ? TUSCH.ring(w, id) : TUSCH.ramme(w, h, r, id); e.dataset.id = id;
  e.insertAdjacentHTML('afterbegin', `<svg class="rm" width="${w}" height="${h}" aria-hidden="true"><path d="${d}"/></svg>`);
  if (e.matches('.liste,.status')) { const y = $$('.raek,.rt', e).slice(1).map(q => q.offsetTop).concat(e.matches('.status') ? [$('.sh', e).offsetHeight] : []), x = e.matches('.u,.status') ? 16 : 61; $(':scope>.rm', e).insertAdjacentHTML('beforeend', y.map((q, i) => `<path d="${TUSCH.streg([[x, q], [w - 16, q]], id + i, { haand: .7 })}"/>`).join('')); }
});
/* LIV: alt herunder starter efter vis(), så gamle elementer aldrig holdes i live */
const mellem = (a, b) => Math.round(a + Math.random() * (b - a));
let dukke = null, forrige = '', forrigeFane = 'oversigt';
const UNDER = 'M4 18C12 2 18 4 14 16C12 24 22 20 28 10C32 4 34 16 40 14C48 10 50 6 54 14C58 20 66 8 74 12C84 18 96 12 116 9';
const land = e => { if (e.hasAttribute('data-skriv')) { const p = T.punkter(UNDER)[0]; LIV.faser(e, [...Array.from({ length: 11 }, (_, i) => `<path d="${TUSCH.streg(p.slice(0, Math.max(4, Math.round(p.length * (i + 1) / 12))), 'uskrift0', { haand: .8 })}"/>`), e.innerHTML]); } else if (e.dataset.liv === 'medalje') LIV.egen(e); else LIV.spil(e, LIV.LAND, { om: '50% 100%' }); };
const liven = (ny, navn) => {
  const skift = navn !== forrige, stor = $('.graf.stor', ny); forrige = navn;
  dukke = navn === 'laege' ? LAEGE.start($('.kontor', ny), st.vendt) : null; if (LIV.RO.matches) return;
  const alle = $$('[data-liv],[data-skriv]', ny).filter(e => !e.parentNode.closest('.graf.stor')), set = new Set();
  const oeje = new IntersectionObserver(l => l.forEach(q => { const e = q.target; q.isIntersecting ? set.add(e) : set.delete(e); if (q.isIntersecting && skift && !e.dataset.set) { e.dataset.set = 1; land(e); } }), { root: ny, threshold: .7, rootMargin: '0px 0px -84px' }); alle.forEach(e => oeje.observe(e));
  if (navn === 'skridt' && st.eks) $$('.sj', ny).forEach((g, i) => LIV.faser(g, [.06, .4, .8, 1.07, .97, 1].map(f => SOEJ[i](f)), Math.floor(i * (SOEJ.length > 8 ? .5 : 1))) || (g.innerHTML = SOEJ[i](.06)));
  if (skift && (stor || navn === 'skridt')) LIV.spil($('.stp', ny), [[0, 0, -7, 1.06, 1.06], [0, 0, -7, 1.06, 1.06], [0, 1, 2, .97, .97], [0, 0, -1]], { vent: 3 });
  if (stor && !skift) LIV.spil($('.stort b', ny), [[0, -3], [0, 1]]);
  /* én ting ad gangen gør noget af sig selv */
  let n = mellem(28, 40); if (alle.length) LIV.paa(() => { if (!ny.isConnected) { oeje.disconnect(); return false; } if (--n > 0) return; n = mellem(stor ? 44 : 34, stor ? 80 : 62); const v = [...set].filter(e => e.dataset.liv && !LIV.optaget(e)); if (v.length) LIV.egen(v[mellem(0, v.length - 1)]); });
};
/* tryk: papiret giver efter, rammen tegnes om, og det hele hopper på plads. Selve handlingen venter aldrig */
const blaekom = (b, x) => { const p = $(':scope>.rm path', b), w = b.offsetWidth, h = b.offsetHeight; if (!p || !b.dataset.id) return; const r = +b.dataset.r, id = b.dataset.id + x; p.setAttribute('d', Math.abs(w - h) < 2 && r * 2 >= w - 2 ? TUSCH.ring(w, id) : TUSCH.ramme(w, h, r, id)); };
{
  let b = null, ur = 0, nede = false; const tryk = () => { nede = true; LIV.stil(b, [1, 2]); blaekom(b, 'b'); };
  addEventListener('pointerdown', e => { if (LIV.RO.matches) return; b = e.target.closest('.tlf button'); if (!b || b.matches('.graf.stor,.lunger')) return b = null; nede = false; ur = setTimeout(tryk, 60); });
  const slip = ok => { if (!b) return; clearTimeout(ur); const e = b, var_ = nede; b = null; if (!ok && !var_) return; if (!var_) blaekom(e, 'b'); LIV.spil(e, var_ ? [[0, -2], [0, 1]] : [[1, 2], [0, -2], [0, 1]], { slut: () => blaekom(e, '') }); const i = $('.raek>.ik,.top>.ik', e) || (e.matches('.raek,.rund') && $('.ik', e)); if (i && ok) LIV.spil(i, [[0, -3, -8], [0, -1, 6], [0, 1]]); };
  addEventListener('pointerup', () => slip(true)); addEventListener('pointercancel', () => slip(false));
}
const tab = $('.tab');
const vis = (retning = 0) => {
  const navn = st.stak.at(-1) || st.fane, gl = $('.side:not(.ud)'), ny = document.createElement('div'); ny.className = 'side s-' + navn; ny.innerHTML = S[navn]();
  $('.skaerm').append(ny); rammer(ny); ny.scrollTop = retning ? 0 : gl?.classList.contains('s-' + navn) ? gl.scrollTop : 0;
  const ro = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (gl) { if (retning && !ro) { gl.classList.add('ud'); const o = { duration: 320, easing: 'cubic-bezier(.2,0,0,1)' }, fj = r => [{ transform: `translateX(${r}%)`, easing: 'cubic-bezier(.2,0,0,1)' }, { transform: `translateX(${r > 0 ? -5 : 5}px)`, offset: .72 }, { transform: `translateX(${r > 0 ? 1 : -1}px)`, offset: .88 }, { transform: 'none' }]; if (retning < 0) ny.style.zIndex = 0, gl.style.zIndex = 2; gl.animate([{ transform: 'none' }, { transform: `translateX(${retning > 0 ? -30 : 100}%)` }], o);  const an = ny.animate(fj(retning > 0 ? 100 : -30), { duration: 420 }); setTimeout(() => { gl.remove(); an.cancel(); }, 430); } else gl.remove(); }
  ny.onscroll = () => ny.classList.toggle('rul', ny.scrollTop > 50);
  const soeg = st.fane === 'maalinger'; tab.innerHTML = `<div class="fp" data-r="31">${[['oversigt', 'hjerte', 'Sundhed'], ['laege', 'laege', 'Læge']].map(([k, i, n]) => `<button data-fane="${k}" aria-pressed="${st.fane === k}">${T.ik(i, 28, k === 'oversigt' && st.fane === k)}<span>${n}</span></button>`).join('')}</div>` + `<button class="soeg" data-r="31" data-fane="maalinger" aria-label="Målinger" aria-pressed="${soeg}">${T.ik('lup')}</button>`;
  rammer(tab); if (st.fane !== forrigeFane) { forrigeFane = st.fane; LIV.spil($('[aria-pressed=true] .ik', tab), [[0, 2], [0, -5, -6], [0, -3, 6], [0, 1], [0, 0]]); }
  liven(ny, navn);
};
const dialog = (t, u) => { const d = $('.dialog'); d.innerHTML = T.toning(bredde()) + `<div class="boks" data-r="30" role="alertdialog" tabindex="-1">${T.svg(150, 88, `<g transform="translate(0 -30)">${T.spor('sko', 150)}</g>`)}<b>${t}</b><p>${u}</p><button class="bred" data-r="22" data-a="ok">OK</button></div>`; d.hidden = false; rammer(d); LIV.spil($('.boks', d), [[0, 18], [0, -6], [0, 3], [0, -1]]); LIV.spil($('.boks>svg:not(.rm)', d), LIV.EGEN.sko[2], { om: '20% 100%', vent: 6 }); $('.boks', d).focus({ preventScroll: true }); };
const LTEKST = [['Lægen har set på det', 'Har kigget på tallene. Har lagt dem tilbage.', 'Få en anden vurdering'], ['Anden vurdering', 'Den er tom. Det er et godt tegn.', 'Vend papiret igen']];
const A = {
  tilbage: () => { st.stak.pop(); vis(-1); }, luk: () => { st.luk = true; vis(); }, skridt: () => { st.stak.push('skridt'); vis(1); }, ok: () => { $('.dialog').hidden = true; },
  plus: () => dialog('Tilføj skridt?', 'Du kan ikke taste skridt. Du skal gå dem.'), rediger: () => dialog('Rediger', 'Du kan flytte rundt på det. Det bliver ikke sandere.'), fint: e => { e.lastChild.textContent = 'Godt'; },
  rok: e => { e.classList.remove('rok'); void e.offsetWidth; e.classList.add('rok'); LIV.egen(e); },
  vend: e => { st.vendt = !st.vendt; const v = st.vendt, k = $('.side:not(.ud) .tekst'), [b, p, n] = LTEKST[+v]; dukke.vend(v, () => { $('b', k).textContent = b; $('p', k).textContent = p; e.lastChild.textContent = n; LIV.spil(k, [[0, 2], [0, -1]]); }); },
  host: e => { LIV.egen(e); if (st.fund % 3 === 2) roeg(e); $('.side:not(.ud) .fund').textContent = 'Fundet i højre lunge: ' + FUND[st.fund++ % FUND.length]; },
};
$('.tlf').addEventListener('click', e => {
  const b = e.target.closest('[data-a],[data-til],[data-fane],[data-seg]'); if (!b) return;
  if (b.dataset.a) return A[b.dataset.a](b);
  if (b.dataset.seg) { st.seg = b.dataset.seg; return vis(); }
  if (b.dataset.til) { if (b.dataset.til === 'maalinger') { st.fane = 'maalinger'; st.stak = []; return vis(1); } st.stak.push(b.dataset.til); st.seg = 'U'; return vis(1); }
  const samme = st.fane === b.dataset.fane; st.fane = b.dataset.fane; const v = st.stak.length; st.stak = []; vis(samme && v ? -1 : 0); if (samme && !v) $('.side').scrollTo({ top: 0, behavior: 'smooth' });
});
const sig = (type) => { const b = { v: 1, ns: 'sa-sundhed', type }; if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(b)); else if (parent !== window) parent.postMessage(b, location.origin); };
const klar = () => { try { vis(); rammer(document); sig('sundhed:ready'); } catch { sig('sundhed:error'); } };
(document.fonts ? Promise.race([Promise.all(['300', '400', '900'].map(v => document.fonts.load(v + ' 20px "Londrina Solid"'))), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve()).then(klar, klar);
let b0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== b0) { b0 = innerWidth; vis(); rammer(document); } });
}
