// Activité « rangs » : décomposer une fraction décimale en unités, dixièmes, centièmes (et millièmes),
// ou la recomposer en une seule fraction.
// Exercice : { type: 'rangs', mode: 'decomposer' ou 'recomposer', k, den (10, 100 ou 1000), consigne, apres }
//   decomposer : 347/100 = [3] + [4]/10 + [7]/100
//   recomposer : 3 + 4/10 + 7/100 = [347]/[100]
'use strict';
(function (D6) {
  const { el, melanger, fractionEl } = D6.outils;
  const DENS = [10, 100, 1000];
  const NOMS = { 10: 'dixièmes', 100: 'centièmes', 1000: 'millièmes' };

  function emplacement(libelle) { return el('button', { type: 'button', class: 'emplacement', 'aria-label': libelle }); }
  const fracTrous = (a, b) => el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, a), el('span', { class: 'frac-den' }, b)]);

  D6.ajouterActivite('rangs', {
    erreurs: {
      'decomposition-rang': 'Se trompe en décomposant en unités, dixièmes, centièmes',
      'conversion': 'Oublie de compter les parts des unités entières'
    },

    creer(zone, ex) {
      const { k, den } = ex;
      const dens = DENS.filter(d => d <= den);
      const entier = Math.floor(k / den);
      const chiffres = dens.map(d => Math.floor(k / (den / d)) % 10);    // dixièmes, centièmes, millièmes
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      let cases, attendus, valeurs;

      if (ex.mode === 'recomposer') {
        const eNum = emplacement('numérateur'), eDen = emplacement('dénominateur');
        const morceaux = [String(entier)];
        dens.forEach((d, i) => morceaux.push(' + ', fractionEl(chiffres[i], d)));
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, morceaux.concat([' = ', fracTrous(eNum, eDen)])));
        cases = [eNum, eDen];
        attendus = [k, den];
        valeurs = [k, den, entier + chiffres.reduce((a, b) => a + b, 0), entier * 10 + chiffres[0], ...DENS.filter(d => d !== den)];
      } else {
        const eE = emplacement('nombre d\'unités');
        const eC = dens.map(d => emplacement(NOMS[d]));
        const morceaux = [fractionEl(k, den), ' = ', eE];
        dens.forEach((d, i) => morceaux.push(' + ', fracTrous(eC[i], el('span', { text: String(d) }))));
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, morceaux));
        cases = [eE].concat(eC);
        attendus = [entier].concat(chiffres);
        valeurs = [entier, ...chiffres, 0, k % den, Math.floor(k / 10), (entier + 1)];
      }
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Faites glisser les nombres :' }));
      zone.appendChild(reserve);
      const place = D6.placement({
        reserve, emplacements: cases, infini: true,
        etiquettes: melanger([...new Set(valeurs.filter(v => v >= 0))]).map(v => ({ valeur: String(v), contenu: () => String(v) }))
      });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      const explication = () => [{ f: [k, den] }, ` = ${entier}`].concat(dens.flatMap((d, i) => [' + ', { f: [chiffres[i], d] }]),
        [` : ${entier} ${entier > 1 ? 'unités' : 'unité'}`], dens.map((d, i) => `, ${chiffres[i]} ${NOMS[d]}`), ['.']);

      return {
        verifier() {
          if (cases.some(c => val(c) === null)) return { vide: true, message: 'Complétez toutes les cases, avec 0 s\'il le faut.' };
          const v = cases.map(val);
          if (v.every((x, i) => x === attendus[i])) return { ok: true };
          if (ex.mode === 'recomposer') {
            if (v[1] !== den) return { ok: false, erreur: 'decomposition-rang', message: `Le plus petit rang est celui des ${NOMS[den]} : on compte tout en ${NOMS[den]}.` };
            if (v[0] === entier + chiffres.reduce((a, b) => a + b, 0)) return { ok: false, erreur: 'conversion', message: `Une unité, c'est ${den} ${NOMS[den]}, et un dixième c'est ${den / 10} ${NOMS[den]} : convertissez tout avant d'ajouter.` };
            return { ok: false, erreur: 'decomposition-rang', message: `Convertissez chaque morceau en ${NOMS[den]}, puis ajoutez.` };
          }
          const faux = v.findIndex((x, i) => x !== attendus[i]);
          if (faux === 0) return { ok: false, erreur: 'decomposition-rang', message: `Combien d'unités entières dans ${k} ${NOMS[den]} ? Une unité, c'est ${den} ${NOMS[den]}.` };
          return { ok: false, erreur: 'decomposition-rang', message: `Regardez les ${NOMS[dens[faux - 1]]} : il n'en faut pas plus de 9, sinon on les échange.` };
        },
        aide() {
          return [`Une unité, c'est ${den} ${NOMS[den]}. Lisez ${k} : le dernier chiffre donne les ${NOMS[den]}, celui d'avant les ${NOMS[den / 10] || 'unités'}...`];
        },
        reussite() { place.bloquer(); return ex.apres || explication(); },
        solution() { cases.forEach((c, i) => place.poser(c, attendus[i])); place.bloquer(); return explication().concat(ex.apres ? [' '].concat(ex.apres) : []); }
      };
    }
  });
})(window.D6);
