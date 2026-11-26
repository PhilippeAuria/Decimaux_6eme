// Activité « mur » : le mur des fractions. Une rangée par partage de l'unité (demis, tiers, quarts...).
// La fraction cible est coloriée sur sa rangée ; l'élève colorie, dans chaque autre rangée où c'est possible,
// la même longueur. Les rangées où c'est impossible restent vides.
// Exercice : { type: 'mur', cible: [k, n], rangees: [2, 3, 4, 6, 8], consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, nomFraction } = D6.outils;
  const X0 = 74, LARG = 512, H = 38, ECART = 8;

  D6.ajouterActivite('mur', {
    erreurs: { 'fraction-egale': 'Ne reconnaît pas ou ne trouve pas une fraction égale' },

    creer(zone, ex) {
      const [k, n] = ex.cible;
      const rangees = ex.rangees;
      const colories = rangees.map(d => (d === n ? Array.from({ length: k }, (_, j) => j) : []));
      const possible = d => (k * d) % n === 0;
      const attendu = d => (possible(d) ? k * d / n : 0);
      let regle = false;
      let fini = false;
      let fausses = [];

      const support = el('div', { class: 'support-bande' });
      zone.appendChild(support);

      function basculer(r, j) {
        if (fini || rangees[r] === n) return;
        colories[r] = colories[r].includes(j) ? colories[r].filter(c => c !== j) : colories[r].concat([j]);
        fausses = [];
        dessiner();
      }

      function dessiner() {
        const hauteur = rangees.length * (H + ECART) + 6;
        const racine = svg('svg', { viewBox: `0 0 600 ${hauteur}`, class: 'mur', role: 'group', 'aria-label': 'Mur des fractions' });
        rangees.forEach((d, r) => {
          const y = 3 + r * (H + ECART);
          const w = LARG / d;
          // Légende : 1, puis la fraction d'une brique, écrite avec une barre horizontale
          const xl = X0 - 22;
          racine.appendChild(d === 1
            ? svg('text', { x: xl, y: y + H / 2 + 7, class: 'mur-legende', 'text-anchor': 'middle' }, '1')
            : svg('g', { class: 'mur-legende' }, [
              svg('text', { x: xl, y: y + 15, 'text-anchor': 'middle' }, '1'),
              svg('line', { x1: xl - 10, x2: xl + 10, y1: y + 19, y2: y + 19 }),
              svg('text', { x: xl, y: y + 35, 'text-anchor': 'middle' }, String(d))
            ]));
          for (let j = 0; j < d; j++) {
            const brique = svg('rect', {
              x: X0 + j * w, y, width: w, height: H, rx: 3,
              class: 'brique' + (colories[r].includes(j) ? ' coloriee' : '') + (d === n ? ' reference' : '') + (fausses.includes(r) ? ' fausse' : ''),
              tabindex: d === n || fini ? -1 : 0, role: 'button',
              'aria-label': `Rangée des ${d === 2 ? 'demis' : nomFraction(2, d).split(' ').pop()}, brique ${j + 1}`
            });
            if (d !== n && !fini) {
              brique.addEventListener('click', () => basculer(r, j));
              brique.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); basculer(r, j); } });
            }
            racine.appendChild(brique);
          }
        });
        if (regle) {
          const x = X0 + LARG * k / n;
          racine.appendChild(svg('line', { x1: x, x2: x, y1: 0, y2: hauteur, class: 'mur-regle' }));
        }
        vider(support).appendChild(racine);
      }
      dessiner();

      const nomRangee = d => (d === 2 ? 'demis' : nomFraction(2, d).split(' ').pop());

      return {
        verifier() {
          if (rangees.every((d, r) => d === n || !colories[r].length)) return { vide: true, message: 'Cliquez sur les briques pour les colorier.' };
          fausses = rangees.map((d, r) => r).filter(r => rangees[r] !== n && (colories[r].length !== attendu(rangees[r]) ||
            colories[r].some(j => j >= attendu(rangees[r]))));
          dessiner();
          if (!fausses.length) return { ok: true };
          const d = rangees[fausses[0]];
          const message = possible(d)
            ? `Rangée des ${nomRangee(d)} : la partie coloriée doit commencer à gauche et avoir la même longueur que ${nomFraction(k, n)}.`
            : `Rangée des ${nomRangee(d)} : aucune longueur ne tombe pile sur ${nomFraction(k, n)}. Laissez-la vide.`;
          return { ok: false, erreur: 'fraction-egale', message };
        },
        aide() {
          regle = true;
          dessiner();
          return ['J\'ai tracé un trait au bout de ', { f: [k, n] }, ' : dans chaque rangée, la partie coloriée doit s\'arrêter pile sur ce trait.'];
        },
        reussite() { fini = true; regle = true; dessiner(); return ex.apres || null; },
        solution() {
          rangees.forEach((d, r) => { colories[r] = Array.from({ length: attendu(d) }, (_, j) => j); });
          fini = true;
          regle = true;
          fausses = [];
          dessiner();
          const egales = rangees.filter(d => d !== n && possible(d));
          return [{ f: [k, n] }].concat(egales.flatMap(d => [' = ', { f: [attendu(d), d] }]), ['. '], ex.apres || []);
        }
      };
    }
  });
})(window.D6);
