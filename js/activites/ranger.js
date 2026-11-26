// Activité « ranger » : placer des fractions (ou des rubans) dans l'ordre, du plus petit au plus grand.
// Exercice : { type: 'ranger', fractions: [[k, n], ...] (toutes différentes), rubans (vrai : chaque étiquette est un
//              ruban dessiné à sa longueur, avec sa fraction), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, melanger, fractionEl, pluriel } = D6.outils;
  const F = D6.fractions;
  const LARGEUR_MAX = 220;   // pixels pour le ruban le plus long

  D6.ajouterActivite('ranger', {
    erreurs: { 'rangement': 'Se trompe dans un rangement de fractions' },

    creer(zone, ex) {
      const cle = f => f.join('/');
      const ordre = ex.fractions.slice().sort(F.comparer);
      const plusGrande = ordre[ordre.length - 1];
      const valeur = f => f[0] / f[1];

      function contenu(f) {
        if (!ex.rubans) return fractionEl(f[0], f[1]);
        const largeur = Math.round(LARGEUR_MAX * valeur(f) / valeur(plusGrande));
        const dessin = svg('svg', { viewBox: `0 0 ${largeur} 22`, class: 'ruban-etiquette', 'aria-hidden': 'true' },
          svg('rect', { x: 1, y: 1, width: largeur - 2, height: 20, rx: 4 }));
        dessin.style.width = largeur + 'px';
        return el('span', { class: 'etiquette-ruban' }, [dessin, fractionEl(f[0], f[1])]);
      }

      const cases = ordre.map((_, i) => el('button', { type: 'button', class: 'emplacement emplacement-large' + (ex.rubans ? ' emplacement-ruban' : ''), 'aria-label': `Place ${i + 1}` }));
      const ligne = el('div', { class: 'rangement' + (ex.rubans ? ' rangement-rubans' : '') });
      cases.forEach((c, i) => {
        if (i) ligne.appendChild(el('span', { class: 'signe-rangement', text: '<' }));
        ligne.appendChild(c);
      });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Du plus petit au plus grand :' }));
      zone.appendChild(ligne);
      const reserve = el('div', { class: 'reserve', 'aria-label': 'À ranger' });
      zone.appendChild(reserve);
      const place = D6.placement({
        reserve, emplacements: cases, infini: false,
        etiquettes: melanger(ex.fractions).map(f => ({ valeur: cle(f), contenu: () => contenu(f) })),
        surChange: () => cases.forEach(c => c.classList.remove('fausse'))
      });

      return {
        verifier() {
          if (cases.some(c => place.valeur(c) === null)) return { vide: true, message: 'Placez toutes les étiquettes.' };
          const fausses = cases.filter((c, i) => place.valeur(c) !== cle(ordre[i]));
          if (!fausses.length) return { ok: true };
          fausses.forEach(c => c.classList.add('fausse'));
          const inverse = cases.every((c, i) => place.valeur(c) === cle(ordre[ordre.length - 1 - i]));
          return {
            ok: false, erreur: 'rangement',
            message: inverse ? 'Vous avez rangé du plus grand au plus petit. Il faut commencer par le plus petit.'
              : `${fausses.length} ${pluriel(fausses.length, 'étiquette est mal placée', 'étiquettes sont mal placées')} (entourées en rouge).`
          };
        },
        aide() {
          const memeDen = ex.fractions.every(f => f[1] === ex.fractions[0][1]);
          const memeNum = ex.fractions.every(f => f[0] === ex.fractions[0][0]);
          if (memeDen) return ['Les dénominateurs sont les mêmes : les parts ont la même taille. Comparez les numérateurs.'];
          if (memeNum) return ['Les numérateurs sont les mêmes : la fraction qui a le plus petit dénominateur a les plus grosses parts.'];
          return ['Cherchez d\'abord les fractions plus petites que 1, puis celles qui sont plus grandes que 1.'];
        },
        reussite() { place.bloquer(); return ex.apres || null; },
        solution() {
          cases.forEach((c, i) => { c.classList.remove('fausse'); place.poser(c, cle(ordre[i])); });
          place.bloquer();
          return ordre.flatMap((f, i) => (i ? [' < ', F.segment(f)] : [F.segment(f)])).concat(['. '], ex.apres || []);
        }
      };
    }
  });
})(window.D6);
