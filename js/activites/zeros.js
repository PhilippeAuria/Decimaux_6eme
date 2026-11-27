// Activité « zeros » : barrer les zéros inutiles d'un nombre décimal (au début de la partie entière, à la fin de
// la partie décimale). Les zéros utiles gardent la place d'un rang vide (2,05) et ne doivent pas être barrés.
// Exercice : { type: 'zeros', nombre: '02,500', consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, pluriel } = D6.outils;

  // Indices des zéros inutiles dans l'écriture (virgule comprise dans les indices)
  function zerosInutiles(nombre) {
    const v = nombre.indexOf(',');
    const fin = v < 0 ? nombre.length : v;
    const inutiles = [];
    // Début : zéros avant le premier chiffre non nul, en gardant le chiffre des unités
    for (let i = 0; i < fin - 1 && nombre[i] === '0'; i++) inutiles.push(i);
    // Fin : zéros après le dernier chiffre non nul de la partie décimale
    if (v >= 0) for (let i = nombre.length - 1; i > v && nombre[i] === '0'; i--) inutiles.push(i);
    return inutiles;
  }

  // Écriture simplifiée : sans les zéros inutiles (et sans virgule s'il n'y a plus de décimales)
  function simplifier(nombre) {
    const inutiles = zerosInutiles(nombre);
    let s = [...nombre].filter((_, i) => !inutiles.includes(i)).join('');
    if (s.endsWith(',')) s = s.slice(0, -1);
    return s;
  }

  D6.ajouterActivite('zeros', {
    erreurs: {
      'zero-utile': 'Supprime un zéro utile (par exemple dans 2,05)',
      'zero-inutile': 'Garde des zéros inutiles'
    },

    creer(zone, ex) {
      const nombre = ex.nombre;
      const inutiles = zerosInutiles(nombre);
      const barres = new Set();
      let fini = false;

      const affiche = el('div', { class: 'grand-nombre' });
      const resultat = el('p', { class: 'lecture-nombre', 'aria-live': 'polite' });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Cliquez sur un zéro pour le barrer, et encore une fois pour l\'enlever.' }));
      zone.appendChild(affiche);
      zone.appendChild(resultat);

      function dessiner() {
        vider(affiche);
        [...nombre].forEach((ch, i) => {
          if (ch === ',') { affiche.appendChild(el('span', { class: 'gn-virgule', text: ',' })); return; }
          if (ch !== '0') { affiche.appendChild(el('span', { class: 'gn-chiffre', text: ch })); return; }
          const b = el('button', { type: 'button', class: 'gn-chiffre zero' + (barres.has(i) ? ' zero-barre' : '') + (fini && inutiles.includes(i) ? ' juste' : ''), text: '0', 'aria-pressed': String(barres.has(i)), 'aria-label': `zéro en position ${i + 1}${barres.has(i) ? ', barré' : ''}` });
          b.disabled = fini;
          b.addEventListener('click', () => { if (!fini) { if (barres.has(i)) barres.delete(i); else barres.add(i); dessiner(); } });
          affiche.appendChild(b);
        });
        let s = [...nombre].filter((_, i) => !barres.has(i)).join('');
        if (s.endsWith(',')) s = s.slice(0, -1);
        if (s.startsWith(',')) s = s.slice(1);
        resultat.textContent = `Il reste : ${s || '(rien)'}`;
      }
      dessiner();

      return {
        verifier() {
          const utilesBarres = [...barres].filter(i => !inutiles.includes(i));
          if (utilesBarres.length) {
            const i = utilesBarres[0];
            const v = nombre.indexOf(',');
            const rang = v >= 0 && i > v ? 'après la virgule, entre deux chiffres' : 'entre deux chiffres';
            return { ok: false, erreur: 'zero-utile', message: `Ce zéro est utile : il est ${rang} et garde la place d'un rang vide. Sans lui, le nombre changerait.` };
          }
          const restent = inutiles.filter(i => !barres.has(i)).length;
          if (!barres.size && restent) return { vide: true, message: 'Cliquez sur les zéros inutiles pour les barrer.' };
          if (restent) return { ok: false, erreur: 'zero-inutile', message: `Il reste ${restent} ${pluriel(restent, 'zéro inutile', 'zéros inutiles')} : au début de la partie entière, ou à la fin de la partie décimale.` };
          return { ok: true };
        },
        aide() {
          return ['Un zéro est inutile s\'il est tout au début (avant le premier chiffre de la partie entière) ou tout à la fin (après le dernier chiffre de la partie décimale). Entre deux chiffres, il est utile.'];
        },
        reussite() { fini = true; dessiner(); return ex.apres || [`${nombre} = ${simplifier(nombre)}.`]; },
        solution() {
          barres.clear(); inutiles.forEach(i => barres.add(i));
          fini = true;
          dessiner();
          return [`On barre les zéros du début et de la fin : ${nombre} = ${simplifier(nombre)}. `].concat(ex.apres || []);
        }
      };
    }
  });
  D6.zeros = { zerosInutiles, simplifier };
})(window.D6);
