// Activité « curseur » : l'élève fait glisser un point sur la droite graduée ; une bande colorée s'allonge de 0
// jusqu'au point. Une fraction est à la fois une longueur et une position.
// Exercice : { type: 'curseur', max, den, cible (graduation attendue), consigne, apres }
// Au clavier : flèches gauche et droite ; boutons « Reculer » et « Avancer » pour les écrans tactiles.
'use strict';
(function (D6) {
  const { el, vider, nomFraction } = D6.outils;

  D6.ajouterActivite('curseur', {
    erreurs: { 'position-fausse': 'Place une fraction au mauvais endroit sur la droite' },

    creer(zone, ex) {
      const T = ex.max * ex.den;
      let g = 0;
      let fini = false;
      let numeros = false;

      const support = el('div', {
        class: 'support-bande curseur', tabindex: 0, role: 'slider', 'aria-label': 'Position du point',
        'aria-valuemin': 0, 'aria-valuemax': T
      });
      const reculer = el('button', { type: 'button', class: 'btn btn-discret', text: 'Reculer' });
      const avancer = el('button', { type: 'button', class: 'btn btn-discret', text: 'Avancer' });
      reculer.addEventListener('click', () => aller(g - 1));
      avancer.addEventListener('click', () => aller(g + 1));
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [reculer, avancer]));

      function aller(nouveau) {
        if (fini) return;
        const v = Math.max(0, Math.min(T, nouveau));
        if (v !== g) { g = v; dessiner(); }
      }

      function dessiner() {
        vider(support).appendChild(D6.droite.dessiner({
          max: ex.max, den: ex.den, longueur: g, numeros, points: [{ g, classe: 'point-curseur' }]
        }));
        support.setAttribute('aria-valuenow', g);
        support.setAttribute('aria-valuetext', g ? nomFraction(g, ex.den) : '0');
        reculer.disabled = fini || g === 0;
        avancer.disabled = fini || g === T;
      }
      dessiner();

      // Glisser à la souris ou au doigt : la position la plus proche de la graduation
      function positionDepuis(ev) {
        const s = support.querySelector('svg');
        const r = s.getBoundingClientRect();
        const vx = (ev.clientX - r.left) * (D6.droite.LARGEUR / r.width);
        return Math.round((vx - D6.droite.MARGE) / ((D6.droite.LARGEUR - 2 * D6.droite.MARGE) / T));
      }
      let glisse = false;
      support.addEventListener('pointerdown', ev => {
        if (fini) return;
        glisse = true;
        support.setPointerCapture(ev.pointerId);
        aller(positionDepuis(ev));
      });
      support.addEventListener('pointermove', ev => { if (glisse) aller(positionDepuis(ev)); });
      support.addEventListener('pointerup', () => { glisse = false; });
      support.addEventListener('pointercancel', () => { glisse = false; });
      support.addEventListener('keydown', ev => {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') { ev.preventDefault(); aller(g + 1); }
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') { ev.preventDefault(); aller(g - 1); }
      });

      return {
        verifier() {
          if (!g) return { vide: true, message: 'Faites glisser le point le long de la droite.' };
          if (g === ex.cible) return { ok: true };
          return { ok: false, erreur: 'position-fausse', message: 'La bande colorée n\'a pas la bonne longueur. Comptez ses parts en partant de 0.' };
        },
        aide() {
          numeros = true;
          dessiner();
          return [`J'ai numéroté les parts. Chaque unité est partagée en ${ex.den} parts égales : une part vaut `, { f: [1, ex.den] }, '.'];
        },
        reussite() { fini = true; dessiner(); return ex.apres || null; },
        solution() {
          g = ex.cible;
          fini = true;
          numeros = true;
          dessiner();
          return ['La bande colorée mesure ', { f: [ex.cible, ex.den] }, ' : le point est à ', { f: [ex.cible, ex.den] }, '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
