/*
 * SA's værtsfil, klassisk script i <head> før rum.js og vendoren (F9.2):
 *  1. Præcis én demo-linje pr. skærm: står rummet i en ramme på en side, der selv har demo-linjen (hjemmesiden,
 *     demoen), skjules rummets egen linje (rum.css). Linjen står stadig i HTML'en (A-værn). Kører før body tegnes,
 *     så linjen aldrig blinker frem. Åbnes rum.html direkte, står linjen øverst som før.
 *  2. Cloister Black indlejres aldrig (CLAUDE.md). Vendoren forsøger at hente fonts/CloisterBlack.ttf via FontFace,
 *     når FontFace findes; filen ligger ikke i buildet, så det gav en konsol-404 pr. besøg. Uden FontFace springer
 *     vendoren selv hentningen over (blackletter vises kun som officiel billedfil). Vendoren røres ikke.
 */
(function () {
  try {
    if (window.parent && window.parent !== window) document.documentElement.setAttribute('data-indlejret', '');
  } catch (e) {
    document.documentElement.setAttribute('data-indlejret', '');
  }
  try {
    window.FontFace = undefined;
  } catch (e) {
    /* skrivebeskyttet: vendoren fanger selv fejlen */
  }
})();
