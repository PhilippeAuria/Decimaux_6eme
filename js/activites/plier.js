// Activité « plier » : l'élève plie une bande en deux, encore en deux..., puis la déplie pour voir les parts.
// Exercice : { type: 'plier', cible (nombre de parts voulu : 2, 4, 8 ou 16), plisMax (4), droite (vrai : la bande
//              est posée sur une droite graduée et les plis deviennent des graduations), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel, enLettres } = D6.outils;

  D6.ajouterActivite('plier', {
    erreurs: { 'nombre-plis': 'Ne plie pas la bande le bon nombre de fois' },

    creer(zone, ex) {
      const plisMax = ex.plisMax || 4;
      let plis = 0;
      let fini = false;

      const plie = el('div', { class: 'support-bande bande-pliee' });
      const support = el('div', { class: 'support-bande plis' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const plier = el('button', { type: 'button', class: 'btn', text: 'Plier en deux' });
      const deplier = el('button', { type: 'button', class: 'btn btn-discret', text: 'Recommencer' });
      plier.addEventListener('click', () => { if (!fini && plis < plisMax) { plis += 1; dessiner(); } });
      deplier.addEventListener('click', () => { if (!fini) { plis = 0; dessiner(); } });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'La bande pliée :' }));
      zone.appendChild(plie);
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'La bande dépliée :' }));
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info, plier, deplier]));

      // La bande pliée : plus courte, avec une couche par épaisseur
      function dessinPlie() {
        const couches = 2 ** plis;
        const largeur = 572 / couches;
        const visibles = Math.min(couches, 8);
        const racine = svg('svg', { viewBox: '0 0 600 64', class: 'bande obj-bande', role: 'img', 'aria-label': `Bande pliée ${plis} fois : ${couches} épaisseurs.` });
        for (let i = visibles - 1; i >= 0; i--) {
          racine.appendChild(svg('rect', { x: 14 + i * 3, y: 6 + i * 3, width: largeur, height: 34, rx: 3, class: 'part' + (i === 0 ? ' coloriee' : '') }));
        }
        return racine;
      }

      function dessiner() {
        const n = 2 ** plis;
        vider(plie).appendChild(dessinPlie());
        vider(support).appendChild(D6.bande.dessiner({
          longueur: n, coupes: Array.from({ length: n - 1 }, (_, i) => i + 1), objet: 'bande'
        }));
        if (ex.droite) support.appendChild(D6.droite.dessiner({ max: 1, den: n, projections: true, etiquettes: fini }));
        info.textContent = `${plis} ${pluriel(plis, 'pli')} : ${n} ${pluriel(n, 'part')}`;
        plier.disabled = fini || plis >= plisMax;
        deplier.disabled = fini || plis === 0;
      }
      dessiner();

      return {
        verifier() {
          if (!plis) return { vide: true, message: 'Cliquez sur « Plier en deux ».' };
          if (2 ** plis === ex.cible) return { ok: true };
          return { ok: false, erreur: 'nombre-plis', message: `La bande dépliée a ${2 ** plis} parts. Est-ce ce qui est demandé ?` };
        },
        aide() {
          return ['À chaque pli, chaque part est coupée en deux : 1 pli donne 2 parts, 2 plis donnent 4 parts. Et 3 plis ?'];
        },
        reussite() { fini = true; dessiner(); return ex.apres || null; },
        solution() {
          plis = Math.round(Math.log2(ex.cible));
          fini = true;
          dessiner();
          return [`Il fallait plier ${enLettres(plis, true)} fois pour obtenir ${ex.cible} parts égales. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
