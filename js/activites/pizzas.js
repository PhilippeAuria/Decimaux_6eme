// Activité « pizzas » : plusieurs pizzas à partager entre des enfants. L'élève choisit en combien de parts couper
// chaque pizza, donne les parts, puis écrit la part de chacun (3 pizzas pour 4 enfants : trois quarts de pizza).
// Exercice : { type: 'pizzas', pizzas, noms: [...], consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel, melanger } = D6.outils;
  const R = 54;

  function pizza(n, proprietaires) {
    const racine = svg('svg', { viewBox: '0 0 120 120', class: 'pizza', role: 'img',
      'aria-label': n ? `Pizza coupée en ${n} parts égales` : 'Pizza entière' });
    racine.appendChild(svg('circle', { cx: 60, cy: 60, r: R + 4, class: 'pizza-croute' }));
    if (!n) { racine.appendChild(svg('circle', { cx: 60, cy: 60, r: R, class: 'pizza-part' })); return racine; }
    for (let i = 0; i < n; i++) {
      const a1 = 2 * Math.PI * i / n - Math.PI / 2, a2 = 2 * Math.PI * (i + 1) / n - Math.PI / 2;
      const p = (a) => `${(60 + R * Math.cos(a)).toFixed(2)} ${(60 + R * Math.sin(a)).toFixed(2)}`;
      const d = n === 1 ? `M 60 ${60 - R} A ${R} ${R} 0 1 1 59.99 ${60 - R} Z`
        : `M 60 60 L ${p(a1)} A ${R} ${R} 0 ${a2 - a1 > Math.PI ? 1 : 0} 1 ${p(a2)} Z`;
      const part = svg('path', { d, class: 'pizza-part' });
      if (proprietaires[i] !== null) part.style.fill = D6.bande.COULEURS[proprietaires[i] % D6.bande.COULEURS.length];
      racine.appendChild(part);
    }
    return racine;
  }

  D6.dessinPizza = pizza;

  D6.ajouterActivite('pizzas', {
    erreurs: {
      'parts-inegales': 'Fait des parts qui ne sont pas égales',
      'fraction-quotient': 'Se trompe dans la part de chacun quand on partage plusieurs unités'
    },

    creer(zone, ex) {
      const P = ex.pizzas, E = ex.noms.length;
      let n = 0;                       // nombre de parts par pizza (0 : pas encore coupées)
      let proprietaires = [];          // pour chaque part (toutes pizzas à la suite) : l'enfant qui l'a, ou null
      let fini = false;

      const choixCoupe = el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Nombre de parts par pizza' });
      const boutonsCoupe = [2, 3, 4, 5, 6, 8].map(k => {
        const b = el('button', { type: 'button', class: 'choix-option', role: 'radio', 'aria-checked': 'false', text: `${k} parts` });
        b.addEventListener('click', () => { if (!fini) { n = k; proprietaires = Array(P * k).fill(null); dessiner(); } });
        return b;
      });
      boutonsCoupe.forEach(b => choixCoupe.appendChild(b));
      const lesPizzas = el('div', { class: 'pizzas' });
      const enfants = el('div', { class: 'assiettes' });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Couper chaque pizza en :' }));
      zone.appendChild(choixCoupe);
      zone.appendChild(lesPizzas);
      zone.appendChild(enfants);

      const compte = i => proprietaires.filter(x => x === i).length;

      function dessiner() {
        boutonsCoupe.forEach(b => {
          b.setAttribute('aria-checked', String(b.textContent === `${n} parts`));
          b.disabled = fini;
        });
        vider(lesPizzas);
        for (let p = 0; p < P; p++) lesPizzas.appendChild(pizza(n, n ? proprietaires.slice(p * n, (p + 1) * n) : []));
        vider(enfants);
        const libres = proprietaires.filter(x => x === null).length;
        ex.noms.forEach((nom, i) => {
          const donner = el('button', { type: 'button', class: 'btn btn-discret', text: 'Donner une part' });
          donner.disabled = fini || !n || !libres;
          donner.addEventListener('click', () => {
            const j = proprietaires.indexOf(null);
            if (!fini && j >= 0) { proprietaires[j] = i; dessiner(); }
          });
          const reprendre = el('button', { type: 'button', class: 'btn btn-discret', text: 'Reprendre' });
          reprendre.disabled = fini || !compte(i);
          reprendre.addEventListener('click', () => {
            const j = proprietaires.lastIndexOf(i);
            if (!fini && j >= 0) { proprietaires[j] = null; dessiner(); }
          });
          const titre = el('p', { class: 'assiette-nom', text: `${nom} : ${compte(i)} ${pluriel(compte(i), 'part')}` });
          titre.style.color = D6.bande.COULEURS[i % D6.bande.COULEURS.length];
          enfants.appendChild(el('div', { class: 'assiette' }, [titre, donner, reprendre]));
        });
      }
      dessiner();

      const eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
      const eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(el('p', { class: 'phrase-trous' }, ['Chaque enfant reçoit ',
        el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)]),
        ' de pizza.']));
      zone.appendChild(reserve);
      const valeurs = Array.from({ length: 12 }, (_, i) => i + 1);
      const place = D6.placement({ reserve, emplacements: [eNum, eDen], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      return {
        verifier() {
          if (!n) return { vide: true, message: 'Choisissez d\'abord en combien de parts couper chaque pizza.' };
          if (proprietaires.includes(null)) return { vide: true, message: 'Donnez toutes les parts.' };
          if (ex.noms.some((_, i) => compte(i) !== compte(0))) {
            return { ok: false, erreur: 'parts-inegales', message: 'Les enfants n\'ont pas tous le même nombre de parts. Essayez de couper les pizzas autrement.' };
          }
          const a = val(eNum), b = val(eDen);
          if (a === null || b === null) return { vide: true, message: 'Complétez la fraction.' };
          if (a * E === b * P) return { ok: true };
          if (b === P * n) return { ok: false, erreur: 'fraction-quotient', message: 'Le nombre du bas dit en combien de parts on a coupé une seule pizza.' };
          if (b !== n) return { ok: false, erreur: 'fraction-quotient', message: `Chaque pizza est coupée en ${n} parts : quel est le nombre du bas ?` };
          return { ok: false, erreur: 'fraction-quotient', message: 'Comptez les parts d\'un enfant : c\'est le nombre du haut.' };
        },
        aide() {
          return [`Il y a ${E} enfants : si chaque pizza est coupée en ${E} parts, chaque enfant peut recevoir une part de chaque pizza.`];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          n = E;
          proprietaires = Array.from({ length: P * E }, (_, j) => j % E);
          fini = true;
          place.poser(eNum, P);
          place.poser(eDen, E);
          place.bloquer();
          dessiner();
          return [`On coupe chaque pizza en ${E} parts, et chaque enfant reçoit une part de chaque pizza, soit ${P} parts : `, { f: [P, E] }, ' de pizza. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
