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
/* [lunge][nr]: hvad man finder ved at trykke. 1 = venstre, 2 = højre */
const FUND = { 1: ['Fundet i venstre lunge: to fisk. De deler huslejen.', 'De er flyttet ind uden kontrakt.', 'Den ene følger efter den anden. Ingen ved hvorfor.', 'Ingen ved, hvad de spiser. Spørg ikke.'], 2: ['Fundet i højre lunge: en fisk. Den bor der.', 'Han hedder Bjarne. Han var der før dig.', 'Bjarne er ikke sur. Han ser bare sådan ud.', 'Bjarne har bedt om ro. Igen.'] };
const kort = (ind, o = {}) => `<${o.til ? 'button' : 'div'} class="kort ${o.k || ''}" data-r="${o.r || 26}" ${o.til ? `data-til="${o.til}"` : ''}>${ind}</${o.til ? 'button' : 'div'}>`;
/* hver bruger får sine egne, præcise tal. De trækkes én gang, gemmes kun på telefonen og sendes ingen steder. Skridt er ikke med her */
const TAL = (() => { const nok = (n, a, b) => Number.isInteger(n) && n >= a && n <= b, J_ = [1200000, 2900000], B_ = [300000, 599999];
  const traek = ([a, b]) => { for (;;) { const n = a + Math.floor(crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296 * (b - a + 1)); if (!/0$|00|(\d)\1\1/.test(n)) return n; } };
  let t = null; try { t = JSON.parse(localStorage.getItem('sa-roeget')); } catch {} if (!nok(t?.j, ...J_) || !nok(t?.b, ...B_)) { t = { j: traek(J_), b: traek(B_) }; try { localStorage.setItem('sa-roeget', JSON.stringify(t)); } catch {} }
  const p = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'); return { j: p(t.j), b: p(t.b), sek: Math.round(31536000 / t.j) }; })();
const stempel = t => `<span class="stp" data-r="6">${t}</span>`;
const pille = (t, a) => `<button class="pille" data-r="15" data-a="${a}">${t}</button>`;
const sek = (t, h = '') => `<div class="sek"><h2>${t}</h2>${h}</div>`;
const raek = (i, n, o = {}) => `<${o.til ? `button data-til="${o.til}"` : 'div'} class="raek">${i ? T.ik(i) : ''}<span class="n">${n}</span>${o.v ? `<span class="v">${o.v}</span>` : ''}${o.til ? T.pil(n) : ''}</${o.til ? 'button' : 'div'}>`;
const maaling = (i, n, tal, enh, graf, s, til, note = '') => kort(`<span class="top">${T.ik(i, 24)}<b>${n}</b>${s ? stempel(s) : ''}${T.pil(n)}</span><span class="bund"><span class="tal"><b>${tal}</b> <i>${enh}</i>${note ? `<em>${note}</em>` : ''}</span>${graf}</span>`, { til, k: 'maal' });
const minisoejler = () => T.svg(82, 52, EKS.map((v, i) => i === 6 ? T.soejle(1 + i * 11.4, 50 - v / 205, 9.4, v / 205, 'ms' + i) : T.blaek(`M${2.3 + i * 11.4} 50L${2.3 + i * 11.4} ${52 - v / 205}Q${2.6 + i * 11.4} ${50.5 - v / 205} ${5.7 + i * 11.4} ${50.5 - v / 205}Q${8.8 + i * 11.4} ${50.5 - v / 205} ${9.1 + i * 11.4} ${52 - v / 205}L${9.1 + i * 11.4} 50L${2.3 + i * 11.4} 50`, 'mk' + i, 1, .15)).join(''));
const loegn = k => { const [n, t, e, u, i] = L[k]; return maaling(i, n, t, e, T.motiv(k, 120 * lille(), 88, 7), '', 'l-' + k, u); };
const top = (n, h = '') => `<header class="nav"><button class="rund" data-r="22" data-a="tilbage" aria-label="Tilbage">${T.ik('tilbage')}</button><b>${n}</b>${h}</header>`;

const stral = () => T.svg(64, 64, [200, 236, 272, 308, 344, 164].map((g, i) => { const a = g * Math.PI / 180, q = 25.6, z = 30.5; return T.blaek(`M${32 + Math.cos(a) * q} ${32 + Math.sin(a) * q}L${32 + Math.cos(a) * z} ${32 + Math.sin(a) * z}`, 'st' + i); }).join('') + `<g transform="translate(10 10)">${T.spor('lille', 44)}</g>`, 'pf').replace('<svg ', '<svg data-liv="hoved" ');

const mini = n => `<div class="mini" aria-hidden="true"><div><b>${n}</b></div></div>`;
/* IKKE er streget under to gange */
const IKKE = ['M1 3Q18 1 36 2.5', 'M3 8.5Q22 7.5 41 10'], ikke = () => `<em class="ikke">Ikke<svg data-streg width="42" height="12" aria-hidden="true">${T.blaek(IKKE.join(''), 'ikke', 1, .4)}</svg></em>`;
const S = {
  oversigt: () => T.toning(bredde()) + mini('Sundhed') + `<h1>Sundhed</h1><div class="profil">${stral()}</div>` +
    (st.luk ? '' : kort(`<div class="sh"><span>Status for sandhed</span><button class="luk" data-r="12" data-a="luk" aria-label="Luk">${T.ik('kryds', 22)}</button></div><b>Én ting er målt.</b><p>Resten har vi fundet på.</p>${pille('Se den ægte ting', 'skridt')}`, { k: 'status' })) +
    sek('Fastgjort', `<button class="link" data-a="rediger">Rediger</button>`) +
    (st.eks ? maaling('sko', 'Skridt', '6.890', 'skridt', minisoejler(), 'eksempel', 'skridt') : maaling('sko', 'Skridt', 'Ingen data', '', T.mg('ingen', lille()), '', 'skridt', 'En browser kan ikke se dine ben.')) +
    maaling('lunge', 'Røget', TAL.j, 'j0ints', T.smaa(), '', 'roeget', 'Også mens du sov.').replace('maal', 'maal stor') +
    ['soevn', 'puls', 'lomme'].map(loegn).join('') +
    kort(raek('hjerte', 'Vis alle målinger', { til: 'maalinger' })) +
    sek('Dagens indsigt') + kort(`${T.svg(66, 66, T.spor('sko', 66))}<div><b>Ugens rapport er klar</b><p>Den er på én linje.</p>${pille('Fint', 'fint')}</div>`, { k: 'ind' }),
  skridt: () => top('Skridt', `<button class="rund h" data-r="22" data-a="plus" aria-label="Tilføj">${T.ik('plus')}</button>`) + seg() +
    `<div class="stort">${st.eks ? `<b>${graf().sum}</b> <i>skridt</i>${stempel('eksempel')}` : '<b>Ingen data</b>'}</div><div class="dato">${st.eks ? 'Eksempel, ikke dine ben' : 'En browser kan ikke se dine ben'}</div>${graf().svg}` +
    sek('Om skridt') + kort(`<p>Det eneste her, der er målt. Telefonen tæller selv. Vi kan ikke rette tallet, og det kan du heller ikke.</p>`, { k: 'tekst' }) +
    sek('Næste baggrund', stempel('snart')) + kort(`${vej()}<b>Fortov</b><p>Kommer ved 50.000 skridt i alt. Bagefter Omvej, Sålen og To millioner.</p>`, { k: 'tekst' }) +
    sek('Valg') + kort(raek('', 'Point for skridt', { v: 'Snart' }) + raek('', 'Datakilde', { v: 'Dine ben' }), { k: 'liste u' }),
  roeget: () => top('Røget') + `<button class="lunger" data-liv="lunger" data-a="host" aria-label="Tryk på lungerne">${lunger()}</button><p class="fund" role="status">Tryk på dem.</p><div class="midt">${pille('Rens dem', 'rens')}</div>` +
    kort(`<div class="rt"><b>${TAL.j}</b><i>j0ints</i></div><div class="rt"><b>${TAL.b}</b><i>bong hits</i></div><div class="rt"><b>1</b><i>pibe. Den var ikke din.</i></div>`, { k: 'liste u' }) + `<p class="fod">Det er én hvert ${TAL.sek}. sekund i et helt år. Også mens du sov.</p>` +
    sek('Siden i går') + kort(`<span class="bund"><span class="tal"><b>+0</b><em>Vi tæller ikke. Vi har aldrig talt.</em></span>${T.mg('roeget', lille())}</span>`, { k: 'maal lav' }) +
    sek(ikke() + ' røget') + kort(['Crack', 'Heroin', 'Meth'].map(n => raek('', n, { v: '<strong data-nul>0</strong>' })).join(''), { k: 'liste u' }) + `<p class="fod">I år. Det skal også siges.</p>` +
    kort(`${T.svg(96, 96, T.spor('medalje', 96)).replace('<svg ', '<svg data-liv="medalje" ')}<h3>Diplom</h3><p>For ikke at have røget crack, heroin eller meth i år.</p><p>Tre ud af tre. Din mor har fået besked.</p>${T.svg(120, 26, T.blaek('M4 18C12 2 18 4 14 16C12 24 22 20 28 10C32 4 34 16 40 14C48 10 50 6 54 14C58 20 66 8 74 12C84 18 96 12 116 9', 'uskrift')).replace('<svg ', '<svg data-skriv ')}`, { k: 'dipl' }) + `<p class="fod midt">Vi har ikke tjekket. Vi er bare stolte.</p>` +
    `<p class="slut">Kilde: en fra parallelklassen.<br>Giver 0 XP. For altid.</p>`,
  maalinger: () => mini('Målinger') + `<h1>Målinger</h1><p class="under">Målt med øjemål.</p><div class="skilt">${T.motiv('tendens', 90, 92, 5)}</div>` + liste(''),
  laege: () => mini('Læge') + `<h1>Læge</h1><div class="kontor">${LAEGE.tegn(st.vendt)}</div>` + kort(`<b>${st.vendt ? 'Anden vurdering' : 'Lægen har set på det'}</b><p>${st.vendt ? 'Den er tom. Det er et godt tegn.' : 'Har kigget på tallene. Har lagt dem tilbage.'}</p>`, { k: 'tekst' }) +
    `<button class="bred" data-r="24" data-a="vend">${st.vendt ? 'Vend papiret igen' : 'Få en anden vurdering'}</button>` + sek('Journal') + kort(raek('', 'Seneste besøg', { v: 'Aldrig' }) + raek('', 'Recept', { v: 'Gå en tur' }) + raek('', 'Næste tid', { v: 'Nej' }), { k: 'liste u' }) + `<p class="fod midt">Intet sendes. Der er ingen læge.</p>`,
};
for (const k in L) S['l-' + k] = () => { const [n, t, e, u] = L[k]; return top(n) + seg() + `<div class="stort"><b>${t}</b> <i>${e}</i></div><div class="dato">${u}</div><button class="graf stor" data-liv="${k}" data-a="rok" aria-label="Tryk på tegningen">${['', 1, 2].map(v => T.motiv(k, Math.min(320, bredde() - 60), 250, 0, v)).join('')}</button>` + sek('Om ' + n.toLowerCase()) + kort(`<p>${{ D: 'Tallet er det samme i dag.', U: OM[k], M: 'Også det samme på en måned.', '6 MD.': 'Et halvt år senere: det samme.', 'Å': 'Vi kigger på det igen næste år. Det er det samme.' }[st.seg]}</p>`, { k: 'tekst' }); };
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
const land = e => { if (e.hasAttribute('data-streg')) { const [a, b] = IKKE.map(d => T.punkter(d)[0]), s = (p, f, n) => `<path d="${TUSCH.streg(p.slice(0, Math.max(4, Math.round(p.length * f))), n, { haand: .4 })}"/>`; LIV.faser(e, ['', '', s(a, .3, 'ikke0'), s(a, .7, 'ikke0'), ...Array(8).fill(s(a, 1, 'ikke0')), s(a, 1, 'ikke0') + s(b, .4, 'ikke1'), s(a, 1, 'ikke0') + s(b, .8, 'ikke1'), e.fuld]); LIV.spil(e.parentNode, [[0, 1, -2], [0, 0, 1], [0, 0]], { vent: 2 }); LIV.spil(e.parentNode.parentNode, [[0, 2], [0, -1]], { vent: 13 }); } else if (e.hasAttribute('data-nul')) { LIV.spil(e, [[0, -8], [0, -8], [0, 3, 0, 1.05, .95], [0, -2], [0, 1]], { vent: 2 + 4 * $$('[data-nul]', e.closest('.kort')).indexOf(e) }); } else if (e.hasAttribute('data-skriv')) { const p = T.punkter(UNDER)[0]; LIV.faser(e, [...Array.from({ length: 11 }, (_, i) => `<path d="${TUSCH.streg(p.slice(0, Math.max(4, Math.round(p.length * (i + 1) / 12))), 'uskrift0', { haand: .8 })}"/>`), e.fuld ??= e.innerHTML]); } else if (e.dataset.liv === 'medalje') LIV.egen(e); else LIV.spil(e, LIV.LAND, { om: '50% 100%' }); };
setTimeout(VAESKE.varm, 900);
const liven = (ny, navn) => {
  const skift = navn !== forrige, stor = $('.graf.stor', ny); forrige = navn;
  dukke = navn === 'laege' ? LAEGE.start($('.kontor', ny), st.vendt) : null;
  if (navn === 'roeget') VAESKE.paa($('.lunger', ny), s => { const f = $('.side:not(.ud) .fund'); if (f) f.textContent = s === 'ren' ? 'Helt rene. Fiskene blev.' : 'Det holdt i tre sekunder.'; });
  if (LIV.RO.matches) return;
  leve(ny, navn, skift); const alle = $$('[data-liv],[data-skriv],[data-streg],[data-nul]', ny).filter(e => !e.parentNode.closest('.graf.stor')), set = new Set();
  const oeje = new IntersectionObserver(l => l.forEach(q => { const e = q.target; q.isIntersecting ? set.add(e) : set.delete(e); if (q.isIntersecting && skift && !e.dataset.set) { e.dataset.set = 1; land(e); } }), { root: ny, threshold: .7, rootMargin: '0px 0px -84px' }); alle.forEach(e => oeje.observe(e));
  if (navn === 'skridt' && st.eks) $$('.sj', ny).forEach((g, i) => LIV.faser(g, [.06, .4, .8, 1.07, .97, 1].map(f => SOEJ[i](f)), Math.floor(i * (SOEJ.length > 8 ? .5 : 1))) || (g.innerHTML = SOEJ[i](.06)));
  if (skift && (stor || navn === 'skridt')) LIV.spil($('.stp', ny), [[0, 0, -7, 1.06, 1.06], [0, 0, -7, 1.06, 1.06], [0, 1, 2, .97, .97], [0, 0, -1]], { vent: 3 });
  if (stor && !skift) { LIV.spil($('.stort b', ny), [[-4, 0], [2, 0], [-1, 0]]); LIV.spil($('.stort i', ny), [[4, 0], [5, 0], [-1, 0]], { vent: 1 }); LIV.spil($('.tekst', ny), [[0, 3], [0, -1]], { vent: 1 }); }
  /* én ting ad gangen gør noget af sig selv */
  let n = mellem(28, 40); if (alle.length) LIV.paa(() => { if (!ny.isConnected) { oeje.disconnect(); return false; } if (--n > 0) return; n = mellem(stor ? 44 : 34, stor ? 80 : 62); const v = [...set].filter(e => e.dataset.liv && !LIV.optaget(e)); if (!v.length) return; const e = v[mellem(0, v.length - 1)], q = Math.random(); if (stor && q < .2) return retTal($('.stort b', ny)); if ((stor || e.matches('button')) && q < .75 && DELE.en(e, e.dataset.liv)) return; LIV.egen(e); });
};
/* appen prøver et bedre tal, streger det ud og går tilbage til løgnen. Aldrig på skridt */
const retTal = b => { if (!b || LIV.RO.matches || b.dataset.i || !b.closest('.s-roeget .rt,.side[class*=" s-l-"] .stort')) return; const t = b.textContent, n = t === 'Ja' ? 'Nej' : /^\d{1,3}(\.\d{3})+$/.test(t) ? String(+t.replace(/\./g, '') + 1).replace(/\B(?=(\d{3})+$)/g, '.') : t.replace(/\d(?=\D*$)/, d => (+d + 1) % 10); if (n === t) return; b.dataset.i = 1; const w = b.offsetWidth, h = b.offsetHeight, p = T.punkter(`M2 ${h * .66}Q${w * .5} ${h * .46} ${w + 12} ${h * .4}`)[0], q = f => TUSCH.streg(p.slice(0, Math.max(4, Math.round(p.length * f))), 'rettet', { haand: .6 }), s = f => `<svg class="ud" width="${w + 14}" height="${h}" aria-hidden="true"><path fill="#fff" stroke="#fff" stroke-width="5" d="${q(f)}"/><path d="${q(f)}"/></svg>`;
  let i = 0; LIV.paa(() => { if (!b.isConnected) return false; if (i === 0) b.textContent = n; if (i === 5) b.insertAdjacentHTML('beforeend', s(.5)); if (i === 6) { $('.ud', b).remove(); b.insertAdjacentHTML('beforeend', s(1)); } if (i === 11) { b.textContent = t; delete b.dataset.i; LIV.spil(b, [[0, -3], [0, 1]]); stempl($('.stp', b.parentNode)); return false; } i++; }); };
const stempl = e => LIV.spil(e, [[0, -3, -7, 1.06, 1.06], [0, 1, 2, .97, .97], [0, 0, -1]]);
let valgt = 'U', aktiv = 'oversigt', foerste = true;
const SEGS = ['D', 'U', 'M', '6 MD.', 'Å'];
/* den sorte markering springer halvvejs, går for langt og sætter sig */
const glid = (e, dx) => e && dx && LIV.spil(e, [[dx * .55, 0, 0, 1.05, .96], [dx * .12, 0, 0, 1.04, .97], [-Math.sign(dx) * 4, 0], [Math.sign(dx) * 1.5, 0]]);
const leve = (ny, navn, skift) => {
  $$('[data-streg]', ny).forEach(e => { e.fuld = e.innerHTML; if (skift && !LIV.RO.matches) e.innerHTML = ''; });
  const s = $('.seg [aria-pressed=true]', ny); if (s) { if (!skift) glid(s, (SEGS.indexOf(valgt) - SEGS.indexOf(st.seg)) * s.offsetWidth); valgt = st.seg; }
  if (st.fane !== aktiv) { const f = $('.fp [aria-pressed=true]', tab); if (f && aktiv !== 'maalinger') glid(f, (st.fane === 'laege' ? -1 : 1) * f.offsetWidth); aktiv = st.fane; }
  /* kortene lægges på bordet ét ad gangen */
  if (skift) $$(':scope>.kort,:scope>.sek,:scope>.fod', ny).slice(0, 8).forEach((k, i) => { LIV.stil(k, [0, 9]); LIV.spil(k, [[0, 5], [0, -3], [0, 1]], { vent: i + (foerste ? 2 : 0) }); }); foerste = false;
};
/* rul: lille titel lander, lægen følger med. Træk i toppen: stregerne strækker sig, og tallene er de samme */
const rulle = ny => {
  const h1 = $('h1', ny), m = $('.mini>div', ny); let sidst = 0, oppe = false;
  ny.addEventListener('scroll', () => { const y = ny.scrollTop, d = y - sidst; sidst = y; dukke?.rul(d, y + ny.clientHeight >= ny.scrollHeight - 3);
    if (!m) return; const nu = y > h1.offsetTop + h1.offsetHeight - 40; if (nu === oppe) return; oppe = nu; m.classList.toggle('paa', nu); if (!nu) return;
    $('svg', m)?.remove(); const w = m.offsetWidth, p = [[14, 3], [w - 14, 3]], fuld = `<path d="${TUSCH.streg(p, 'mini', { haand: .7 })}"/>`; m.insertAdjacentHTML('beforeend', `<svg width="${w}" height="6">${fuld}</svg>`); if (LIV.RO.matches) return;
    LIV.spil($('b', m), [[0, -7], [0, 3], [0, -1]]); LIV.faser($('svg', m), [.25, .6, .9].map(f => `<path d="${TUSCH.streg([[14, 3], [14 + (w - 28) * f, 3]], 'mini', { haand: .7 })}"/>`).concat(fuld)); }, { passive: true });
  if (LIV.RO.matches) return; let y0 = null, tr = 0, trin = 0; const dele = $$(':scope>h1,:scope>.profil,:scope>.kort,:scope>.sek,:scope>.seg,:scope>.stort,:scope>.dato,:scope>.lunger,:scope>.kontor', ny).slice(0, 7), ton = $('.toning', ny);
  const saet = v => { tr = v; dele.forEach((e, i) => { e.style.translate = v ? `0 ${(v * (.45 + i * .16)).toFixed(1)}px` : ''; }); const n = Math.max(0, Math.min(4, Math.round(v / 5))); if (ton && n !== trin) { trin = n; ton.innerHTML = T.toning(bredde(), n).replace(/^<svg[^>]*>|<\/svg>$/g, ''); } };
  ny.addEventListener('touchstart', e => { y0 = ny.scrollTop <= 0 && e.touches.length === 1 && !e.target.closest('.kontor') ? e.touches[0].clientY : null; if (y0 !== null) LIV.stopFjeder(ny); }, { passive: true });
  ny.addEventListener('touchmove', e => { if (y0 === null) return; const d = ny.scrollTop <= 0 ? e.touches[0].clientY - y0 - 6 : 0, L = ny.clientWidth * .22; if (d > 0) saet(Math.min(24, d * .65 * L / (L + .65 * d) * .4)); else if (tr) saet(0); }, { passive: true });
  const slip = () => { if (y0 === null) return; y0 = null; if (!tr) return; const v = tr; LIV.fjeder(ny, v, 0, LIV.GUMMI, saet); if (v > 13) LIV.egen($('[data-liv=hoved]', ny), 3); }; ny.addEventListener('touchend', slip, { passive: true }); ny.addEventListener('touchcancel', slip, { passive: true });
};
/* småting, der kan røres uden at være knapper */
let medalje = 0;
$('.tlf').addEventListener('click', e => {
  if (LIV.RO.matches || e.target.closest('button')) return; const t = q => e.target.closest(q); let q;
  if (q = t('[data-liv=medalje]')) { medalje++; const skaev = medalje % 3 === 0; q.hvil = skaev ? [0, 3, 9] : null; LIV.spil(q, [[0, 0, 13], [0, 0, -10], [0, 0, 8], [0, 0, skaev ? 3 : -5], ...(skaev ? [[0, 5, 12], [0, 3, 7]] : [[0, 0, 3]])], { om: '50% 0%' }); LIV.spil(q.closest('.kort'), [[0, 2], [0, -1]], { vent: 1 }); }
  else if (q = t('[data-skriv]')) land(q); else if (q = t('.ikke')) land($('svg', q)); else if (q = t('.stp')) stempl(q); else if (q = t('.stort b,.rt b')) retTal(q); else if (q = t('.raek')) { const n = $('[data-nul]', q); if (n) LIV.spil(n, [[0, -8], [0, 3, 0, 1.05, .95], [0, -2], [0, 1]]); }
});
/* ét slag om året går gennem hele telefonen */
const slagAar = ny => { const l = $$(':scope>.stort,:scope>.dato,:scope>.sek,:scope>.kort', ny); l.forEach((e, i) => LIV.spil(e, [[0, -4], [0, 2], [0, -1]], { vent: i + 1 })); const i = $('[data-fane=oversigt] .ik', tab); LIV.spil(i, [[0, 0, 0, 1.06, 1.06], [0, 0], [0, 0, 0, 1.04, 1.04], [0, 0]], { om: '50% 50%', vent: l.length + 1 }); };
/* tryk: papiret giver efter, rammen tegnes om, og det hele hopper på plads. Selve handlingen venter aldrig */
const blaekom = (b, x) => { const p = $(':scope>.rm path', b), w = b.offsetWidth, h = b.offsetHeight; if (!p || !b.dataset.id) return; const r = +b.dataset.r, id = b.dataset.id + x; p.setAttribute('d', Math.abs(w - h) < 2 && r * 2 >= w - 2 ? TUSCH.ring(w, id) : TUSCH.ramme(w, h, r, id)); };
{
  let b = null, ur = 0, nede = false; const maal = e => e.matches('.kort,.raek') ? .985 : e.matches('.rund,.luk,.soeg') ? .9 : .97, tryk = () => { nede = true; const e = b, s = maal(e), t0 = performance.now(), id = {}; e.ned = id; const f = t => { if (e.ned !== id) return; const q = Math.max(0, Math.min(1, (t - t0) / 65)); e.style.scale = 1 - (1 - s) * q; if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); blaekom(e, 'b'); };
  addEventListener('pointerdown', e => { if (LIV.RO.matches) return; slip(false); b = e.target.closest('.tlf button'); if (!b || b.matches('.graf.stor,.lunger')) return b = null; nede = false; ur = setTimeout(tryk, 60); });
  const slip = ok => { if (!b) return; clearTimeout(ur); const e = b, var_ = nede; b = null; if (!ok && !var_) return; if (!var_) blaekom(e, 'b'); e.ned = null; LIV.fjeder(e, maal(e), 1, LIV.TRYK, x => { e.style.scale = x === 1 ? '' : x; if (x === 1) blaekom(e, ''); }); const i = $('.raek>.ik,.top>.ik', e) || (e.matches('.raek,.rund') && $('.ik', e)); if (i && ok) LIV.spil(i, [[0, -3, -8], [0, -1, 6], [0, 1]]); const pl = $('.pil', e); if (pl && ok) LIV.spil(pl, [[4, 0], [6, 0], [-2, 0], [1, 0]]); };
  addEventListener('pointerup', () => slip(true)); addEventListener('pointercancel', () => slip(false));
}
const tab = $('.tab');
const vis = (retning = 0) => {
  const navn = st.stak.at(-1) || st.fane, gl = $('.side:not(.ud)'), ny = document.createElement('div'); ny.className = 'side s-' + navn; ny.innerHTML = S[navn]();
  $('.skaerm').append(ny); rammer(ny); ny.scrollTop = retning ? 0 : gl?.classList.contains('s-' + navn) ? gl.scrollTop : 0;
  const ro = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (gl) { if (retning && !ro) { gl.classList.add('ud'); const o = { duration: 320, easing: 'cubic-bezier(.2,0,0,1)' }; if (retning < 0) ny.style.zIndex = 0, gl.style.zIndex = 2; gl.animate([{ transform: 'none' }, { transform: `translateX(${retning > 0 ? -30 : 100}%)` }], o);  const an = ny.animate([{ transform: `translateX(${retning > 0 ? 100 : -30}%)` }, { transform: 'none' }], o); setTimeout(() => { gl.remove(); an.cancel(); }, 330); } else gl.remove(); }
  rulle(ny); ny.onscroll = () => ny.classList.toggle('rul', ny.scrollTop > 50);
  const soeg = st.fane === 'maalinger'; tab.innerHTML = `<div class="fp" data-r="31">${[['oversigt', 'hjerte', 'Sundhed'], ['laege', 'laege', 'Læge']].map(([k, i, n]) => `<button data-fane="${k}" aria-pressed="${st.fane === k}">${T.ik(i, 28, k === 'oversigt' && st.fane === k)}<span>${n}</span></button>`).join('')}</div>` + `<button class="soeg" data-r="31" data-fane="maalinger" aria-label="Målinger" aria-pressed="${soeg}">${T.ik('lup')}</button>`;
  rammer(tab); if (st.fane !== forrigeFane) { forrigeFane = st.fane; LIV.spil($('[aria-pressed=true] .ik', tab), [[0, 2], [0, -5, -6], [0, -3, 6], [0, 1], [0, 0]]); }
  liven(ny, navn);
};
const dialog = (t, u) => { const d = $('.dialog'); d.innerHTML = T.toning(bredde()) + `<div class="boks" data-r="30" role="alertdialog" tabindex="-1">${T.svg(150, 88, `<g transform="translate(0 -30)">${T.spor('sko', 150)}</g>`)}<b>${t}</b><p>${u}</p><button class="bred" data-r="22" data-a="ok">OK</button></div>`; d.hidden = false; rammer(d); LIV.spil($('.boks', d), [[0, 18], [0, -6], [0, 3], [0, -1]]); LIV.spil($('.boks>svg:not(.rm)', d), LIV.EGEN.sko[2], { om: '20% 100%', vent: 6 }); $('.boks', d).focus({ preventScroll: true }); };
const LTEKST = [['Lægen har set på det', 'Har kigget på tallene. Har lagt dem tilbage.', 'Få en anden vurdering'], ['Anden vurdering', 'Den er tom. Det er et godt tegn.', 'Vend papiret igen']];
const A = {
  tilbage: () => { if (!st.stak.length) return; st.stak.pop(); vis(-1); }, luk: () => { st.luk = true; vis(); }, skridt: () => { st.stak.push('skridt'); vis(1); }, ok: () => { $('.dialog').hidden = true; },
  plus: () => dialog('Tilføj skridt?', 'Du kan ikke taste skridt. Du skal gå dem.'), rediger: () => dialog('Rediger', 'Du kan flytte rundt på det. Det bliver ikke sandere.'), fint: e => { e.lastChild.textContent = 'Godt'; },
  rok: e => { e.classList.remove('rok'); void e.offsetWidth; e.classList.add('rok'); LIV.egen(e); DELE.leg(e, e.dataset.liv); if (e.dataset.liv === 'puls' && !LIV.RO.matches) slagAar(e.closest('.side')); },
  vend: e => { st.vendt = !st.vendt; const v = st.vendt, k = $('.side:not(.ud) .tekst'), [b, p, n] = LTEKST[+v]; dukke.vend(v, () => { $('b', k).textContent = b; $('p', k).textContent = p; e.lastChild.textContent = n; LIV.spil(k, [[0, 2], [0, -1]]); }); },
  rens: () => { if (VAESKE.rens()) $('.side:not(.ud) .fund').textContent = 'Vi skifter vandet.'; },
  host: e => { LIV.egen(e); DELE.leg(e, 'lunger'); const k = VAESKE.side; if (++st.fund % 3 === 0) roeg(e); $('.side:not(.ud) .fund').textContent = FUND[k][st['fund' + k] = ((st['fund' + k] ?? -1) + 1) % 4]; },
};
$('.tlf').addEventListener('click', e => {
  const b = e.target.closest('[data-a],[data-til],[data-fane],[data-seg]'); if (!b) return;
  if (b.dataset.a) return A[b.dataset.a](b);
  if (b.dataset.seg) { st.seg = b.dataset.seg; return vis(); }
  if (b.dataset.til) { if (b.dataset.til === 'maalinger') { st.fane = 'maalinger'; st.stak = []; return vis(1); } st.stak.push(b.dataset.til); st.seg = 'U'; return vis(1); }
  const samme = st.fane === b.dataset.fane; st.fane = b.dataset.fane; const v = st.stak.length; st.stak = []; vis(samme && v ? -1 : 0); if (samme && !v) $('.side').scrollTo({ top: 0, behavior: LIV.RO.matches ? 'auto' : 'smooth' });
});
const sig = (type) => { const b = { v: 1, ns: 'sa-sundhed', type }; if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify(b)); else if (parent !== window) parent.postMessage(b, location.origin); };
const klar = () => { try { vis(); rammer(document); sig('sundhed:ready'); } catch { sig('sundhed:error'); } };
(document.fonts ? Promise.race([Promise.all(['300', '400', '900'].map(v => document.fonts.load(v + ' 20px "Londrina Solid"'))), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve()).then(klar, klar);
let b0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== b0) { b0 = innerWidth; vis(); rammer(document); } });
}
