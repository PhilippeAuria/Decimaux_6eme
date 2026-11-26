// Activité « graduer » : une bande d'une unité est posée au-dessus de la droite, entre 0 et 1.
// L'élève coupe la bande en parts égales ; chaque coupe descend sur la droite et devient une graduation.
// Exercice : { type: 'graduer', parts, longueur (12 par défaut), regle (vrai : une règle sous la bande), unite ('cm'), consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, pluriel, enLettres } = D6.outils;

  D6.ajouterActivite('graduer', {
    erreurs: {
      'nombre-parts': 'Ne fait pas autant de parts que de personnes',
      'parts-inegales': 'Fait des parts qui ne sont pas égales'
    },

    creer(zone, ex) {
      const n = ex.parts;
      const L = ex.longueur || 12;
      let coupes = [];
      let fini = false;
      let tailles = false;

      const support = el('div', { class: 'support-bande support-graduer' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const effacer = el('button', { type: 'button', class: 'btn btn-discret', text: 'Effacer les coupes' });
      effacer.addEventListener('click', () => { if (!fini) { coupes = []; dessiner(); } });
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info, effacer]));

      function basculer(pos) {
        if (fini) return;
        coupes = coupes.includes(pos) ? coupes.filter(c => c !== pos) : coupes.concat([pos]).sort((a, b) => a - b);
        dessiner();
      }

      function dessiner() {
        const lesParts = D6.bande.parts(L, coupes);
        vider(support).appendChild(D6.bande.dessiner({
          longueur: L, coupes, objet: 'bande', regle: !!ex.regle, unite: ex.unite,
          etiquettesParts: tailles ? lesParts.map(p => p.taille) : null,
          surClicPosition: fini ? null : basculer
        }));
        const egales = lesParts.every(p => p.taille === lesParts[0].taille);
        support.appendChild(D6.droite.dessiner({
          max: 1, den: L, visibles: coupes, projections: true,
          etiquettes: false,
          points: fini && egales ? coupes.map((c, i) => ({ g: c, frac: [i + 1, lesParts.length], classe: 'point-doux', dessous: true })) : []
        }));
        info.textContent = fini ? '' : `${lesParts.length} ${pluriel(lesParts.length, 'part')}`;
        effacer.hidden = fini;
      }
      dessiner();

      return {
        verifier() {
          if (!coupes.length) return { vide: true, message: 'Cliquez sur la bande pour faire une coupe.' };
          const lesParts = D6.bande.parts(L, coupes);
          if (lesParts.length !== n) {
            return {
              ok: false, erreur: 'nombre-parts',
              message: `La bande a ${lesParts.length} ${pluriel(lesParts.length, 'part')}. Combien de parts égales faut-il ?`
            };
          }
          if (!lesParts.every(p => p.taille === lesParts[0].taille)) {
            return { ok: false, erreur: 'parts-inegales', message: `Il y a bien ${n} parts, mais elles n'ont pas toutes la même taille.` };
          }
          return { ok: true };
        },
        aide() {
          tailles = true;
          dessiner();
          return [`J'ai écrit la longueur de chaque part. Il faut ${enLettres(n, true)} parts qui ont toutes la même longueur.`];
        },
        reussite() { fini = true; dessiner(); return ex.apres || null; },
        solution() {
          coupes = Array.from({ length: n - 1 }, (_, i) => (i + 1) * L / n);
          fini = true;
          dessiner();
          return [`Il fallait couper la bande en ${enLettres(n, true)} parts de la même longueur. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
