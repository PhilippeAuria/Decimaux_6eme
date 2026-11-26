// Outils communs : création d'éléments, hasard, fractions écrites et lues à voix haute.
// Aucun attribut style ni gestionnaire en ligne (politique de sécurité stricte, voir SECURITY.md).
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  // Ajoute des enfants (texte, élément, tableau, null ignoré)
  function ajouter(parent, enfants) {
    if (enfants === null || enfants === undefined || enfants === false) return parent;
    if (Array.isArray(enfants)) { enfants.forEach(e => ajouter(parent, e)); return parent; }
    parent.appendChild(enfants instanceof Node ? enfants : document.createTextNode(String(enfants)));
    return parent;
  }

  // attrs : class, text, css (objet de styles, appliqués par le CSSOM), on (écouteurs), autres attributs
  function regler(noeud, attrs) {
    Object.keys(attrs || {}).forEach(cle => {
      const v = attrs[cle];
      if (v === null || v === undefined || v === false) return;
      if (cle === 'text') noeud.textContent = v;
      else if (cle === 'css') Object.assign(noeud.style, v);
      else if (cle === 'on') Object.keys(v).forEach(evt => noeud.addEventListener(evt, v[evt]));
      else if (cle === 'style' || cle.startsWith('on')) throw new Error('Attribut interdit : ' + cle);
      else noeud.setAttribute(cle, v === true ? '' : v);
    });
    return noeud;
  }

  function el(tag, attrs, enfants) {
    return ajouter(regler(document.createElement(tag), attrs), enfants);
  }

  function svg(tag, attrs, enfants) {
    return ajouter(regler(document.createElementNS(SVG_NS, tag), attrs), enfants);
  }

  function vider(noeud) {
    while (noeud.firstChild) noeud.removeChild(noeud.firstChild);
    return noeud;
  }

  // Hasard
  function hasard(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
  function choisir(tab) { return tab[Math.floor(Math.random() * tab.length)]; }
  function melanger(tab) {
    const copie = tab.slice();
    for (let i = copie.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copie[i], copie[j]] = [copie[j], copie[i]];
    }
    return copie;
  }
  // k indices distincts parmi 0..n-1, triés
  function indicesAuHasard(n, k) {
    return melanger([...Array(n).keys()]).slice(0, k).sort((a, b) => a - b);
  }

  // Nombres et mots
  const NOMBRES = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix',
    'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf', 'vingt'];
  const ORDINAUX = { 2: 'demi', 3: 'tiers', 4: 'quart' };

  const GRANDS = { 100: 'cent', 1000: 'mille' };

  // feminin : « une » au lieu de « un » (une bande, une unité)
  function enLettres(n, feminin) {
    if (feminin && n === 1) return 'une';
    if (NOMBRES[n] !== undefined) return NOMBRES[n];
    return GRANDS[n] || String(n).replace('.', ',');
  }

  function pluriel(n, singulier, plurielMot) { return n > 1 ? (plurielMot || singulier + 's') : singulier; }

  // Nom d'une fraction : 3/4 donne « trois quarts », 1/3 donne « un tiers »
  function nomFraction(a, b) {
    let nom = ORDINAUX[b];
    if (!nom) {
      const base = enLettres(b).replace(/e$/, '').replace(/q$/, 'qu').replace(/f$/, 'v');
      nom = base + 'ième';
    }
    if (a > 1 && !nom.endsWith('s')) nom += 's';
    return enLettres(a) + ' ' + nom;
  }

  // Écriture décimale française (virgule)
  function nombre(x) { return String(x).replace('.', ','); }

  // Fraction écrite avec une barre horizontale, lue correctement par les lecteurs d'écran
  function fractionEl(a, b, classe) {
    return el('span', { class: 'frac' + (classe ? ' ' + classe : ''), role: 'img', 'aria-label': nomFraction(a, b) }, [
      el('span', { class: 'frac-num', 'aria-hidden': 'true', text: a }),
      el('span', { class: 'frac-den', 'aria-hidden': 'true', text: b })
    ]);
  }

  // Segments de texte : chaîne, { f: [a, b] } fraction, { g: '...' } gras, { n: 2.5 } nombre décimal
  function texte(segments) {
    const span = el('span', { class: 'segments' });
    [].concat(segments || []).forEach(s => {
      if (typeof s === 'string' || typeof s === 'number') ajouter(span, String(s));
      else if (s.f) ajouter(span, fractionEl(s.f[0], s.f[1]));
      else if (s.g) ajouter(span, el('strong', { text: s.g }));
      else if (s.n !== undefined) ajouter(span, nombre(s.n));
      else if (s.br) ajouter(span, el('br'));
    });
    return span;
  }

  function oral(segments) {
    return [].concat(segments || []).map(s => {
      if (typeof s === 'string' || typeof s === 'number') return String(s);
      if (s.f) return nomFraction(s.f[0], s.f[1]);
      if (s.g) return s.g;
      if (s.n !== undefined) return nombre(s.n);
      if (s.br) return ' ';
      return '';
    }).join('').replace(/\s+/g, ' ').trim();
  }

  D6.outils = {
    el, svg, vider, ajouter, hasard, choisir, melanger, indicesAuHasard,
    enLettres, pluriel, nomFraction, nombre, fractionEl, texte, oral
  };
})(window.D6);
