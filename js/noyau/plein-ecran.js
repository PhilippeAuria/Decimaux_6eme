// Bouton « Plein écran » des pages élève et professeur (id="bouton-plein-ecran").
// La touche Échap quitte aussi le plein écran : le bouton suit l'état réel de la page.
// Si le navigateur ne sait pas passer en plein écran (iPhone par exemple), le bouton reste caché.
'use strict';
(function () {
  const doc = document;
  const actif = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement);
  const possible = () => !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);

  function basculer() {
    const racine = doc.documentElement;
    const action = actif()
      ? (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc)
      : (racine.requestFullscreen || racine.webkitRequestFullscreen).call(racine);
    if (action && action.catch) action.catch(() => { /* refusé par le navigateur : rien à faire */ });
  }

  function majBouton() {
    const b = doc.getElementById('bouton-plein-ecran');
    if (!b) return;
    b.setAttribute('aria-pressed', String(actif()));
    b.textContent = actif() ? 'Quitter le plein écran' : 'Plein écran';
    b.title = actif() ? 'Revenir à l\'affichage normal (touche Échap)' : 'Afficher la page sur tout l\'écran';
  }

  doc.addEventListener('DOMContentLoaded', () => {
    const b = doc.getElementById('bouton-plein-ecran');
    if (!b) return;
    if (!possible()) { b.hidden = true; return; }
    b.hidden = false;
    b.addEventListener('click', basculer);
    majBouton();
  });
  doc.addEventListener('fullscreenchange', majBouton);
  doc.addEventListener('webkitfullscreenchange', majBouton);
})();
