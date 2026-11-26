// Petits calculs sur les fractions, en nombres entiers (pas de virgule, donc pas d'arrondi).
// Une fraction est un tableau [numérateur, dénominateur] ; un nombre entier peut s'écrire [n, 1].
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const pgcd = (a, b) => (b ? pgcd(b, a % b) : Math.abs(a));

  // -1 si a < b, 0 si a = b, 1 si a > b (produits en croix, exacts)
  function comparer([a, b], [c, d]) {
    const g = a * d, h = c * b;
    return g < h ? -1 : g > h ? 1 : 0;
  }
  const SIGNES = { '-1': '<', 0: '=', 1: '>' };
  const signe = (f1, f2) => SIGNES[comparer(f1, f2)];

  // Segment de texte : fraction écrite avec une barre, ou nombre entier si le dénominateur vaut 1
  const segment = ([a, b]) => (b === 1 ? String(a) : { f: [a, b] });

  D6.fractions = { pgcd, comparer, signe, segment };
})(window.D6);
