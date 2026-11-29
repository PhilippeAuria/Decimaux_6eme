// Activité « colorier » : la bande est déjà partagée, l'élève clique sur les parts pour les colorier.
// Exercice : { type: 'colorier', parts, cible, objet, consigne, apres }
// Plusieurs unités (fractions plus grandes que 1) :
//   unites : nombre de bandes affichées dès le départ ;
//   ajouter: true : une seule bande au départ, l'élève en prend d'autres avec un bouton
//   (unitesMax au plus, texteAjouter pour le libellé du bouton).
'use strict';
(function (D6) {
  const { el, vider, pluriel, enLettres } = D6.outils;

  D6.ajouterActivite('colorier', {
    erreurs: {
      'nombre-colorie': 'Ne colorie pas le bon nombre de parts',
      'complement-colorie': 'Colorie les parts qui restent au lieu des parts demandées',
      'fraction-pas-plus-que-1': 'Pense qu\'une fraction ne peut pas dépasser une unité'
    },

    creer(zone, ex) {
      const n = ex.parts;
      const unitesMax = ex.ajouter ? (ex.unitesMax || 3) : (ex.unites || 1);
      let unites = ex.ajouter ? 1 : unitesMax;
      let colories = [];
      let numeros = false;
      let fini = false;

      const support = el('div', { class: 'support-bande' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const boutonAjouter = ex.ajouter
        ? el('button', { type: 'button', class: 'btn btn-discret', text: ex.texteAjouter || 'Prendre une autre bande' })
        : null;
      if (boutonAjouter) {
        boutonAjouter.addEventListener('click', () => {
          if (fini || unites >= unitesMax) return;
          unites += 1;
          dessiner();
        });
      }
      // Rendre la dernière bande : pour corriger une bande prise en trop (ses parts coloriées sont effacées)
      const boutonRendre = ex.ajouter
        ? el('button', { type: 'button', class: 'btn btn-discret', text: 'Rendre la dernière bande' })
        : null;
      if (boutonRendre) {
        boutonRendre.addEventListener('click', () => {
          if (fini || unites <= 1) return;
          unites -= 1;
          colories = colories.filter(c => c < unites * n);
          dessiner();
        });
      }
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info, boutonAjouter, boutonRendre]));

      function basculer(i) {
        if (fini) return;
        colories = colories.includes(i) ? colories.filter(c => c !== i) : colories.concat([i]);
        dessiner();
      }

      function dessiner() {
        vider(support).appendChild(D6.bande.figure({
          parts: n, unites, objet: ex.objet || 'bande', colories, numeros,
          surClicPart: fini ? null : basculer
        }));
        info.textContent = `${colories.length} ${pluriel(colories.length, 'part coloriée', 'parts coloriées')}`;
        if (boutonAjouter) boutonAjouter.disabled = fini || unites >= unitesMax;
        if (boutonRendre) boutonRendre.disabled = fini || unites <= 1;
      }
      dessiner();

      const toutColorie = () => colories.length === unites * n;

      return {
        verifier() {
          if (!colories.length) return { vide: true, message: 'Cliquez sur une part pour la colorier.' };
          if (colories.length === ex.cible) return { ok: true };
          if (toutColorie() && colories.length < ex.cible) {
            return {
              ok: false, erreur: 'fraction-pas-plus-que-1',
              message: `Toutes les parts sont coloriées, mais cela ne fait que ${colories.length} ${pluriel(colories.length, 'part')}. Relisez combien il en faut.`
            };
          }
          if (unites === 1 && colories.length === n - ex.cible && n - ex.cible !== ex.cible) {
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
          if (ex.cible <= n) return [`J'ai numéroté les parts. Il faut en colorier ${enLettres(ex.cible, true)}, ni plus ni moins.`];
          const suite = ex.ajouter ? ' Quand une unité est entièrement coloriée, on en prend une autre.' : '';
          return [`J'ai numéroté les parts. Chaque unité est partagée en ${enLettres(n)} parts égales, et il faut en colorier ${enLettres(ex.cible)}.${suite}`];
        },
        reussite() { fini = true; dessiner(); return ex.apres || null; },
        solution() {
          fini = true;
          unites = Math.max(unites, Math.ceil(ex.cible / n));
          colories = Array.from({ length: ex.cible }, (_, i) => i);
          dessiner();
          const entieres = Math.floor(ex.cible / n), reste = ex.cible % n;
          const detail = ex.cible > n
            ? `, c'est-à-dire ${enLettres(entieres, true)} ${pluriel(entieres, 'unité entière', 'unités entières')}` + (reste ? ` et encore ${enLettres(reste, true)} ${pluriel(reste, 'part')}` : '')
            : ` sur ${enLettres(n)}`;
          return [`Il fallait colorier ${enLettres(ex.cible, true)} ${pluriel(ex.cible, 'part')}${detail}. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
