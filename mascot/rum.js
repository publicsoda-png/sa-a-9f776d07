/**
 * SA's værtsfil for MASCOT-rummet (council F7 A8, PLAN-F7 5.1 M1–M8). Bruges af web (iframe), demo og appens WebView.
 *
 * URL-parametre (alle valgfri; ukendte/ugyldige værdier giver den sikre standard):
 *   ns=<navnerum>   lagerets navnerum: [a-z0-9][a-z0-9-]{0,39}; standard "web". Nøgler: `sa-arkiv-mascot:<ns>:…`
 *   f=<liste>       kommasepareret liste over TÆNDTE dele fra Config.mascot.features:
 *                   minigames, quest, level_rooms, counters, sound. Standard: ingen (alt slukket, council B4).
 *
 * Rækkefølge (vigtig): IndexedDB spærres → elementet oprettes med sound/skin/lang FØR define → vendoren importeres
 * (define) → elementet opgraderes → configure (eget lager, features, trustedOrigins) → først derefter i DOM'en (boot).
 * Vendor-filerne ændres aldrig; skjul sker kun med `display: none` i elementets åbne shadow root.
 */

const PRAEFIKS_ROD = 'sa-arkiv-mascot:';
const DELE = ['minigames', 'quest', 'level_rooms', 'counters', 'sound'];
/** M6: fast hvidliste. `ref` ignoreres. */
const NAV = { drops: '/aabning', product: '/kollektion', account: '/kort' };
/** M1: de eneste hændelser, værten sender videre. */
const UD = ['mascot:ready', 'mascot:resize', 'mascot:error', 'mascot:request-navigate'];
const FORBUDT_TEKST = /✦|\bBOND\b|\bPOINT/;

const q = new URLSearchParams(location.search);
const ns = /^[a-z0-9][a-z0-9-]{0,39}$/.test(q.get('ns') || '') ? q.get('ns') : 'web';
const PRAEFIKS = `${PRAEFIKS_ROD}${ns}:`;
const EGEN = location.origin;

/** Tændte dele (kun kendte navne). */
function laesDele(liste) {
  const ud = Object.fromEntries(DELE.map((k) => [k, false]));
  for (const k of String(liste || '').split(',')) if (DELE.includes(k.trim())) ud[k.trim()] = true;
  return ud;
}
let dele = laesDele(q.get('f'));

/* ---------- 1. Isolation (M7, A9): vendoren må ikke åbne sin egen IndexedDB "sa-mascot" ---------- */
function spaerret() {
  throw new DOMException('MASCOT-rummet bruger SA-lageret', 'SecurityError');
}
// Både på prototypen og på instansen (WebKit og Chromium opfører sig forskelligt).
for (const maal of [typeof IDBFactory === 'function' ? IDBFactory.prototype : null, window.indexedDB || null]) {
  if (!maal) continue;
  try {
    Object.defineProperty(maal, 'open', { configurable: true, writable: false, value: spaerret });
  } catch {
    /* kan ikke ændres her: prøv næste */
  }
}
try {
  if (window.indexedDB && window.indexedDB.open !== spaerret) {
    // Sidste udvej: skjul IndexedDB helt for rammen, så vendoren falder tilbage til SA-lageret.
    Object.defineProperty(window, 'indexedDB', { configurable: true, get: () => undefined });
  }
} catch {
  /* ingen IndexedDB: vendoren falder selv tilbage */
}
/** Global nødbremse i vendoren: ingen lyd, selv hvis nogen tænder den (M4). */
window.__SA_MASCOT_MUTE = !dele.sound;

/** Præfikseret lager (localStorage). Én nøgle; konto-id sendes aldrig (M2), så der er kun gæste-tilstanden. */
const NOEGLE = `${PRAEFIKS}tilstand`;
const lager = {
  async load() {
    try {
      const r = localStorage.getItem(NOEGLE);
      return r ? JSON.parse(r) : null;
    } catch {
      return null;
    }
  },
  async save(s) {
    try {
      localStorage.setItem(NOEGLE, JSON.stringify(s));
    } catch {
      /* fuldt eller privat */
    }
  },
};

/* ---------- 2. Elementet oprettes FØR define, med attributterne sat ---------- */
const el = document.createElement('sa-mascot');
el.setAttribute('sound', 'off');
el.setAttribute('skin', 'legacy');
el.setAttribute('lang', 'da');

/* ---------- 3. Skjul (M3/M4/B4): kun display:none i den åbne shadow root ---------- */
function regler() {
  const r = [
    // Rummets fod nævner domænet som tekst; rummet er ikke live og linker ikke ud.
    '.legal > span:first-child, .legal .dot { display: none !important; }',
    // BRAND (F7.3, CLAUDE.md: kun #000000/#FFFFFF): vendorens grå UI-krom gøres sort/hvid her — vendorfilerne og
    // figur-arkene røres ikke. Grå i selve figur-arkene (antialias/skygge i tegningen) er Frederiks valg (TODO #27).
    '.screen { background-image: none !important; }', // gitter i 4,5 % hvid
    '.graffiti { display: none !important; }', // graffiti-billeder vist med 12 % opacitet
    '.bar { background: #000000 !important; }', // skalastreger i 28 % hvid
    '.act:disabled, .drawers button.empty, .shop.done { opacity: 1 !important; border-style: dashed !important; }', // deaktiveret = stiplet, ikke grå
    '.sec, .plate .pn, .ladder th, .ladder tr.shut, .rlist .lk { opacity: 1 !important; }', // 60–70 % tekst
    '.stat.low .fill, .reduced .stat.low .fill { animation: none !important; opacity: 1 !important; }', // blink gennem grå
    '.overlay, .modal { background: #000000 !important; }', // 72–82 % sort lag
    '.night { display: none !important; }', // nat-lag i 55 % sort over figuren
  ];
  // Level-rummet tegnes med 55 % opacitet; det hører til level_rooms (B4: slukket).
  if (!dele.level_rooms) r.push('.room { display: none !important; }');
  if (!dele.counters) r.push('[data-ui="bond"], [data-ui="coins"], [data-act="archive"] { display: none !important; }');
  if (!dele.sound) r.push('[data-act="sound"] { display: none !important; }');
  if (!dele.minigames) r.push('[data-act="play"] { display: none !important; }');
  if (!dele.quest) r.push('[data-act="run"] { display: none !important; }');
  if (!dele.level_rooms) r.push('[data-act="rooms"] { display: none !important; }');
  r.push('[data-sa-skjult] { display: none !important; }');
  return r.join('\n');
}
let ark = null;
function anvendSkjul(rod) {
  const css = regler();
  if ('adoptedStyleSheets' in rod && typeof CSSStyleSheet === 'function' && 'replaceSync' in CSSStyleSheet.prototype) {
    if (!ark) {
      ark = new CSSStyleSheet();
      rod.adoptedStyleSheets = [...rod.adoptedStyleSheets, ark];
    }
    ark.replaceSync(css);
  } else {
    // Reserve: et <style> lægges ind igen efter hver ombygning af rummet.
    let s = rod.querySelector('style[data-sa-vaert]');
    if (!s) {
      s = document.createElement('style');
      s.setAttribute('data-sa-vaert', '');
      rod.appendChild(s);
    }
    s.textContent = css;
  }
}
/** Talebobler og skjult skærmlæsertekst med ✦/BOND/POINT skjules, når tællerne er slukket (M3). */
function skjulTekst(rod) {
  if (!ark) anvendSkjul(rod);
  if (dele.counters) return;
  for (const n of rod.querySelectorAll('.think, .sr, [data-ui="mbody"], [data-ui="mtitle"]')) {
    if (FORBUDT_TEKST.test(n.textContent || '')) n.setAttribute('data-sa-skjult', '');
    else n.removeAttribute('data-sa-skjult');
  }
}

/* ---------- 4. Broen (egen, smal): kun egen oprindelse, kun fire hændelser ud, kun features ind ---------- */
const rn = window.ReactNativeWebView;
const besked = (type, payload) => ({ v: 1, ns: 'sa-mascot', type, payload });
function send(m) {
  if (rn && typeof rn.postMessage === 'function') rn.postMessage(JSON.stringify(m));
  else if (window.parent && window.parent !== window) window.parent.postMessage(m, EGEN);
}
for (const navn of UD) {
  el.addEventListener(navn, (e) => {
    const d = e.detail || {};
    if (navn === 'mascot:request-navigate') {
      if (!Object.prototype.hasOwnProperty.call(NAV, d.to)) return;
      send(besked(navn, { to: d.to, path: NAV[d.to] }));
      return;
    }
    if (navn === 'mascot:resize') return send(besked(navn, { height: Math.max(0, Math.round(Number(d.height) || 0)) }));
    if (navn === 'mascot:error') return send(besked(navn, { code: String(d.code || 'ukendt').slice(0, 40) }));
    document.documentElement.setAttribute('data-klar', '');
    send(besked(navn, { version: String(d.version || ''), contract: Number(d.contract) || 1 }));
  });
}

function vendorFeatures() {
  return { minigames: !!dele.minigames, quest: dele.quest ? 'safe' : 'off', death: 'runaway' };
}

/** Indgående: `{ v:1, ns:'sa-mascot', type:'configure', payload:{ features: Config.mascot.features } }` og `app.visibility`. */
function modtag(e) {
  const fraRn = !!rn && (e.origin === '' || e.origin === 'null' || e.origin === undefined);
  if (!fraRn && e.origin !== EGEN) return;
  let d = e.data;
  if (typeof d === 'string') {
    try {
      d = JSON.parse(d);
    } catch {
      return;
    }
  }
  if (!d || typeof d !== 'object' || d.v !== 1 || d.ns !== 'sa-mascot' || typeof d.type !== 'string') return;
  if (d.type === 'configure' && d.payload && typeof d.payload.features === 'object' && d.payload.features) {
    const f = d.payload.features;
    dele = laesDele(DELE.filter((k) => f[k] === true).join(','));
    window.__SA_MASCOT_MUTE = !dele.sound;
    if (el.shadowRoot) anvendSkjul(el.shadowRoot);
    el.configure({ features: vendorFeatures() });
  } else if (d.type === 'app.visibility' && d.payload && typeof d.payload.visible === 'boolean') {
    el.host({ type: 'app.visibility', payload: { visible: d.payload.visible } });
  }
  // Alt andet (konto, level, køb, unlocks, rettigheder) ignoreres (M2).
}
window.addEventListener('message', modtag);
document.addEventListener('message', modtag); // react-native-webview på Android

/* ---------- 5. define → opgradér → configure → i DOM'en ---------- */
async function start() {
  try {
    await import('./sa-mascot.js');
    customElements.upgrade(el);
    if (typeof el.configure !== 'function' || !el.shadowRoot) throw new Error('element');
    anvendSkjul(el.shadowRoot);
    new MutationObserver(() => skjulTekst(el.shadowRoot)).observe(el.shadowRoot, { childList: true, subtree: true, characterData: true });
    el.configure({
      account: { id: null, ageConfirmed: false },
      level: { index: 0, name: '' },
      unlocks: [],
      storage: lager,
      brain: { endpoint: null },
      features: vendorFeatures(),
      trustedOrigins: [EGEN],
    });
    document.getElementById('rum').appendChild(el);
  } catch {
    document.documentElement.setAttribute('data-fejl', '');
    send(besked('mascot:error', { code: 'vaert_start' }));
  }
}
start();
