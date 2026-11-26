// Activité « completer » : compléter une égalité de fractions (un demi = … dixièmes, six huitièmes = … quarts).
// Exercice : { type: 'completer', a: [k, n], b: [k2, m], manque: 'num' ou 'den' (le nombre de b à trouver),
//              facteur (vrai : « × 2 » ou « : 2 » est écrit au-dessus et au-dessous), consigne, apres }
'use strict';
(function (D6) {
  const { el, melanger, fractionEl } = D6.outils;

  D6.ajouterActivite('completer', {
    erreurs: {
      'ajoute-meme-nombre': 'Ajoute le même nombre au numérateur et au dénominateur',
      'multiplie-un-seul': 'Ne multiplie que le numérateur ou que le dénominateur',
      'simplification': 'Se trompe en simplifiant une fraction',
      'fraction-egale': 'Ne reconnaît pas ou ne trouve pas une fraction égale'
    },

    creer(zone, ex) {
      const [k, n] = ex.a, [k2, m] = ex.b;
      const manqueNum = ex.manque !== 'den';
      const reponse = manqueNum ? k2 : m;
      const agrandit = m > n;
      const f = agrandit ? m / n : n / m;
      const operation = agrandit ? `× ${f}` : `: ${f}`;

      const eTrou = el('button', { type: 'button', class: 'emplacement', 'aria-label': manqueNum ? 'numérateur' : 'dénominateur' });
      const fracB = el('span', { class: 'frac frac-trous' }, [
        el('span', { class: 'frac-num' }, manqueNum ? eTrou : String(k2)),
        el('span', { class: 'frac-den' }, manqueNum ? String(m) : eTrou)
      ]);
      const ligne = el('div', { class: 'egalite' + (ex.facteur ? ' avec-facteur' : '') }, [
        ex.facteur ? el('span', { class: 'facteur facteur-haut', text: operation }) : null,
        el('span', { class: 'egalite-fractions' }, [fractionEl(k, n), el('span', { class: 'egal', text: '=' }), fracB]),
        ex.facteur ? el('span', { class: 'facteur facteur-bas', text: operation }) : null
      ]);
      zone.appendChild(ligne);
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(reserve);
      const additif = manqueNum ? k + (m - n) : n + (k2 - k);
      const valeurs = melanger([...new Set([reponse, additif, manqueNum ? k : n, reponse + 1, reponse - 1].filter(v => v > 0))]);
      const place = D6.placement({ reserve, emplacements: [eTrou], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });

      const explication = () => [agrandit ? 'On multiplie' : 'On divise', ` le numérateur et le dénominateur par ${f} : `,
        { f: [k, n] }, ' = ', { f: [k2, m] }, '.'];

      return {
        verifier() {
          const v = place.valeur(eTrou);
          if (v === null) return { vide: true, message: 'Placez un nombre dans la case.' };
          const x = Number(v);
          if (x === reponse) return { ok: true };
          if (x === additif) return { ok: false, erreur: 'ajoute-meme-nombre', message: 'Ajouter le même nombre en haut et en bas ne donne pas une fraction égale. Il faut multiplier, ou diviser, les deux par le même nombre.' };
          if (x === (manqueNum ? k : n)) return { ok: false, erreur: 'multiplie-un-seul', message: `L'autre nombre a changé : celui-ci doit changer aussi, de la même façon.` };
          return { ok: false, erreur: agrandit ? 'fraction-egale' : 'simplification', message: `Par combien a-t-on ${agrandit ? 'multiplié' : 'divisé'} ${manqueNum ? 'le dénominateur' : 'le numérateur'} ? Faites pareil pour l'autre nombre.` };
        },
        aide() {
          return [`${manqueNum ? `${n} est devenu ${m}` : `${k} est devenu ${k2}`} : on a ${agrandit ? 'multiplié' : 'divisé'} par ${f}. Il faut faire la même chose à l'autre nombre.`];
        },
        reussite() { place.bloquer(); return ex.apres || explication(); },
        solution() { place.poser(eTrou, reponse); place.bloquer(); return explication().concat(ex.apres ? [' '].concat(ex.apres) : []); }
      };
    }
  });
})(window.D6);
