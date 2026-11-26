// Activité « decomposer » : une fraction plus grande que 1, écrite avec un entier et une fraction plus petite que 1,
// ou encadrée entre deux entiers qui se suivent.
// Exercice : { type: 'decomposer', mode: 'decomposer' ou 'encadrer', num, den, figure (vrai : bandes affichées ;
//              faux : elles n'apparaissent qu'avec l'aide), objet, nomUnite ('bande'), consigne, apres }
'use strict';
(function (D6) {
  const { el, pluriel, melanger, enLettres, fractionEl } = D6.outils;

  const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);

  function emplacement(libelle) {
    return el('button', { type: 'button', class: 'emplacement', 'aria-label': libelle });
  }

  D6.ajouterActivite('decomposer', {
    erreurs: {
      'partie-entiere': 'Se trompe dans le nombre d\'unités entières',
      'reste-faux': 'Se trompe dans ce qui reste après les unités entières',
      'encadrement': 'Encadre une fraction entre les mauvais entiers'
    },

    creer(zone, ex) {
      const k = ex.num, n = ex.den;
      const e = Math.floor(k / n), r = k % n;
      const nomUnite = ex.nomUnite || 'bande';
      const encadrer = ex.mode === 'encadrer';
      const unites = Math.ceil(k / n);

      const support = el('div', { class: 'support-bande' });
      zone.appendChild(support);
      function montrerFigure() {
        if (support.firstChild) return false;
        support.appendChild(D6.bande.figure({
          parts: n, unites, objet: ex.objet || 'bande', colories: Array.from({ length: k }, (_, i) => i)
        }));
        return true;
      }
      if (ex.figure) montrerFigure();

      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      let emplacements, valeurs;
      const eA = emplacement(encadrer ? 'nombre entier plus petit' : 'nombre d\'unités entières');
      const eB = emplacement(encadrer ? 'nombre entier plus grand' : 'numérateur de la fraction qui reste');
      if (encadrer) {
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [eA, ' < ', fractionEl(k, n), ' < ', eB]));
        emplacements = [eA, eB];
        valeurs = [e - 1, e, e + 1, e + 2, k, n];
      } else {
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [
          fractionEl(k, n), ' = ', eA, ' + ',
          el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eB), el('span', { class: 'frac-den', text: n })])
        ]));
        emplacements = [eA, eB];
        valeurs = [e, r, n, e + 1, k - n];
      }
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Faites glisser les nombres, ou cliquez sur un nombre puis sur une case :' }));
      zone.appendChild(reserve);
      const etiquettes = melanger([...new Set(valeurs.filter(v => v >= 0))]).map(v => ({ valeur: String(v), contenu: () => String(v) }));
      const place = D6.placement({ reserve, emplacements, etiquettes, infini: true });
      const val = x => { const v = place.valeur(x); return v === null ? null : Number(v); };

      const phraseDecomposition = () => [
        `${majuscule(enLettres(e, true))} ${pluriel(e, nomUnite + ' entière', nomUnite + 's entières')} ${pluriel(e, 'fait', 'font')} ${e * n} parts, et il reste ${enLettres(r, true)} ${pluriel(r, 'part')} : `,
        { f: [k, n] }, ` = ${e} + `, { f: [r, n] }, '.'
      ];

      const explication = () => (encadrer
        ? phraseDecomposition().concat([` Donc ${e} < `, { f: [k, n] }, ` < ${e + 1}.`])
        : phraseDecomposition());

      return {
        verifier() {
          if (emplacements.some(x => val(x) === null)) return { vide: true, message: 'Complétez toutes les cases.' };
          const a = val(eA), b = val(eB);
          if (encadrer) {
            if (a === e && b === e + 1) return { ok: true };
            if (b - a !== 1) return { ok: false, erreur: 'encadrement', message: 'Il faut deux nombres entiers qui se suivent.' };
            return { ok: false, erreur: 'encadrement', message: `La fraction n'est pas entre ${a} et ${b}. Combien d'unités entières contient-elle ?` };
          }
          if (a !== e) return { ok: false, erreur: 'partie-entiere', message: `Combien de ${nomUnite}s entières peut-on remplir avec ${k} parts ?` };
          if (b !== r) return { ok: false, erreur: 'reste-faux', message: 'Combien de parts restent après les unités entières ?' };
          return { ok: true };
        },
        aide() {
          const montree = montrerFigure();
          return [montree ? 'Voici la fraction dessinée. ' : '',
            `Une ${nomUnite} entière, c'est ${enLettres(n)} parts : `, { f: [n, n] }, ' = 1. ',
            encadrer
              ? 'Comptez les unités entières : la fraction est plus grande que ce nombre, et plus petite que le nombre suivant.'
              : 'Comptez les unités entières, puis les parts qui restent.'];
        },
        reussite() { place.bloquer(); return ex.apres || explication(); },
        solution() {
          place.poser(eA, e);
          place.poser(eB, encadrer ? e + 1 : r);
          place.bloquer();
          montrerFigure();
          return explication();
        }
      };
    }
  });
})(window.D6);
