/*
 * SA's værtsfil, klassisk script i <head> (F9.2): præcis én demo-linje pr. skærm. Står rummet i en ramme på en side,
 * der selv har demo-linjen (hjemmesiden, demoen), skjules rummets egen linje (rum.css). Linjen står stadig i HTML'en
 * (A-værn). Kører før body tegnes, så linjen aldrig blinker frem. Åbnes rum.html direkte, står linjen øverst.
 */
(function () {
  try {
    if (window.parent && window.parent !== window) document.documentElement.setAttribute('data-indlejret', '');
  } catch (e) {
    document.documentElement.setAttribute('data-indlejret', '');
  }
})();
