// Activité « virgule » : passer d'une fraction décimale à l'écriture à virgule, et inversement.
// Exercice : { type: 'virgule', mode, k, den (10, 100 ou 1000), entier (mode somme), consigne, apres }
//   versDecimal : k/den = … (écrire le nombre avec les étiquettes chiffres et virgule)
//   somme : entier + k/den = … (k < den)
//   versFraction : le nombre à virgule est donné, écrire la fraction k/den
'use strict';
(function (D6) {
  const { el, melanger, fractionEl } = D6.outils;
  const DEC = () => D6.decimaux;

  D6.ajouterActivite('virgule', {
    erreurs: {
      'virgule': 'Place mal la virgule',
      'position-chiffre': 'Se trompe dans la position des chiffres',
      'denominateur': 'Se trompe de dénominateur',
      'numerateur': 'Se trompe de numérateur'
    },

    creer(zone, ex) {
      const den = ex.den;
      const total = ex.mode === 'somme' ? ex.entier * den + ex.k : ex.k;
      const nombre = DEC().decimal(total, den);
      const nomDen = { 10: 'dixièmes', 100: 'centièmes', 1000: 'millièmes' }[den];

      if (ex.mode === 'versFraction') {
        const eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
        const eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [el('span', { class: 'nombre-decimal', text: nombre }), ' = ',
          el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)])]));
        const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
        zone.appendChild(reserve);
        const autres = [10, 100, 1000].filter(d => d !== den);
        const valeurs = melanger([...new Set([total, den, ...autres, Number(nombre.replace(',', '').slice(0, -1)) || 1].filter(v => v > 0))]);
        const place = D6.placement({ reserve, emplacements: [eNum, eDen], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
        const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };
        return {
          verifier() {
            if (val(eNum) === null || val(eDen) === null) return { vide: true, message: 'Complétez la fraction.' };
            if (val(eNum) === total && val(eDen) === den) return { ok: true };
            if (val(eDen) !== den) return { ok: false, erreur: 'denominateur', message: `Il y a ${String(den).length - 1} chiffres après la virgule : ce sont des ${nomDen}.` };
            return { ok: false, erreur: 'numerateur', message: `Comptez le nombre total de ${nomDen} : on lit tous les chiffres, sans la virgule.` };
          },
          aide() { return [`Le dernier chiffre est celui des ${nomDen} : le nombre du bas est ${den}. Pour le nombre du haut, lisez tous les chiffres sans la virgule.`]; },
          reussite() { place.bloquer(); return ex.apres || [nombre, ' = ', { f: [total, den] }, '.']; },
          solution() { place.poser(eNum, total); place.poser(eDen, den); place.bloquer(); return [`Le dernier chiffre est celui des ${nomDen} : ${nombre} = `, { f: [total, den] }, '. '].concat(ex.apres || []); }
        };
      }

      const avant = ex.mode === 'somme'
        ? el('span', {}, [String(ex.entier), ' + ', fractionEl(ex.k, den), ' = '])
        : el('span', {}, [fractionEl(ex.k, den), ' = ']);
      const saisie = DEC().saisie(zone, nombre, { avant });
      const decoupe = () => {
        const [e, d] = nombre.split(',');
        return [`${e} ${Number(e) > 1 ? 'unités' : 'unité'} et ${Number(d)} ${nomDen} : `];
      };
      return {
        verifier() { return saisie.verifier(); },
        aide() {
          return ex.mode === 'somme'
            ? ['La partie entière s\'écrit avant la virgule. Les ', nomDen, ` s'écrivent après, sur ${String(den).length - 1} chiffres.`]
            : [`Combien d'unités entières dans `, { f: [ex.k, den] }, ` ? Le reste, ce sont des ${nomDen}, écrits sur ${String(den).length - 1} chiffres après la virgule.`];
        },
        reussite() { saisie.bloquer(); return ex.apres || null; },
        solution() { saisie.solution(); return decoupe().concat([nombre, '. '], ex.apres || []); }
      };
    }
  });
})(window.D6);
