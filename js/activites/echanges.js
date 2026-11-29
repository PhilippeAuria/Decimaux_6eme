// Activité « echanges » : un plateau avec des unités (plaques), des dixièmes (barres) et des centièmes (petits carrés),
// ou avec des pièces de 1 euro, 10 centimes et 1 centime. On échange 1 contre 10 dans les deux sens.
// Exercice : { type: 'echanges', theme: 'carre' ou 'monnaie', depart: [unites, dixiemes, centiemes],
//              but: 'reduire' (le moins de pièces possible) ou { retirer: niveau (0, 1 ou 2), nombre },
//              ecrire: 'centiemes' ou 'dixiemes' (fraction à écrire à la fin), 'rangs', ou 'decimal' (nombre à virgule,
//              en euros pour la monnaie), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel, melanger } = D6.outils;
  const VALEUR = [100, 10, 1];          // en centièmes
  const NOMS = {
    carre: [['plaque', 'plaques'], ['barre', 'barres'], ['petit carré', 'petits carrés']],
    monnaie: [['pièce de 1 euro', 'pièces de 1 euro'], ['pièce de 10 centimes', 'pièces de 10 centimes'], ['pièce de 1 centime', 'pièces de 1 centime']]
  };
  const TEXTE_PIECE = ['1 €', '10 c', '1 c'];

  function dessinCarre(niveau) {
    if (niveau === 0) {
      const g = svg('svg', { viewBox: '0 0 64 64', class: 'piece-base plaque', 'aria-hidden': 'true' }, [svg('rect', { x: 2, y: 2, width: 60, height: 60, rx: 2 })]);
      for (let k = 1; k < 10; k++) {
        g.appendChild(svg('line', { x1: 2 + k * 6, x2: 2 + k * 6, y1: 2, y2: 62 }));
        g.appendChild(svg('line', { y1: 2 + k * 6, y2: 2 + k * 6, x1: 2, x2: 62 }));
      }
      return g;
    }
    if (niveau === 1) {
      const g = svg('svg', { viewBox: '0 0 10 64', class: 'piece-base barre', 'aria-hidden': 'true' }, [svg('rect', { x: 2, y: 2, width: 6, height: 60 })]);
      for (let k = 1; k < 10; k++) g.appendChild(svg('line', { x1: 2, x2: 8, y1: 2 + k * 6, y2: 2 + k * 6 }));
      return g;
    }
    return svg('svg', { viewBox: '0 0 10 10', class: 'piece-base petit', 'aria-hidden': 'true' }, [svg('rect', { x: 2, y: 2, width: 6, height: 6 })]);
  }
  function dessinPieceMonnaie(niveau) {
    const r = [21, 18, 14][niveau];
    return svg('svg', { viewBox: '0 0 46 46', class: 'piece niveau-' + niveau, 'aria-hidden': 'true' }, [
      svg('circle', { cx: 23, cy: 23, r: r + 1, class: 'piece-bord' }),
      svg('circle', { cx: 23, cy: 23, r: r - 4, class: 'piece-centre' }),
      svg('text', { x: 23, y: 27, 'text-anchor': 'middle', class: 'piece-texte' }, TEXTE_PIECE[niveau])
    ]);
  }

  D6.dessinPieceMonnaie = dessinPieceMonnaie;

  D6.ajouterActivite('echanges', {
    erreurs: {
      'echange': 'Ne fait pas les échanges entre unités, dixièmes et centièmes',
      'centieme-dixieme': 'Confond dixième et centième',
      'compte-carres': 'Compte mal les cases du grand carré'
    },

    creer(zone, ex) {
      const theme = ex.theme || 'carre';
      const noms = NOMS[theme];
      const dessin = theme === 'monnaie' ? dessinPieceMonnaie : dessinCarre;
      const n = ex.depart.slice();
      const retirer = typeof ex.but === 'object' ? { niveau: ex.but.retirer, nombre: ex.but.nombre } : null;
      let retires = 0;
      let fini = false;
      const total = () => n.reduce((s, c, i) => s + c * VALEUR[i], 0);
      const visibles = ex.niveaux || [0, 1, 2].filter(i => ex.depart[i] > 0 || i > ex.depart.findIndex(c => c > 0));

      const plateau = el('div', { class: 'plateau' });
      const boutons = el('div', { class: 'boutons-echanges' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      zone.appendChild(plateau);
      zone.appendChild(boutons);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info]));

      const actions = [];
      function action(texte, possible, faire) {
        const b = el('button', { type: 'button', class: 'btn btn-discret', text: texte });
        b.addEventListener('click', () => { if (!fini && possible()) { faire(); dessiner(); } });
        actions.push({ b, possible });
        boutons.appendChild(b);
      }
      visibles.forEach(i => {
        if (i < 2 && visibles.includes(i + 1)) {
          action(`Échanger 1 ${noms[i][0]} contre 10 ${noms[i + 1][1]}`, () => n[i] > 0, () => { n[i] -= 1; n[i + 1] += 10; });
          action(`Échanger 10 ${noms[i + 1][1]} contre 1 ${noms[i][0]}`, () => n[i + 1] >= 10, () => { n[i + 1] -= 10; n[i] += 1; });
        }
      });
      if (retirer) {
        const i = retirer.niveau;
        action(`Enlever 1 ${noms[i][0]}`, () => n[i] > 0 && retires < retirer.nombre, () => { n[i] -= 1; retires += 1; });
        // Remettre : pour corriger un retrait fait trop tôt (avant les échanges, par exemple)
        action(`Remettre 1 ${noms[i][0]}`, () => retires > 0, () => { n[i] += 1; retires -= 1; });
      }

      function dessiner() {
        vider(plateau);
        visibles.forEach(i => {
          const case_ = el('div', { class: 'case-plateau' }, [el('p', { class: 'legende-figure', text: `${n[i]} ${pluriel(n[i], noms[i][0], noms[i][1])}` })]);
          const pieces = el('div', { class: 'pieces-plateau niveau-' + i });
          for (let k = 0; k < n[i]; k++) pieces.appendChild(dessin(i));
          case_.appendChild(pieces);
          plateau.appendChild(case_);
        });
        info.textContent = retirer ? `${retires} ${pluriel(retires, noms[retirer.niveau][0], noms[retirer.niveau][1])} ${pluriel(retires, 'enlevé', 'enlevés')} sur ${retirer.nombre}` : '';
        actions.forEach(a => { a.b.disabled = fini || !a.possible(); });
      }
      dessiner();

      // Écriture « … unités, … dixièmes et … centièmes » (ecrire: 'rangs') : une case par niveau visible
      if (ex.ecrire === 'rangs') return phraseRangs();
      if (ex.ecrire === 'decimal') return phraseDecimal();

      // Fraction à écrire à la fin
      const den = ex.ecrire === 'dixiemes' ? 10 : 100;
      const valeurFinale = () => (retirer ? total() : total());
      const eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
      const eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
      const fin = theme === 'monnaie' ? ' d\'euro.' : ' de l\'unité.';
      zone.appendChild(el('p', { class: 'phrase-trous' }, [retirer ? 'Il reste ' : 'En tout, cela fait ',
        el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)]), fin]));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(reserve);
      const attendu = () => valeurFinale() / (100 / den);
      const finalVise = retirer ? total() - (retirer.nombre - retires) * VALEUR[retirer.niveau] : total();
      const juste = finalVise / (100 / den);
      const valeurs = melanger([...new Set([juste, den, den === 100 ? 10 : 100, juste + 10, Math.abs(juste - 10) || 1, n[1] + n[2]].filter(v => v > 0 && Number.isInteger(v)))]);
      const place = D6.placement({ reserve, emplacements: [eNum, eDen], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      return {
        verifier() {
          if (retirer && retires < retirer.nombre) {
            const i = retirer.niveau;
            const bloque = `Il n'y a plus de ${noms[i][1]} : échangez une pièce plus grande contre 10 ${noms[i][1]}.`;
            if (n[i] === 0 && retires === 0) return { vide: true, message: bloque };
            return n[i] === 0
              ? { ok: false, erreur: 'echange', message: `Il n'y a plus de ${noms[i][1]} : échangez une pièce plus grande contre 10 ${noms[i][1]}.` }
              : { vide: true, message: `Enlevez ${retirer.nombre} ${pluriel(retirer.nombre, noms[i][0], noms[i][1])}.` };
          }
          if (!retirer && ((n[2] >= 10 && visibles.includes(1)) || (n[1] >= 10 && visibles.includes(0)))) {
            return { ok: false, erreur: 'echange', message: 'On peut encore échanger 10 pièces contre une seule : faites-le pour avoir le moins de pièces possible.' };
          }
          const a = val(eNum), b = val(eDen);
          if (a === null || b === null) return { vide: true, message: 'Complétez la fraction.' };
          if (a === attendu() && b === den) return { ok: true };
          if (b !== den) return { ok: false, erreur: 'centieme-dixieme', message: den === 100 ? 'On compte en centièmes : le nombre du bas est 100.' : 'On compte en dixièmes : le nombre du bas est 10.' };
          return { ok: false, erreur: 'compte-carres', message: `Comptez tout en ${den === 100 ? 'centièmes : une barre vaut 10 petits carrés' : 'dixièmes'}.` };
        },
        aide() {
          return theme === 'monnaie'
            ? ['10 pièces de 1 centime valent 1 pièce de 10 centimes, et 10 pièces de 10 centimes valent 1 euro.']
            : ['10 petits carrés valent une barre, et 10 barres valent une plaque. On peut échanger dans les deux sens.'];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          if (retirer) {
            const i = retirer.niveau;
            while (retires < retirer.nombre) {
              if (!n[i]) { const j = [...Array(i).keys()].reverse().find(k => n[k] > 0); for (let k = j; k < i; k++) { n[k] -= 1; n[k + 1] += 10; } }
              n[i] -= 1; retires += 1;
            }
          } else {
            for (let i = 2; i > 0; i--) while (n[i] >= 10 && visibles.includes(i - 1)) { n[i] -= 10; n[i - 1] += 1; }
          }
          place.poser(eNum, attendu()); place.poser(eDen, den); place.bloquer();
          fini = true;
          dessiner();
          return ['En tout : ', { f: [attendu(), den] }, fin === ' d\'euro.' ? ' d\'euro. ' : '. '].concat(ex.apres || []);
        }
      };

      // Nombre à virgule : on fait les échanges, puis on écrit le total avec les étiquettes
      function phraseDecimal() {
        const vise = retirer ? total() - retirer.nombre * VALEUR[retirer.niveau] : total();
        const texte = theme === 'monnaie' ? D6.decimaux.decimal(vise, 100) : D6.decimaux.valeurTexte(0, vise, 100);
        const saisie = D6.decimaux.saisie(zone, texte, { avant: retirer ? 'Il reste ' : 'En tout : ', apres: theme === 'monnaie' ? ' €' : '' });
        const reduit = () => !visibles.some((i, j) => j > 0 && n[i] >= 10);
        return {
          verifier() {
            if (retirer && retires < retirer.nombre) return { vide: true, message: `Enlevez ${retirer.nombre} ${pluriel(retirer.nombre, noms[retirer.niveau][0], noms[retirer.niveau][1])}.` };
            if (!retirer && !reduit()) return { ok: false, erreur: 'echange', message: 'On peut encore échanger 10 pièces contre une seule : faites-le, puis lisez le plateau.' };
            return saisie.verifier();
          },
          aide() {
            return [theme === 'monnaie' ? '10 pièces de 1 centime valent 1 pièce de 10 centimes, et 10 pièces de 10 centimes valent 1 euro. Après les échanges, comptez les euros, puis les pièces de 10 centimes, puis celles de 1 centime.'
              : '10 petits carrés valent une barre, et 10 barres valent une plaque. Après les échanges, comptez les plaques (unités), les barres (dixièmes) et les petits carrés (centièmes).'];
          },
          reussite() { fini = true; saisie.bloquer(); dessiner(); return ex.apres || null; },
          solution() {
            const reste = vise;
            n[0] = Math.floor(reste / 100); n[1] = Math.floor(reste / 10) % 10; n[2] = reste % 10;
            if (!visibles.includes(0)) { n[1] += n[0] * 10; n[0] = 0; }
            if (retirer) retires = retirer.nombre;
            saisie.solution();
            fini = true;
            dessiner();
            return [`Après les échanges : ${texte}${theme === 'monnaie' ? ' €' : ''}. `].concat(ex.apres || []);
          }
        };
      }

      // Décomposition : nombre de pièces de chaque sorte, une fois les échanges faits
      function phraseRangs() {
        const RANGS = theme === 'monnaie' ? ['euros', 'pièces de 10 centimes', 'pièces de 1 centime'] : ['unités', 'dixièmes', 'centièmes'];
        const reste = total();
        const juste = visibles.map((i, j) => (j === 0 ? Math.floor(reste / VALEUR[i]) : Math.floor((reste % VALEUR[visibles[j - 1]]) / VALEUR[i])));
        const cases = visibles.map(i => el('button', { type: 'button', class: 'emplacement', 'aria-label': RANGS[i] }));
        const morceaux = [];
        visibles.forEach((i, j) => {
          if (j) morceaux.push(j === visibles.length - 1 ? ' et ' : ', ');
          morceaux.push(cases[j], ' ' + RANGS[i]);
        });
        zone.appendChild(el('p', { class: 'phrase-trous' }, ['Cela fait '].concat(morceaux, ['.'])));
        const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
        zone.appendChild(reserve);
        const valeurs = melanger([...new Set(juste.concat([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], ex.depart.filter(v => v > 9)))]);
        const place = D6.placement({ reserve, emplacements: cases, infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
        const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };
        return {
          verifier() {
            if (visibles.some((i, j) => j > 0 && n[i] >= 10)) {
              return { ok: false, erreur: 'echange', message: 'On peut encore échanger 10 pièces contre une seule : faites-le pour avoir le moins de pièces possible.' };
            }
            if (cases.some(c => val(c) === null)) return { vide: true, message: 'Complétez toutes les cases, avec 0 s\'il n\'y a rien.' };
            const faux = cases.findIndex((c, j) => val(c) !== juste[j]);
            if (faux < 0) return { ok: true };
            return { ok: false, erreur: 'echange', message: `Comptez les ${RANGS[visibles[faux]]} sur le plateau, une fois les échanges faits.` };
          },
          aide() {
            return ['Échangez chaque paquet de 10 pièces contre une pièce plus grande, puis comptez les pièces de chaque sorte.'];
          },
          reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
          solution() {
            visibles.forEach((i, j) => { n[i] = juste[j]; });
            [0, 1, 2].filter(i => !visibles.includes(i)).forEach(i => { n[i] = 0; });
            cases.forEach((c, j) => place.poser(c, juste[j]));
            place.bloquer();
            fini = true;
            dessiner();
            const morceauxSol = visibles.map((i, j) => `${juste[j]} ${RANGS[i]}`);
            return ['Après les échanges : ', morceauxSol.slice(0, -1).join(', ') + ' et ' + morceauxSol[morceauxSol.length - 1], '. '].concat(ex.apres || []);
          }
        };
      }
    }
  });
})(window.D6);
