// Activité « carre » : le grand carré, qui représente l'unité, partagé en 10 bandes puis en 100 petits carrés.
// Trois modes :
//   decouper : couper le carré en 10 bandes, puis chaque bande en 10 ; { type: 'carre', mode: 'decouper', consigne }
//   colorier : colorier k centièmes (case par case, en glissant, ou avec les boutons « une bande » et « une case ») ;
//              { type: 'carre', mode: 'colorier', cible: k, egalite: [a, 10] (facultatif : écrire a/10 = ?/100), consigne }
//   lire : écrire la fraction coloriée ; { type: 'carre', mode: 'lire', bandes, cases, consigne }
//   decomposer : écrire k/100 = a/10 + b/100 ; { type: 'carre', mode: 'decomposer', bandes, cases, consigne }
// Les cases sont numérotées colonne par colonne : la case i est dans la bande Math.floor(i / 10).
'use strict';
(function (D6) {
  const { el, svg, vider, melanger, pluriel, enLettres } = D6.outils;
  const C = 28, M = 6;

  const fracTrous = (a, b) => el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, a), el('span', { class: 'frac-den' }, b)]);
  const emplacement = libelle => el('button', { type: 'button', class: 'emplacement', 'aria-label': libelle });
  const etiquettes = valeurs => melanger([...new Set(valeurs.filter(v => v > 0))]).map(v => ({ valeur: String(v), contenu: () => String(v) }));

  D6.ajouterActivite('carre', {
    erreurs: {
      'compte-carres': 'Compte mal les cases du grand carré',
      'centieme-dixieme': 'Confond dixième et centième',
      'inversion': 'Inverse le numérateur et le dénominateur'
    },

    creer(zone, ex) {
      const mode = ex.mode || 'colorier';
      const figee = mode === 'lire' || mode === 'decomposer';
      let colories = new Set(figee
        ? Array.from({ length: ex.bandes * 10 + ex.cases }, (_, i) => i)
        : []);
      let decoupe = mode === 'decouper' ? 0 : 2;
      let fini = false;
      let numeros = false;

      const support = el('div', { class: 'support-carre' });
      zone.appendChild(support);

      // Dessin du carré : 0 = entier, 1 = 10 bandes, 2 = 100 petits carrés
      function dessiner() {
        const taille = 10 * C + 2 * M;
        const racine = svg('svg', { viewBox: `0 0 ${taille} ${taille}`, class: 'grand-carre' + (mode === 'colorier' && !fini ? ' peignable' : ''), role: 'img',
          'aria-label': `Grand carré ${decoupe === 0 ? 'entier' : decoupe === 1 ? 'coupé en 10 bandes' : 'coupé en 100 petits carrés'}, ${colories.size} ${pluriel(colories.size, 'case coloriée', 'cases coloriées')}.` });
        for (let i = 0; i < 100; i++) {
          const col = Math.floor(i / 10), lig = i % 10;
          racine.appendChild(svg('rect', { x: M + col * C, y: M + lig * C, width: C, height: C, class: 'case' + (colories.has(i) ? ' coloriee' : ''), 'data-i': i }));
          if (numeros && colories.has(i)) {
            racine.appendChild(svg('text', { x: M + col * C + C / 2, y: M + lig * C + C / 2 + 5, class: 'case-numero', 'text-anchor': 'middle' }, String([...colories].sort((a, b) => a - b).indexOf(i) + 1)));
          }
        }
        if (decoupe >= 2) for (let k = 1; k < 10; k++) racine.appendChild(svg('line', { x1: M, x2: M + 10 * C, y1: M + k * C, y2: M + k * C, class: 'trait-fin' }));
        if (decoupe >= 1) for (let k = 1; k < 10; k++) racine.appendChild(svg('line', { x1: M + k * C, x2: M + k * C, y1: M, y2: M + 10 * C, class: 'trait-bande' }));
        racine.appendChild(svg('rect', { x: M, y: M, width: 10 * C, height: 10 * C, class: 'contour' }));
        vider(support).appendChild(racine);
        if (info) info.textContent = mode === 'colorier' && numeros ? `${colories.size} ${pluriel(colories.size, 'case coloriée', 'cases coloriées')}` : '';
      }

      // Colorier en glissant : la première case touchée décide si l'on colorie ou si l'on efface
      let peinture = null;
      function caseSous(ev) {
        const n = document.elementFromPoint(ev.clientX, ev.clientY);
        return n && n.dataset && n.dataset.i !== undefined ? Number(n.dataset.i) : null;
      }
      function peindre(i) {
        if (i === null || fini) return;
        const avant = colories.has(i);
        if (peinture && !avant) colories.add(i);
        if (!peinture && avant) colories.delete(i);
        if (avant !== colories.has(i)) dessiner();
      }
      let info = null;
      const lignes = [];
      if (mode === 'colorier') {
        support.addEventListener('pointerdown', ev => {
          const i = caseSous(ev);
          if (i === null || fini) return;
          ev.preventDefault();
          peinture = !colories.has(i);
          peindre(i);
        });
        support.addEventListener('pointermove', ev => { if (peinture !== null && ev.buttons) peindre(caseSous(ev)); });
        document.addEventListener('pointerup', () => { peinture = null; });
        const ajouterBande = el('button', { type: 'button', class: 'btn btn-discret', text: 'Colorier une bande' });
        const ajouterCase = el('button', { type: 'button', class: 'btn btn-discret', text: 'Colorier une case' });
        const effacer = el('button', { type: 'button', class: 'btn btn-discret', text: 'Tout effacer' });
        const prochaine = () => { for (let i = 0; i < 100; i++) if (!colories.has(i)) return i; return null; };
        ajouterCase.addEventListener('click', () => { const i = prochaine(); if (!fini && i !== null) { colories.add(i); dessiner(); } });
        ajouterBande.addEventListener('click', () => {
          if (fini) return;
          const col = [...Array(10).keys()].find(c => [...Array(10).keys()].every(l => !colories.has(c * 10 + l)));
          if (col !== undefined) { for (let l = 0; l < 10; l++) colories.add(col * 10 + l); dessiner(); }
        });
        effacer.addEventListener('click', () => { if (!fini) { colories = new Set(); dessiner(); } });
        info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
        zone.appendChild(el('div', { class: 'ligne-manip' }, [ajouterBande, ajouterCase, effacer]));
        zone.appendChild(el('div', { class: 'ligne-manip' }, [info]));
        lignes.push(ajouterBande, ajouterCase, effacer);
      }

      // Découper : deux boutons, l'un après l'autre
      let boutonsDecoupe = [];
      if (mode === 'decouper') {
        const b1 = el('button', { type: 'button', class: 'btn', text: 'Couper en 10 bandes' });
        const b2 = el('button', { type: 'button', class: 'btn', text: 'Couper chaque bande en 10' });
        b1.addEventListener('click', () => { if (!fini && decoupe === 0) { decoupe = 1; dessiner(); majBoutons(); } });
        b2.addEventListener('click', () => { if (!fini && decoupe === 1) { decoupe = 2; dessiner(); majBoutons(); } });
        boutonsDecoupe = [b1, b2];
        zone.appendChild(el('div', { class: 'ligne-manip' }, boutonsDecoupe));
      }
      function majBoutons() {
        if (boutonsDecoupe.length) { boutonsDecoupe[0].disabled = fini || decoupe !== 0; boutonsDecoupe[1].disabled = fini || decoupe !== 1; }
        lignes.forEach(b => { b.disabled = fini; });
      }
      dessiner();
      majBoutons();

      // Phrases à compléter
      const cases = [];
      let attendus = [];
      let valeurs = [];
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      if (mode === 'decouper') {
        const eNb = emplacement('nombre de petits carrés'), eNum = emplacement('numérateur'), eDen = emplacement('dénominateur');
        zone.appendChild(el('p', { class: 'phrase-trous' }, ['Le grand carré est partagé en ', eNb, ' petits carrés égaux.']));
        zone.appendChild(el('p', { class: 'phrase-trous' }, ['Un petit carré, c\'est ', fracTrous(eNum, eDen), ' du grand carré.']));
        cases.push(eNb, eNum, eDen); attendus = [100, 1, 100]; valeurs = [100, 1, 10, 20];
      } else if (mode === 'decomposer') {
        const k = colories.size;
        const eA = emplacement('nombre de dixièmes'), eB = emplacement('nombre de centièmes');
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [D6.outils.fractionEl(k, 100), ' = ', fracTrous(eA, el('span', { text: '10' })), ' + ', fracTrous(eB, el('span', { text: '100' }))]));
        cases.push(eA, eB); attendus = [ex.bandes, ex.cases]; valeurs = [ex.bandes, ex.cases, k, ex.bandes * 10, 10];
      } else if (mode === 'lire') {
        const k = colories.size;
        const eNum = emplacement('numérateur'), eDen = emplacement('dénominateur');
        zone.appendChild(el('p', { class: 'phrase-trous' }, ['La partie coloriée représente ', fracTrous(eNum, eDen), ' du grand carré.']));
        cases.push(eNum, eDen); attendus = [k, 100]; valeurs = [k, 100, 10, ex.bandes + ex.cases, k + 10];
      } else if (ex.egalite) {
        const eNum = emplacement('numérateur'), eDen = emplacement('dénominateur');
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [D6.outils.fractionEl(ex.egalite[0], ex.egalite[1]), ' = ', fracTrous(eNum, eDen)]));
        cases.push(eNum, eDen); attendus = [ex.cible, 100]; valeurs = [ex.cible, 100, ex.egalite[0], 10];
      }
      let place = null;
      if (cases.length) {
        zone.appendChild(reserve);
        place = D6.placement({ reserve, emplacements: cases, infini: true, etiquettes: etiquettes(valeurs) });
      }
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      function verifierPhrases() {
        if (cases.some(e => val(e) === null)) return { vide: true, message: 'Complétez toutes les cases.' };
        const v = cases.map(val);
        if (v.every((x, i) => x === attendus[i])) return { ok: true };
        if (mode === 'decomposer') {
          if (v[0] === ex.bandes * 10) return { ok: false, erreur: 'centieme-dixieme', message: 'Une bande, c\'est un dixième : comptez les bandes, pas leurs petits carrés.' };
          if (v[0] !== ex.bandes) return { ok: false, erreur: 'compte-carres', message: 'Combien de bandes entières sont coloriées ? Ce sont les dixièmes.' };
          return { ok: false, erreur: 'compte-carres', message: 'Combien de petits carrés restent en dehors des bandes entières ? Ce sont les centièmes.' };
        }
        const [num, den] = v.slice(-2);
        if (num === attendus[attendus.length - 1] && den === attendus[attendus.length - 2]) return { ok: false, erreur: 'inversion', message: 'Les deux nombres sont bons, mais ils ne sont pas à la bonne place.' };
        if (den === 10) return { ok: false, erreur: 'centieme-dixieme', message: 'Le grand carré est partagé en 100 petits carrés, pas en 10 : le nombre du bas est donc 100.' };
        if (mode === 'lire' && num === ex.bandes + ex.cases) return { ok: false, erreur: 'compte-carres', message: 'Une bande entière contient 10 petits carrés : comptez-les tous.' };
        return { ok: false, erreur: 'compte-carres', message: 'Comptez encore les petits carrés.' };
      }

      return {
        verifier() {
          if (mode === 'decouper' && decoupe < 2) return { vide: true, message: 'Coupez d\'abord le grand carré avec les deux boutons.' };
          if (mode === 'colorier') {
            if (!colories.size) return { vide: true, message: 'Coloriez des cases : cliquez dessus, ou glissez la souris.' };
            if (colories.size !== ex.cible) {
              if (ex.egalite && colories.size === ex.egalite[0]) {
                return { ok: false, erreur: 'centieme-dixieme', message: `Vous avez colorié ${colories.size} petits carrés, mais il faut ${enLettres(ex.egalite[0])} dixièmes : ce sont des bandes entières.` };
              }
              return { ok: false, erreur: 'compte-carres', message: 'Ce n\'est pas le bon nombre de cases. Comptez par bandes de 10, puis les cases seules.' };
            }
          }
          return cases.length ? verifierPhrases() : { ok: true };
        },
        aide() {
          numeros = true;
          dessiner();
          if (mode === 'decouper') return ['Il y a 10 bandes, et chaque bande a 10 petits carrés.'];
          return ['J\'ai numéroté les cases coloriées. Une bande entière contient 10 petits carrés.'];
        },
        reussite() { fini = true; if (place) place.bloquer(); majBoutons(); dessiner(); return ex.apres || null; },
        solution() {
          decoupe = 2;
          if (mode === 'colorier') colories = new Set(Array.from({ length: ex.cible }, (_, i) => i));
          if (place) { cases.forEach((e, i) => place.poser(e, attendus[i])); place.bloquer(); }
          fini = true;
          numeros = mode !== 'decouper';
          majBoutons();
          dessiner();
          const k = mode === 'decouper' ? 1 : colories.size;
          if (mode === 'decomposer') {
            return [`${Math.floor(k / 10)} ${pluriel(Math.floor(k / 10), 'bande')}, ce sont ${Math.floor(k / 10)} dixièmes, et ${k % 10} petits carrés, ce sont ${k % 10} centièmes : `, { f: [k, 100] }, ' = ', { f: [Math.floor(k / 10), 10] }, ' + ', { f: [k % 10, 100] }, '. '].concat(ex.apres || []);
          }
          const b = Math.floor(k / 10), c = k % 10;
          const detail = mode === 'decouper' ? ['10 bandes de 10 petits carrés : 100 petits carrés. Un petit carré, c\'est ', { f: [1, 100] }, '. ']
            : [`${b} ${pluriel(b, 'bande')} de 10 et ${c} ${pluriel(c, 'case')} : ${k} petits carrés, c'est `, { f: [k, 100] }, '. '];
          return detail.concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
