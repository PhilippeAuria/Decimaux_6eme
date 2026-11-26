// Activité « tableau » : le tableau de numération. L'élève place un chiffre dans chaque colonne (unités, dixièmes,
// centièmes...), à partir d'une figure (grands carrés, bandes ou pièces) ; le nombre s'écrit au fur et à mesure.
// Exercice : { type: 'tableau', colonnes: ['U', 'd', 'c'], chiffres: { U: 2, d: 3, c: 5 },
//              figure: { carres: [unites, centiemes] } ou { bandes: [unites, dixiemes] } ou { monnaie: [euros, dix, un] },
//              consigne, apres }
'use strict';
(function (D6) {
  const { el, vider } = D6.outils;
  const TITRES = { M: 'milliers', C: 'centaines', D: 'dizaines', U: 'unités', d: 'dixièmes', c: 'centièmes', m: 'millièmes' };
  const ORDRE = ['M', 'C', 'D', 'U', 'd', 'c', 'm'];

  function figure(f) {
    if (f.carres) return D6.decimaux.grandsCarres(f.carres[0], f.carres[1]);
    if (f.bandes) {
      const [u, d] = f.bandes;
      return el('div', { class: 'support-bande' }, D6.bande.figure({ parts: 10, unites: u + (d ? 1 : 0), colories: Array.from({ length: u * 10 + d }, (_, i) => i) }));
    }
    if (f.monnaie) {
      const [e, dix, un] = f.monnaie;
      const z = el('div', { class: 'tirelire porte-monnaie' });
      for (let i = 0; i < e; i++) z.appendChild(D6.dessinPieceMonnaie(0));
      for (let i = 0; i < dix; i++) z.appendChild(D6.dessinPieceMonnaie(1));
      for (let i = 0; i < un; i++) z.appendChild(D6.dessinPieceMonnaie(2));
      return z;
    }
    return null;
  }

  D6.ajouterActivite('tableau', {
    erreurs: {
      'position-chiffre': 'Se trompe dans la position des chiffres',
      'virgule': 'Place mal la virgule'
    },

    creer(zone, ex) {
      const colonnes = ex.colonnes.slice().sort((a, b) => ORDRE.indexOf(a) - ORDRE.indexOf(b));
      if (ex.figure) zone.appendChild(figure(ex.figure));

      const cases = {};
      const entete = el('tr', {}, []);
      const ligne = el('tr', {}, []);
      colonnes.forEach(c => {
        const decimale = 'dcm'.includes(c);
        entete.appendChild(el('th', { scope: 'col', class: decimale ? 'col-decimale' : 'col-entiere', text: TITRES[c] }));
        cases[c] = el('button', { type: 'button', class: 'emplacement emplacement-chiffre', 'aria-label': `Chiffre des ${TITRES[c]}` });
        ligne.appendChild(el('td', { class: decimale ? 'col-decimale' : 'col-entiere' }, cases[c]));
        if (c === 'U' && colonnes.some(x => 'dcm'.includes(x))) {
          entete.appendChild(el('th', { class: 'col-virgule', 'aria-hidden': 'true' }));
          ligne.appendChild(el('td', { class: 'col-virgule', text: ',' }));
        }
      });
      zone.appendChild(el('table', { class: 'tableau-numeration' }, [el('thead', {}, entete), el('tbody', {}, ligne)]));
      const lecture = el('p', { class: 'lecture-nombre', 'aria-live': 'polite' });
      zone.appendChild(lecture);
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Chiffres à placer' });
      zone.appendChild(reserve);
      const place = D6.placement({
        reserve, emplacements: colonnes.map(c => cases[c]), infini: true,
        etiquettes: '0123456789'.split('').map(v => ({ valeur: v, contenu: () => v })),
        surChange: lire
      });

      function ecrit() {
        let s = '';
        colonnes.forEach(c => {
          s += place.valeur(cases[c]) || '_';
          if (c === 'U' && colonnes.some(x => 'dcm'.includes(x))) s += ',';
        });
        return s;
      }
      function lire() { lecture.textContent = 'Le nombre s\'écrit : ' + ecrit(); }
      lire();

      const attendu = () => colonnes.map(c => String(ex.chiffres[c] || 0));

      return {
        verifier() {
          if (colonnes.some(c => place.valeur(cases[c]) === null)) return { vide: true, message: 'Placez un chiffre dans chaque colonne, même un 0 s\'il n\'y a rien.' };
          const v = colonnes.map(c => place.valeur(cases[c]));
          const juste = attendu();
          if (v.every((x, i) => x === juste[i])) return { ok: true };
          const iFaux = v.findIndex((x, i) => x !== juste[i]);
          return { ok: false, erreur: 'position-chiffre', message: `Regardez la colonne des ${TITRES[colonnes[iFaux]]} : combien y en a-t-il ?` };
        },
        aide() {
          return ['Les unités entières vont dans la colonne des unités, puis les dixièmes juste après la virgule, puis les centièmes.'];
        },
        reussite() { place.bloquer(); return ex.apres || ['Le nombre s\'écrit ', ecrit().replace(/_/g, '0'), '.']; },
        solution() {
          colonnes.forEach(c => place.poser(cases[c], String(ex.chiffres[c] || 0)));
          place.bloquer();
          lire();
          return ['Le nombre s\'écrit ', ecrit(), '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
