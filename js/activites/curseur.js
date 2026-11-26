// Activité « curseur » : l'élève fait glisser un point sur la droite graduée ; une bande colorée s'allonge de 0
// jusqu'au point. Une fraction est à la fois une longueur et une position.
// Exercice : { type: 'curseur', max, den, cible (graduation attendue), droite (options de la droite en plus),
//              ecrire: { debut, fin } (facultatif : phrase « debut [num]/[den] fin » à compléter), consigne, apres }
// Au clavier : flèches gauche et droite ; boutons « Reculer » et « Avancer » pour les écrans tactiles.
'use strict';
(function (D6) {
  const { el, vider, nomFraction } = D6.outils;

  D6.ajouterActivite('curseur', {
    erreurs: {
      'position-fausse': 'Place une fraction au mauvais endroit sur la droite',
      'centieme-dixieme': 'Confond dixième et centième'
    },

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
          max: ex.max, den: ex.den, longueur: g, numeros: numeros && T <= 30, points: [{ g, classe: 'point-curseur' }], ...(ex.droite || {})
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

      // Phrase facultative : la fraction à écrire
      let place = null, eNum = null, eDen = null;
      if (ex.ecrire) {
        eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
        eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
        zone.appendChild(el('p', { class: 'phrase-trous' }, [ex.ecrire.debut, el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)]), ex.ecrire.fin]));
        const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
        zone.appendChild(reserve);
        const valeurs = D6.outils.melanger([...new Set([ex.cible, T, ex.den, 10, ex.cible + 10].filter(v => v > 0))]);
        place = D6.placement({ reserve, emplacements: [eNum, eDen], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      }

      return {
        verifier() {
          if (!g) return { vide: true, message: 'Faites glisser le point le long de la droite.' };
          if (g === ex.cible && place) {
            const a = place.valeur(eNum), b = place.valeur(eDen);
            if (a === null || b === null) return { vide: true, message: 'Complétez la fraction.' };
            if (Number(a) === ex.cible && Number(b) === ex.den) return { ok: true };
            if (Number(b) === 10 && ex.den === 100) return { ok: false, erreur: 'centieme-dixieme', message: 'L\'unité est partagée en 100 parts égales : le nombre du bas est 100.' };
            return { ok: false, erreur: 'position-fausse', message: 'Le nombre du bas dit en combien de parts on partage l\'unité, le nombre du haut combien on en prend.' };
          }
          if (g === ex.cible) return { ok: true };
          return { ok: false, erreur: 'position-fausse', message: 'La bande colorée n\'a pas la bonne longueur. Comptez ses parts en partant de 0.' };
        },
        aide() {
          numeros = true;
          dessiner();
          return [`J'ai numéroté les parts. Chaque unité est partagée en ${ex.den} parts égales : une part vaut `, { f: [1, ex.den] }, '.'];
        },
        reussite() { fini = true; if (place) place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          g = ex.cible;
          if (place) { place.poser(eNum, ex.cible); place.poser(eDen, ex.den); place.bloquer(); }
          fini = true;
          numeros = true;
          dessiner();
          return ['La bande colorée mesure ', { f: [ex.cible, ex.den] }, ' : le point est à ', { f: [ex.cible, ex.den] }, '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
