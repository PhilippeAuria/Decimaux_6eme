// Activité « colorier » : la bande est déjà partagée, l'élève clique sur les parts pour les colorier.
// Exercice : { type: 'colorier', parts, cible, objet, consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, pluriel, enLettres } = D6.outils;

  D6.ajouterActivite('colorier', {
    erreurs: {
      'nombre-colorie': 'Ne colorie pas le bon nombre de parts',
      'complement-colorie': 'Colorie les parts qui restent au lieu des parts demandées'
    },

    creer(zone, ex) {
      const n = ex.parts;
      const coupes = Array.from({ length: n - 1 }, (_, i) => i + 1);
      let colories = [];
      let numeros = false;
      let fini = false;

      const support = el('div', { class: 'support-bande' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info]));

      function basculer(i) {
        if (fini) return;
        colories = colories.includes(i) ? colories.filter(c => c !== i) : colories.concat([i]);
        dessiner();
      }

      function dessiner() {
        vider(support).appendChild(D6.bande.dessiner({
          longueur: n, coupes, objet: ex.objet || 'bande', colories,
          etiquettesParts: numeros ? coupes.concat([n]) : null,
          surClicPart: fini ? null : basculer
        }));
        info.textContent = `${colories.length} ${pluriel(colories.length, 'part coloriée', 'parts coloriées')}`;
      }
      dessiner();

      return {
        verifier() {
          if (!colories.length) return { vide: true, message: 'Cliquez sur une part pour la colorier.' };
          if (colories.length === ex.cible) return { ok: true };
          if (colories.length === n - ex.cible && n - ex.cible !== ex.cible) {
            return {
              ok: false, erreur: 'complement-colorie',
              message: `Vous avez colorié ${colories.length} ${pluriel(colories.length, 'part')} : ce sont les parts qui restent. Relisez la consigne.`
            };
          }
          return {
            ok: false, erreur: 'nombre-colorie',
            message: `Vous avez colorié ${colories.length} ${pluriel(colories.length, 'part')}. Est-ce bien ce qui est demandé ?`
          };
        },
        aide() {
          numeros = true;
          dessiner();
          return [`J'ai numéroté les parts. Il faut en colorier ${enLettres(ex.cible)}, ni plus ni moins.`];
        },
        reussite() { fini = true; dessiner(); return ex.apres || null; },
        solution() {
          fini = true;
          colories = Array.from({ length: ex.cible }, (_, i) => i);
          dessiner();
          return [`Il fallait colorier ${enLettres(ex.cible)} ${pluriel(ex.cible, 'part')} sur ${enLettres(n)}. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
