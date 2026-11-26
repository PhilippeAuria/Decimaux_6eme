// La bande unité : tablette de chocolat, ruban ou bande de papier, que l'on coupe, colorie et mesure.
// C'est l'objet concret qui sert de fil rouge, des fractions jusqu'aux problèmes.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { svg, el } = D6.outils;
  const LARGEUR = 600;
  const MARGE = 14;
  const HAUTEUR_REGLE = 34;

  const OBJETS = Object.freeze({
    chocolat: { hauteur: 84, classe: 'obj-chocolat', carreaux: true, lignes: 2 },
    ruban: { hauteur: 44, classe: 'obj-ruban', carreaux: false, lignes: 1 },
    bande: { hauteur: 64, classe: 'obj-bande', carreaux: false, lignes: 1 }
  });

  // Couleurs des personnages, reprises pour leurs parts
  const COULEURS = ['#e4572e', '#2e86de', '#20a45a', '#9b59b6', '#f0a202', '#16a2b8', '#d6336c', '#6c757d', '#8d6e3f', '#5c7cfa'];

  function bornes(longueur, coupes) { return [0].concat(coupes.slice().sort((a, b) => a - b), [longueur]); }

  function parts(longueur, coupes) {
    const b = bornes(longueur, coupes);
    return b.slice(0, -1).map((debut, i) => ({ debut, fin: b[i + 1], taille: b[i + 1] - debut }));
  }

  // options : longueur, coupes, objet, colories (indices des parts), couleursParts, ecart,
  //           regle, unite, numeros, etiquettesParts, surClicPart(i), surClicPosition(pos)
  function dessiner(options) {
    const o = Object.assign({ objet: 'bande', coupes: [], colories: [], ecart: 0, regle: false }, options);
    const obj = OBJETS[o.objet];
    const L = o.longueur;
    const lesParts = parts(L, o.coupes);
    const ecartTotal = o.ecart * (lesParts.length - 1);
    const u = (LARGEUR - 2 * MARGE - ecartTotal) / L;
    const H = obj.hauteur;
    const hautTotal = H + 20 + (o.regle ? HAUTEUR_REGLE : 0);
    const x = (pos, i) => MARGE + pos * u + i * o.ecart;

    const racine = svg('svg', {
      viewBox: `0 0 ${LARGEUR} ${hautTotal}`, class: 'bande ' + obj.classe + (o.surClicPosition ? ' coupable' : ''),
      role: 'img', 'aria-label': description(o, lesParts)
    });
    const haut = 10;

    lesParts.forEach((p, i) => {
      const colorie = o.colories.includes(i);
      const couleur = o.couleursParts ? o.couleursParts[i] : null;
      const rect = svg('rect', {
        x: x(p.debut, i), y: haut, width: p.taille * u, height: H, rx: 4,
        class: 'part' + (colorie ? ' coloriee' : '') + (o.surClicPart ? ' cliquable' : ''),
        'data-part': i
      });
      if (couleur) rect.style.fill = couleur;
      racine.appendChild(rect);
      if (obj.carreaux) dessinerCarreaux(racine, p, i, x, u, haut, H, obj.lignes);
      if (o.etiquettesParts && o.etiquettesParts[i] !== undefined) {
        racine.appendChild(svg('text', {
          x: x(p.debut, i) + p.taille * u / 2, y: haut + H / 2 + 7, class: 'part-texte', 'text-anchor': 'middle'
        }, String(o.etiquettesParts[i])));
      }
      if (o.surClicPart) rect.addEventListener('click', () => o.surClicPart(i));
    });

    if (o.ecart === 0) {
      o.coupes.forEach(c => racine.appendChild(svg('line', {
        x1: x(c, 0), x2: x(c, 0), y1: haut - 6, y2: haut + H + 6, class: 'coupe'
      })));
    }

    if (o.regle) dessinerRegle(racine, L, x, haut + H + 12, o.unite);

    let apercu = null;
    if (o.surClicPosition) {
      apercu = svg('line', { x1: 0, x2: 0, y1: haut - 8, y2: haut + H + 8, class: 'apercu-coupe', visibility: 'hidden' });
      racine.appendChild(apercu);
      const position = ev => {
        const r = racine.getBoundingClientRect();
        const vx = (ev.clientX - r.left) * (LARGEUR / r.width);
        const pos = Math.round((vx - MARGE) / u);
        return pos > 0 && pos < L ? pos : null;
      };
      racine.addEventListener('pointermove', ev => {
        const pos = position(ev);
        if (pos === null) { apercu.setAttribute('visibility', 'hidden'); return; }
        apercu.setAttribute('x1', x(pos, 0));
        apercu.setAttribute('x2', x(pos, 0));
        apercu.setAttribute('visibility', 'visible');
      });
      racine.addEventListener('pointerleave', () => apercu.setAttribute('visibility', 'hidden'));
      racine.addEventListener('click', ev => { const pos = position(ev); if (pos !== null) o.surClicPosition(pos); });
    }
    return racine;
  }

  function dessinerCarreaux(racine, p, i, x, u, haut, H, lignes) {
    for (let k = 1; k < p.taille; k++) {
      racine.appendChild(svg('line', { x1: x(p.debut + k, i), x2: x(p.debut + k, i), y1: haut + 3, y2: haut + H - 3, class: 'carreau' }));
    }
    for (let l = 1; l < lignes; l++) {
      const y = haut + (H * l) / lignes;
      racine.appendChild(svg('line', { x1: x(p.debut, i) + 3, x2: x(p.fin, i) - 3, y1: y, y2: y, class: 'carreau' }));
    }
  }

  function dessinerRegle(racine, L, x, y, unite) {
    racine.appendChild(svg('line', { x1: x(0, 0), x2: x(L, 0), y1: y, y2: y, class: 'regle' }));
    for (let k = 0; k <= L; k++) {
      racine.appendChild(svg('line', { x1: x(k, 0), x2: x(k, 0), y1: y, y2: y + 8, class: 'regle' }));
      racine.appendChild(svg('text', { x: x(k, 0), y: y + 22, class: 'regle-texte', 'text-anchor': 'middle' }, String(k)));
    }
    if (unite) racine.appendChild(svg('text', { x: x(L, 0) + 4, y: y + 8, class: 'regle-texte', 'text-anchor': 'start' }, unite));
  }

  function description(o, lesParts) {
    const nom = { chocolat: 'Tablette de chocolat', ruban: 'Ruban', bande: 'Bande' }[o.objet];
    const egales = lesParts.every(p => p.taille === lesParts[0].taille);
    let d = `${nom} partagée en ${lesParts.length} part${lesParts.length > 1 ? 's' : ''}`;
    if (lesParts.length > 1) d += egales ? ' égales' : ' de tailles différentes';
    if (o.colories.length) d += `, ${o.colories.length} coloriée${o.colories.length > 1 ? 's' : ''}`;
    return d + '.';
  }

  // Figure d'un exercice. Deux écritures possibles :
  // - { longueur, coupes, ... } : une seule bande, coupée où l'on veut (voir dessiner) ;
  // - { parts, unites, ... } : une ou plusieurs bandes identiques (les unités), chacune partagée en parts égales,
  //   pour les fractions plus grandes que 1. Les parts sont numérotées à la suite d'une bande à l'autre :
  //   colories, surClicPart et numeros utilisent cette numérotation.
  function figure(options) {
    const o = Object.assign({ unites: 1, colories: [], objet: 'bande' }, options);
    const n = o.parts;
    if (!n) return dessiner(o);
    const coupes = Array.from({ length: n - 1 }, (_, i) => i + 1);
    const nom = { chocolat: 'tablettes', ruban: 'rubans', bande: 'bandes' }[o.objet];
    const pile = el('div', {
      class: 'pile-unites', role: 'group',
      'aria-label': o.unites > 1
        ? `${o.unites} ${nom} identiques, chacune partagée en ${n} parts égales ; ${o.colories.length} parts coloriées en tout.`
        : null
    });
    for (let u = 0; u < o.unites; u++) {
      const base = u * n;
      pile.appendChild(dessiner({
        longueur: n, coupes, objet: o.objet,
        colories: o.colories.filter(i => i >= base && i < base + n).map(i => i - base),
        etiquettesParts: o.numeros ? coupes.concat([n]).map(k => base + k) : null,
        surClicPart: o.surClicPart ? i => o.surClicPart(base + i) : null
      }));
    }
    return pile;
  }

  // Petits personnages qui se partagent l'objet
  function personnages(noms) {
    return el('div', { class: 'personnages', 'aria-label': 'Les personnes qui partagent : ' + noms.join(', ') },
      noms.map((nom, i) => {
        const figure = svg('svg', { viewBox: '0 0 40 52', class: 'personnage', 'aria-hidden': 'true' }, [
          svg('circle', { cx: 20, cy: 12, r: 9 }),
          svg('path', { d: 'M5 50 Q5 26 20 26 Q35 26 35 50 Z' })
        ]);
        figure.style.fill = COULEURS[i % COULEURS.length];
        return el('div', { class: 'perso' }, [figure, el('span', { text: nom })]);
      }));
  }

  D6.bande = { dessiner, figure, parts, personnages, COULEURS };
})(window.D6);
