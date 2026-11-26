// Lecture des consignes à voix haute, avec la synthèse vocale du navigateur (aucune connexion réseau).
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const synthese = window.speechSynthesis || null;
  const VITESSE = 0.92;
  let voixFr = null;

  function choisirVoix() {
    if (!synthese) return;
    const toutes = synthese.getVoices();
    const fr = toutes.filter(v => /^fr/i.test(v.lang));
    voixFr = fr.find(v => /fr[-_]FR/i.test(v.lang)) || fr[0] || null;
  }

  if (synthese) {
    choisirVoix();
    if (synthese.addEventListener) synthese.addEventListener('voiceschanged', choisirVoix);
  }

  function lire(texte) {
    if (!synthese || !texte) return false;
    synthese.cancel();
    const phrase = new SpeechSynthesisUtterance(texte);
    phrase.lang = 'fr-FR';
    phrase.rate = VITESSE;
    if (voixFr) phrase.voice = voixFr;
    synthese.speak(phrase);
    return true;
  }

  function arreter() { if (synthese) synthese.cancel(); }

  // Lecture automatique si l'élève l'a demandée dans les réglages
  function lireSiAuto(texte) {
    if (D6.stockage && D6.stockage.reglages().lectureAuto) lire(texte);
  }

  D6.voix = { lire, lireSiAuto, arreter, disponible: () => !!synthese };
})(window.D6);
