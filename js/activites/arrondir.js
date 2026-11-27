// Activité « arrondir » : trouver l'arrondi d'un nombre décimal à l'unité, au dixième ou au centième.
// Avec la droite, l'élève clique d'abord sur la grande graduation la plus proche du point, puis écrit l'arrondi.
// Au milieu exact (2,35 au dixième), on arrondit au-dessus.
// Exercice : { type: 'arrondir', nombre: '3,47', precision: 1 | 10 | 100, droite (vrai : seulement si le nombre a
//              un chiffre de plus que la précision), unite (' €', facultatif), affiche ('12,80' : écriture montrée),
//              au ("à l'euro" : remplace « à l'unité »), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, melanger, hasard, pluriel } = D6.outils;
  const L = 640, M = 30, Y = 70;
  const RANGS = {
    1: { au: 'à l\'unité', rang: 'unités' },
    10: { au: 'au dixième', rang: 'dixièmes' },
    100: { au: 'au centième', rang: 'centièmes' }
  };

  D6.ajouterActivite('arrondir', {
    erreurs: {
      'arrondi': 'Se trompe en arrondissant un nombre décimal',
      'arrondi-troncature': 'Coupe le nombre au lieu de l\'arrondir (ne regarde pas le chiffre suivant)',
      'arrondi-cinq': 'Ne sait pas arrondir quand le chiffre suivant est 5',
      'arrondi-rang': 'Arrondit au mauvais rang'
    },

    creer(zone, ex) {
      const p = ex.precision, R = Object.assign({}, RANGS[ex.precision], ex.au ? { au: ex.au } : {});
      const affiche = ex.affiche || ex.nombre;
      const unite = ex.unite || '';
      const [k, P] = D6.decimaux.fraction(ex.nombre);
      const D = Math.max(P, 10 * p);             // on compte en 1/D
      const X = k * (D / P);
      const pas = D / p;
      const lo = Math.floor(X / pas) * pas, hi = lo + pas;
      const reste = X - lo;
      const milieu = reste * 2 === pas;
      const bon = reste * 2 >= pas ? hi : lo;
      const suivant = Math.floor(reste / (pas / 10));   // chiffre juste après le rang demandé
      const t = v => D6.decimaux.valeurTexte(0, v, D);
      const avecDroite = ex.droite && D === 10 * p;
      const S = lo - hasard(0, Math.min(2, lo / pas)) * pas;
      let choisi = null, fini = false;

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
          if (grand) racine.appendChild(svg('text', { x: x(j), y: Y + 38, class: 'marque', 'text-anchor': 'middle' }, t(S + j)));
        }
        racine.appendChild(svg('circle', { cx: x(X - S), cy: Y, r: 7, class: 'point point-a-lire' }));
        racine.appendChild(svg('text', { x: x(X - S), y: Y - 22, class: 'nom-point', 'text-anchor': 'middle' }, affiche));
        if (choisi !== null) racine.appendChild(svg('circle', { cx: x(choisi), cy: Y, r: 9, class: 'point' }));
        if (!fini) {
          [0, 10, 20, 30].forEach(j => {
            const r = svg('rect', { x: x(j) - u * 2, y: Y - 30, width: u * 4, height: 60, class: 'cible-grad', tabindex: 0, role: 'button', 'aria-label': `Graduation ${t(S + j)}` });
            const agir = () => { choisi = j; dessiner(); };
            r.addEventListener('click', agir);
            r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agir(); } });
            racine.appendChild(r);
          });
        }
        vider(support).appendChild(racine);
      }
      dessiner();
      if (avecDroite) zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Cliquez sur la grande graduation la plus proche du point, puis complétez :' }));

      const eA = el('button', { type: 'button', class: 'emplacement emplacement-large', 'aria-label': 'arrondi' });
      zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [`L'arrondi de ${affiche}${unite} ${R.au} est `, eA, `${unite}.`]));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(reserve);
      const candidats = [lo, hi, bon === hi ? hi + pas : lo - pas];
      if (D >= 100 * p) candidats.push(X - (X % (pas / 10)));                                   // coupé un rang trop loin
      if (p > 1) candidats.push(Math.floor((X + pas * 5) / (pas * 10)) * pas * 10);            // arrondi un rang trop tôt
      const valeurs = melanger([...new Set(candidats.filter(v => v >= 0 && v !== X))]);
      const place = D6.placement({ reserve, emplacements: [eA], infini: false, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => t(v) })) });

      const conseil = () => `Le chiffre juste après le rang des ${R.rang} est ${suivant} : ${suivant >= 5 ? '5 ou plus, on arrondit au-dessus' : 'moins de 5, on arrondit au-dessous'}.`;
      const bilan = () => (milieu
        ? `${affiche} est exactement au milieu entre ${t(lo)} et ${t(hi)} : dans ce cas, on arrondit au-dessus. L'arrondi ${R.au} est ${t(bon)}${unite}.`
        : `${affiche} est plus près de ${t(bon)} que de ${t(bon === hi ? lo : hi)} : son arrondi ${R.au} est ${t(bon)}${unite}.`);

      return {
        verifier() {
          if (avecDroite) {
            if (choisi === null) return { vide: true, message: 'Cliquez sur la grande graduation la plus proche du point.' };
            if (choisi !== bon - S) {
              if (milieu) return { ok: false, erreur: 'arrondi-cinq', message: 'Le point est exactement au milieu. Dans ce cas, on choisit la graduation du dessus.' };
              return { ok: false, erreur: 'arrondi', message: 'Comptez les petites graduations entre le point et chacune des deux grandes graduations qui l\'entourent.' };
            }
          }
          const v = place.valeur(eA) === null ? null : Number(place.valeur(eA));
          if (v === null) return { vide: true, message: 'Placez un nombre.' };
          if (v === bon) return { ok: true };
          if (v === lo && milieu) return { ok: false, erreur: 'arrondi-cinq', message: `Le chiffre après le rang des ${R.rang} est 5 : dans ce cas, on arrondit au-dessus.` };
          if (v === lo) return { ok: false, erreur: 'arrondi-troncature', message: `Vous avez gardé les chiffres jusqu'aux ${R.rang}, sans regarder le chiffre suivant. Regardez-le : est-il plus petit que 5 ?` };
          if (v === hi) return { ok: false, erreur: 'arrondi', message: `Regardez le chiffre juste après le rang des ${R.rang} : est-il plus petit que 5 ?` };
          return { ok: false, erreur: 'arrondi-rang', message: `Ce nombre n'est pas un arrondi ${R.au}. Il faut garder les chiffres jusqu'aux ${R.rang}.` };
        },
        aide() {
          const distance = avecDroite ? `Le point est à ${reste} ${pluriel(reste, 'petite graduation', 'petites graduations')} de ${t(lo)} et à ${pas - reste} de ${t(hi)}. ` : '';
          return [distance + conseil()];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || [bilan()]; },
        solution() {
          choisi = bon - S;
          place.poser(eA, String(bon)); place.bloquer();
          fini = true;
          dessiner();
          return [`${conseil()} ${bilan()} `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
