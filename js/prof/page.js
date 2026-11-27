// Page professeur du mode classe : onglets, thème, son.
'use strict';
(function (D6) {
  const { el, vider } = D6.outils;
  const E = D6.espace;
  const CLE_THEME = 'decimaux6-prof-theme';
  const VUES = { supervision: D6.supervision, resultats: D6.resultatsProf, parametrage: D6.parametrage };
  let vueOuverte = null;

  function montrer(nom) {
    if (vueOuverte) vueOuverte.fermer();
    document.querySelectorAll('.onglet').forEach(b => {
      if (b.dataset.vue === nom) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    const principal = document.getElementById('principal');
    vueOuverte = VUES[nom].ouvrir(principal);
    const h1 = principal.querySelector('h1');
    if (h1) h1.focus();
  }

  function appliquerTheme() {
    let sombre = false;
    try { sombre = localStorage.getItem(CLE_THEME) === 'sombre'; } catch (e) { /* thème clair */ }
    document.body.classList.toggle('sombre', sombre);
    document.getElementById('bouton-theme').setAttribute('aria-pressed', String(sombre));
  }

  async function demarrer() {
    appliquerTheme();
    E.majBoutonSon();
    document.getElementById('bouton-son').addEventListener('click', E.basculerSon);
    document.getElementById('bouton-theme').addEventListener('click', () => {
      try { localStorage.setItem(CLE_THEME, document.body.classList.contains('sombre') ? 'clair' : 'sombre'); } catch (e) { /* non retenu */ }
      appliquerTheme();
    });
    try {
      await E.api('GET', 'api/prof/etat');
    } catch (e) {
      document.querySelector('.onglets').hidden = true;
      vider(document.getElementById('principal')).appendChild(el('section', { class: 'ecran' }, [
        el('h1', { text: 'Le mode classe n\'est pas lancé' }),
        el('p', { class: 'intro', text: 'Cette page fonctionne seulement sur le PC du professeur, quand Comprendre les décimaux est lancé en mode classe : double-cliquez sur l\'icône « Comprendre les décimaux, mode classe » du Bureau.' }),
        el('p', { class: 'alerte', text: e.message })
      ]));
      return;
    }
    document.querySelectorAll('.onglet').forEach(b => b.addEventListener('click', () => montrer(b.dataset.vue)));
    montrer('supervision');
  }

  document.addEventListener('DOMContentLoaded', demarrer);
})(window.D6);
