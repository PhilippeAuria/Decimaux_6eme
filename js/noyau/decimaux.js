// Nombres décimaux : écriture avec la virgule (en texte, sans calcul à virgule pour éviter les arrondis),
// saisie d'un nombre décimal avec des étiquettes (chiffres et virgule), et dessin des grands carrés.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { el, svg, melanger } = D6.outils;

  // k / den (den = 1, 10, 100 ou 1000) écrit avec une virgule : decimal(235, 100) donne « 2,35 »
  function decimal(k, den) {
    const places = String(den).length - 1;
    if (!places) return String(k);
    const s = String(k).padStart(places + 1, '0');
    return s.slice(0, -places) + ',' + s.slice(-places);
  }

  // Saisie d'un nombre décimal : autant de cases que de caractères attendus (virgule comprise).
  // Les étiquettes sont les chiffres de 0 à 9 et la virgule.
  function saisie(conteneur, attendu, options) {
    const o = Object.assign({ libelle: '' }, options);
    const cases = [...attendu].map((c, i) => el('button', { type: 'button', class: 'emplacement emplacement-chiffre', 'aria-label': `Case ${i + 1}` }));
    conteneur.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, [o.avant || '', el('span', { class: 'nombre-cases' }, cases), o.apres || '']));
    const reserve = el('div', { class: 'reserve', 'aria-label': 'Chiffres et virgule' });
    conteneur.appendChild(reserve);
    const etiquettes = '0123456789'.split('').concat([',']).map(v => ({ valeur: v, contenu: () => v }));
    const place = D6.placement({ reserve, emplacements: cases, infini: true, etiquettes });
    const ecrit = () => cases.map(c => place.valeur(c) || '').join('');

    return {
      ecrit,
      verifier() {
        if (cases.some(c => place.valeur(c) === null)) return { vide: true, message: 'Remplissez toutes les cases.' };
        const e = ecrit();
        if (e === attendu) return { ok: true };
        const virgules = (e.match(/,/g) || []).length;
        if (virgules !== 1 || e.indexOf(',') !== attendu.indexOf(',')) {
          return { ok: false, erreur: 'virgule', message: virgules === 0 ? 'Il manque la virgule.' : virgules > 1 ? 'Il ne faut qu\'une seule virgule.' : 'La virgule n\'est pas à la bonne place : elle se met juste après le chiffre des unités.' };
        }
        return { ok: false, erreur: 'position-chiffre', message: 'La virgule est bien placée, mais pas tous les chiffres. Vérifiez chaque rang : unités, dixièmes, centièmes.' };
      },
      solution() { cases.forEach((c, i) => place.poser(c, attendu[i])); place.bloquer(); },
      bloquer() { place.bloquer(); }
    };
  }

  // Grands carrés : des unités entières et une partie en centièmes
  function grandsCarres(unites, centiemes) {
    const conteneur = el('div', { class: 'grands-carres', role: 'img', 'aria-label': `${unites} grands carrés entiers et ${centiemes} petits carrés` });
    const un = coloriees => {
      const r = svg('svg', { viewBox: '0 0 104 104', class: 'mini-carre', 'aria-hidden': 'true' });
      for (let i = 0; i < 100; i++) {
        const col = Math.floor(i / 10), lig = i % 10;
        r.appendChild(svg('rect', { x: 2 + col * 10, y: 2 + lig * 10, width: 10, height: 10, class: 'case' + (i < coloriees ? ' coloriee' : '') }));
      }
      r.appendChild(svg('rect', { x: 2, y: 2, width: 100, height: 100, class: 'contour' }));
      return r;
    };
    for (let u = 0; u < unites; u++) conteneur.appendChild(un(100));
    if (centiemes) conteneur.appendChild(un(centiemes));
    return conteneur;
  }

  // debut + g / den écrit avec une virgule, quand den divise 10, 100 ou 1000 (sinon null)
  function valeurTexte(debut, g, den) {
    const P = [1, 10, 100, 1000].find(p => p % den === 0);
    if (!P) return null;
    let s = decimal((debut * den + g) * (P / den), P);
    if (s.includes(',')) s = s.replace(/0+$/, '').replace(/,$/, '');
    return s;
  }

  // « 2,35 » donne la fraction [235, 100] (pour comparer sans calcul à virgule)
  function fraction(texte) {
    const [e, d = ''] = texte.split(',');
    return [Number(e + d), Math.pow(10, d.length)];
  }

  D6.decimaux = { decimal, saisie, grandsCarres, valeurTexte, fraction };
  D6.ajouterErreurs && D6.ajouterErreurs({
    'virgule': 'Place mal la virgule',
    'position-chiffre': 'Se trompe dans la position des chiffres'
  });
})(window.D6);
