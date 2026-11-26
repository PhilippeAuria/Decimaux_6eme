// Activité « sauter » : une grenouille avance sur la droite graduée, d'une graduation à chaque saut.
// Exercice : { type: 'sauter', max, den, cible (nombre de sauts attendus), consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, pluriel, enLettres } = D6.outils;

  D6.ajouterActivite('sauter', {
    erreurs: { 'nombre-sauts': 'Arrête la grenouille au mauvais endroit' },

    creer(zone, ex) {
      const T = ex.max * ex.den;
      let sauts = 0;
      let fini = false;
      let etiquettes = false;

      const support = el('div', { class: 'support-bande' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const avancer = el('button', { type: 'button', class: 'btn', text: 'Faire un saut' });
      const reculer = el('button', { type: 'button', class: 'btn btn-discret', text: 'Revenir d\'un saut' });
      avancer.addEventListener('click', () => { if (!fini && sauts < T) { sauts += 1; dessiner(); } });
      reculer.addEventListener('click', () => { if (!fini && sauts > 0) { sauts -= 1; dessiner(); } });
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info, avancer, reculer]));

      function dessiner() {
        vider(support).appendChild(D6.droite.dessiner({ max: ex.max, den: ex.den, sauts, grenouille: sauts, etiquettes }));
        info.textContent = `${sauts} ${pluriel(sauts, 'saut')}`;
        avancer.disabled = fini || sauts >= T;
        reculer.disabled = fini || sauts === 0;
      }
      dessiner();

      return {
        verifier() {
          if (!sauts) return { vide: true, message: 'Faites sauter la grenouille.' };
          if (sauts === ex.cible) return { ok: true };
          return {
            ok: false, erreur: 'nombre-sauts',
            message: `La grenouille a fait ${sauts} ${pluriel(sauts, 'saut')}. Est-elle au bon endroit ?`
          };
        },
        aide() {
          etiquettes = true;
          dessiner();
          return [`J'ai écrit sous chaque graduation la fraction qui lui correspond. Chaque saut fait `, { f: [1, ex.den] }, ' d\'unité.'];
        },
        reussite() { fini = true; dessiner(); return ex.apres || null; },
        solution() {
          sauts = ex.cible;
          fini = true;
          etiquettes = true;
          dessiner();
          return [`Il fallait ${enLettres(ex.cible)} sauts d'`, { f: [1, ex.den] }, ' d\'unité. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
