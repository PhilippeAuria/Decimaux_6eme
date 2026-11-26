// Activité « couper » : l'élève coupe l'objet en cliquant dessus, pour partager entre plusieurs personnes.
// Exercice : { type: 'couper', objet, longueur, noms: [...], regle, unite, consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, pluriel, enLettres } = D6.outils;

  D6.ajouterActivite('couper', {
    erreurs: {
      'nombre-parts': 'Ne fait pas autant de parts que de personnes',
      'parts-inegales': 'Fait des parts qui ne sont pas égales'
    },

    creer(zone, ex) {
      const n = ex.noms.length;
      const L = ex.longueur;
      const motUnite = ex.unite ? 'centimètres' : 'carreaux';
      let coupes = [];
      let montrerTailles = false;
      let fini = false;
      let couleurs = null;

      const support = el('div', { class: 'support-bande' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const effacer = el('button', { type: 'button', class: 'btn btn-discret', text: 'Effacer les coupes' });
      effacer.addEventListener('click', () => { if (!fini) { coupes = []; dessiner(); } });

      zone.appendChild(D6.bande.personnages(ex.noms));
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
          longueur: L, coupes, objet: ex.objet, regle: ex.regle, unite: ex.unite,
          couleursParts: couleurs, ecart: fini ? 10 : 0,
          etiquettesParts: montrerTailles ? lesParts.map(p => p.taille) : null,
          surClicPosition: fini ? null : basculer
        }));
        info.textContent = fini ? '' : `${lesParts.length} ${pluriel(lesParts.length, 'part')}`;
      }

      function terminer(lesCoupes) {
        fini = true;
        coupes = lesCoupes;
        couleurs = D6.bande.COULEURS.slice(0, n);
        montrerTailles = true;
        effacer.hidden = true;
        dessiner();
      }

      const taille = L / n;
      const solutionCoupes = Array.from({ length: n - 1 }, (_, i) => (i + 1) * taille);
      dessiner();

      return {
        verifier() {
          if (!coupes.length) return { vide: true, message: `Cliquez sur ${ex.objet === 'ruban' ? 'le ruban' : 'la tablette'} pour faire une coupe.` };
          const lesParts = D6.bande.parts(L, coupes);
          if (lesParts.length !== n) {
            const manque = lesParts.length < n;
            return {
              ok: false, erreur: 'nombre-parts',
              message: `Il y a ${lesParts.length} ${pluriel(lesParts.length, 'part')} pour ${enLettres(n)} personnes. ` +
                (manque ? 'Il en manque.' : 'Il y en a trop.')
            };
          }
          if (!lesParts.every(p => p.taille === lesParts[0].taille)) {
            return {
              ok: false, erreur: 'parts-inegales',
              message: `Il y a bien ${n} parts, mais elles n'ont pas toutes la même taille. Ce n'est pas juste pour tout le monde !`
            };
          }
          return { ok: true };
        },
        aide() {
          montrerTailles = true;
          dessiner();
          return [`J'ai écrit dans chaque part son nombre de ${motUnite}. En tout, il y a ${L} ${motUnite} à partager entre ${n} personnes.`];
        },
        reussite() {
          terminer(coupes);
          return [`Chacun reçoit ${taille} ${motUnite}. `].concat(ex.apres || []);
        },
        solution() {
          terminer(solutionCoupes);
          return [`Il fallait faire ${n} parts de ${taille} ${motUnite} chacune, car ${n} fois ${taille} font ${L}.`];
        }
      };
    }
  });
})(window.D6);
