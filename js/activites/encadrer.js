// Activité « encadrer » : encadrer un nombre décimal entre deux nombres entiers, deux dixièmes ou deux centièmes
// qui se suivent. Avec la droite, l'élève clique d'abord sur les deux grandes graduations qui entourent le point.
// Exercice : { type: 'encadrer', nombre: '3,47', precision: 1 | 10 | 100, droite (vrai : seulement si le nombre a
//              un chiffre de plus que la précision), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, melanger, hasard } = D6.outils;
  const L = 640, M = 30, Y = 70;
  const RANGS = {
    1: { pluriel: 'nombres entiers', un: 'une unité', rang: 'unités' },
    10: { pluriel: 'dixièmes', un: 'un dixième', rang: 'dixièmes' },
    100: { pluriel: 'centièmes', un: 'un centième', rang: 'centièmes' }
  };

  D6.ajouterActivite('encadrer', {
    erreurs: {
      'encadrement': 'Se trompe en encadrant un nombre décimal',
      'encadrement-rang': 'Encadre un nombre décimal, mais pas au rang demandé'
    },

    creer(zone, ex) {
      const p = ex.precision, R = RANGS[p];
      const [k, P] = D6.decimaux.fraction(ex.nombre);
      const D = Math.max(P, 10 * p);             // on compte en 1/D
      const X = k * (D / P);
      const pas = D / p;
      const lo = Math.floor(X / pas) * pas, hi = lo + pas;
      const t = v => D6.decimaux.valeurTexte(0, v, D);
      const avecDroite = ex.droite && D === 10 * p;
      const S = lo - hasard(0, Math.min(2, lo / pas)) * pas;   // début de la droite (en 1/D)
      let choisis = [], numeros = false, fini = false;

      const support = el('div', { class: 'support-bande' });
      if (avecDroite) zone.appendChild(support);

      function dessiner() {
        if (!avecDroite) return;
        const u = (L - 2 * M) / 30, x = j => M + j * u;
        const racine = svg('svg', { viewBox: `0 0 ${L} 130`, class: 'droite loupe', role: 'group', 'aria-label': 'Droite graduée' });
        racine.appendChild(svg('line', { x1: x(0) - 8, x2: x(30) + 8, y1: Y, y2: Y, class: 'axe' }));
        for (let j = 0; j <= 30; j++) {
          const grand = j % 10 === 0;
          racine.appendChild(svg('line', { x1: x(j), x2: x(j), y1: Y - (grand ? 14 : 8), y2: Y + (grand ? 14 : 8), class: grand ? 'grad grad-entier' : 'grad' }));
          if (grand && (j === 0 || numeros)) racine.appendChild(svg('text', { x: x(j), y: Y + 38, class: 'marque', 'text-anchor': 'middle' }, t(S + j)));
        }
        racine.appendChild(svg('circle', { cx: x(X - S), cy: Y, r: 7, class: 'point point-a-lire' }));
        racine.appendChild(svg('text', { x: x(X - S), y: Y - 22, class: 'nom-point', 'text-anchor': 'middle' }, ex.nombre));
        choisis.forEach(j => racine.appendChild(svg('circle', { cx: x(j), cy: Y, r: 9, class: 'point' })));
        if (!fini) {
          [0, 10, 20, 30].forEach(j => {
            const r = svg('rect', { x: x(j) - u * 2, y: Y - 30, width: u * 4, height: 60, class: 'cible-grad', tabindex: 0, role: 'button', 'aria-label': `Grande graduation ${j / 10 + 1}` });
            const agir = () => {
              choisis = choisis.includes(j) ? choisis.filter(c => c !== j) : choisis.concat(j).slice(-2);
              dessiner();
            };
            r.addEventListener('click', agir);
            r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agir(); } });
            racine.appendChild(r);
          });
        }
        vider(support).appendChild(racine);
      }
      dessiner();
      if (avecDroite) zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Cliquez sur les deux grandes graduations qui entourent le point, puis complétez :' }));

      const eG = el('button', { type: 'button', class: 'emplacement emplacement-large', 'aria-label': 'nombre de gauche' });
      const eD = el('button', { type: 'button', class: 'emplacement emplacement-large', 'aria-label': 'nombre de droite' });
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [eG, ' < ', el('span', { class: 'nombre-decimal', text: ex.nombre }), ' < ', eD]));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(reserve);
      const candidats = [lo, hi, lo - pas, hi + pas];
      if (p < 100 && D >= 10 * p * 10) candidats.push(X - (X % (pas / 10)), X - (X % (pas / 10)) + pas / 10);   // un rang trop fin
      if (p > 1) { const g = Math.floor(X / (pas * 10)) * pas * 10; candidats.push(g, g + pas * 10); }   // un rang trop gros
      const valeurs = melanger([...new Set(candidats.filter(v => v >= 0 && v !== X))]);
      const place = D6.placement({ reserve, emplacements: [eG, eD], infini: false, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => t(v) })) });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      const bilan = () => `${t(lo)} < ${ex.nombre} < ${t(hi)} : ce sont deux ${R.pluriel} qui se suivent.`;

      return {
        verifier() {
          if (avecDroite) {
            if (choisis.length < 2) return { vide: true, message: 'Cliquez sur les deux grandes graduations qui entourent le point.' };
            const c = choisis.slice().sort((a, b) => a - b);
            if (c[0] !== lo - S || c[1] !== hi - S) return { ok: false, erreur: 'encadrement', message: 'Les deux graduations doivent se suivre, une de chaque côté du point.' };
          }
          const g = val(eG), d = val(eD);
          if (g === null || d === null) return { vide: true, message: 'Placez un nombre de chaque côté.' };
          if (g === lo && d === hi) return { ok: true };
          if (g === hi && d === lo) return { ok: false, erreur: 'encadrement', message: 'Le plus petit nombre s\'écrit à gauche, avant le signe <.' };
          if (g < X && d > X && d - g !== pas) return { ok: false, erreur: 'encadrement-rang', message: `Ces nombres encadrent bien ${ex.nombre}, mais on cherche deux ${R.pluriel} qui se suivent.` };
          return { ok: false, erreur: 'encadrement', message: `Vérifiez : ${ex.nombre} doit être plus grand que le nombre de gauche et plus petit que celui de droite.` };
        },
        aide() {
          numeros = true;
          dessiner();
          return [`${avecDroite ? 'J\'ai écrit les nombres des grandes graduations. ' : ''}Gardez les chiffres de ${ex.nombre} jusqu'au rang des ${R.rang} : c'est le nombre de gauche. Celui de droite a ${R.un} de plus.`];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || [bilan()]; },
        solution() {
          choisis = [lo - S, hi - S];
          place.poser(eG, String(lo)); place.poser(eD, String(hi)); place.bloquer();
          fini = true; numeros = true;
          dessiner();
          return [`On garde les chiffres jusqu'au rang des ${R.rang} : ${t(lo)}, puis on ajoute ${R.un} : ${t(hi)}. ${bilan()} `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
