// La droite graduée : l'unité (de 0 à 1) est partagée en parts égales, comme la bande posée dessus.
// Les positions sont comptées en graduations depuis 0 : la graduation g vaut g / den.
// Même largeur et mêmes marges que la bande (bande.js) : une bande d'une unité tombe pile entre 0 et 1.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { svg, nomFraction } = D6.outils;
  const LARGEUR = 600;
  const MARGE = 14;
  const Y = 78;          // hauteur de la droite
  const HAUTEUR = 124;

  // Fraction écrite avec une barre horizontale, dans le dessin
  function fractionSvg(x, yHaut, a, b, classe) {
    return svg('g', { class: 'frac-svg ' + (classe || '') }, [
      svg('text', { x, y: yHaut + 14, 'text-anchor': 'middle' }, String(a)),
      svg('line', { x1: x - 11, x2: x + 11, y1: yHaut + 19, y2: yHaut + 19 }),
      svg('text', { x, y: yHaut + 35, 'text-anchor': 'middle' }, String(b))
    ]);
  }

  // Petite grenouille dessinée (pas d'image externe)
  function grenouille(x, classe, monte) {
    return svg('g', { class: 'grenouille ' + (classe || ''), transform: `translate(${x} ${Y - 16 - (monte || 0)})` }, [
      svg('ellipse', { cx: 0, cy: 0, rx: 15, ry: 11 }),
      svg('circle', { cx: -7, cy: -10, r: 5 }),
      svg('circle', { cx: 7, cy: -10, r: 5 }),
      svg('circle', { cx: -7, cy: -10, r: 2, class: 'oeil' }),
      svg('circle', { cx: 7, cy: -10, r: 2, class: 'oeil' })
    ]);
  }

  // Petit escargot dessiné
  function escargot(x, classe, monte) {
    return svg('g', { class: 'escargot ' + (classe || ''), transform: `translate(${x} ${Y - 12 - (monte || 0)})` }, [
      svg('path', { d: 'M -22 6 Q -24 -2 -14 -2 L 6 -2 Q 12 -2 12 6 Z', class: 'corps' }),
      svg('line', { x1: 8, y1: -2, x2: 12, y2: -14, class: 'antenne' }),
      svg('line', { x1: 4, y1: -2, x2: 5, y2: -14, class: 'antenne' }),
      svg('circle', { cx: -10, cy: -8, r: 11, class: 'coquille' }),
      svg('path', { d: 'M -10 -8 m -5 0 a 5 5 0 1 0 5 -5', class: 'spirale' })
    ]);
  }

  // options :
  //   max : nombre d'unités (la droite va de 0 à max) ; den : graduations par unité (0 ou 1 : seulement les entiers)
  //   visibles : graduations à dessiner (toutes par défaut) ; projections : pointillés au-dessus des graduations visibles
  //   marques : entiers écrits sous la droite (tous par défaut) ; etiquettes : fractions écrites sous les graduations
  //   debut : nombre écrit sous la première graduation (0 par défaut) ; decimales : étiquettes en écriture décimale (0,1 ; 0,2...)
  //   numeros : espaces numérotés (aide) ; sauts : arcs de 0 jusqu'à la graduation sauts ; grenouille : sa graduation
  //   longueur : bande colorée de 0 jusqu'à cette graduation (curseur)
  //   trajets : [{ sauts, pas, classe, haut }] et grenouilles : [{ g, classe, monte }] : plusieurs grenouilles
  //   escargots : [{ g, classe, monte }]
  //   grandes : un trait plus long toutes les « grandes » graduations (mètre ruban), texteGrandes(g) : leur texte
  //   points : [{ g, frac: [a, b] ou texte, classe, dessous (fraction écrite sous la droite) }] ; surClic(g) : graduations cliquables ; choisie : graduation en surbrillance
  function dessiner(options) {
    const o = Object.assign({ max: 1, den: 1, points: [] }, options);
    const den = Math.max(1, o.den);
    const T = o.max * den;
    const u = (LARGEUR - 2 * MARGE) / T;
    const x = g => MARGE + g * u;
    const visibles = o.visibles ? new Set(o.visibles.concat([0, T]).concat(Array.from({ length: o.max + 1 }, (_, i) => i * den))) : null;
    const marques = o.marques || Array.from({ length: o.max + 1 }, (_, i) => i);

    const racine = svg('svg', {
      viewBox: `0 0 ${LARGEUR} ${HAUTEUR}`, class: 'droite' + (o.surClic ? ' cliquable' : ''),
      role: 'img', 'aria-label': description(o, T)
    });

    if (o.numeros) {
      for (let g = 0; g < T; g++) {
        racine.appendChild(svg('rect', { x: x(g) + 2, y: Y - 14, width: u - 4, height: 14, rx: 3, class: 'espace' + (g % 2 ? ' impair' : '') }));
        if (u >= 16) racine.appendChild(svg('text', { x: x(g) + u / 2, y: Y - 18, class: 'numero-espace', 'text-anchor': 'middle' }, String(g + 1)));
      }
    }

    racine.appendChild(svg('line', { x1: x(0) - 6, x2: x(T) + 8, y1: Y, y2: Y, class: 'axe' }));

    for (let g = 0; g <= T; g++) {
      if (visibles && !visibles.has(g)) continue;
      const entier = g % den === 0;
      const grande = !entier && o.grandes && g % o.grandes === 0;
      racine.appendChild(svg('line', { x1: x(g), x2: x(g), y1: Y - (entier ? 13 : grande ? 11 : 9), y2: Y + (entier ? 13 : grande ? 11 : o.grandes ? 5 : 9), class: entier ? 'grad grad-entier' : grande ? 'grad grad-grande' : 'grad' }));
      if (grande && o.texteGrandes) racine.appendChild(svg('text', { x: x(g), y: Y + 28, class: 'texte-grande', 'text-anchor': 'middle' }, o.texteGrandes(g)));
      if (o.projections && !entier) {
        racine.appendChild(svg('line', { x1: x(g), x2: x(g), y1: 0, y2: Y - 10, class: 'projection' }));
      }
      if (entier && marques.includes(g / den)) {
        racine.appendChild(svg('text', { x: x(g), y: Y + 34, class: 'marque', 'text-anchor': 'middle' }, String((o.debut || 0) + g / den)));
      } else if (o.etiquettes && !entier && o.decimales) {
        racine.appendChild(svg('text', { x: x(g), y: Y + 28, class: 'texte-grande', 'text-anchor': 'middle' }, D6.decimaux.valeurTexte(o.debut || 0, g, den)));
      } else if (o.etiquettes && !entier) {
        racine.appendChild(fractionSvg(x(g), Y + 12, g, den, 'frac-petite'));
      }
    }

    if (o.longueur) {
      racine.appendChild(svg('rect', { x: x(0), y: Y - 30, width: o.longueur * u, height: 22, rx: 4, class: 'bande-longueur' }));
    }

    (o.trajets || []).forEach(t => {
      for (let i = 0; i < t.sauts; i++) {
        const a = x(i * t.pas), b = x((i + 1) * t.pas);
        racine.appendChild(svg('path', { d: `M ${a} ${Y - 4} Q ${(a + b) / 2} ${Y - (t.haut || 46)} ${b} ${Y - 4}`, class: 'saut ' + (t.classe || '') }));
      }
    });

    if (o.sauts) {
      for (let i = 0; i < o.sauts; i++) {
        racine.appendChild(svg('path', { d: `M ${x(i)} ${Y - 4} Q ${(x(i) + x(i + 1)) / 2} ${Y - 46} ${x(i + 1)} ${Y - 4}`, class: 'saut' }));
      }
    }

    if (o.choisie !== undefined && o.choisie !== null) {
      racine.appendChild(svg('circle', { cx: x(o.choisie), cy: Y, r: 11, class: 'choisie' }));
    }

    o.points.forEach(p => {
      const classe = 'point ' + (p.classe || '');
      racine.appendChild(svg('circle', { cx: x(p.g), cy: Y, r: 7, class: classe }));
      if (p.frac) racine.appendChild(fractionSvg(x(p.g), p.dessous ? Y + 12 : 2, p.frac[0], p.frac[1], p.classe));
      else if (p.texte) racine.appendChild(svg('text', { x: x(p.g), y: Y - 22, class: 'nom-point ' + (p.classe || ''), 'text-anchor': 'middle' }, p.texte));
    });

    if (o.grenouille !== undefined && o.grenouille !== null) racine.appendChild(grenouille(x(o.grenouille)));
    (o.grenouilles || []).forEach(gr => racine.appendChild(grenouille(x(gr.g), gr.classe, gr.monte)));
    (o.escargots || []).forEach(e => racine.appendChild(escargot(x(e.g), e.classe, e.monte)));

    if (o.surClic) {
      for (let g = 0; g <= T; g++) {
        const cible = svg('rect', {
          x: x(g) - Math.max(u / 2, 8), y: Y - 30, width: Math.max(u, 16), height: 60, class: 'cible-grad',
          tabindex: 0, role: 'button', 'aria-label': `Graduation ${g} en partant de 0`
        });
        cible.addEventListener('click', () => o.surClic(g));
        cible.addEventListener('keydown', ev => {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); o.surClic(g); }
        });
        racine.appendChild(cible);
      }
    }
    return racine;
  }

  function description(o, T) {
    const den = Math.max(1, o.den);
    let d = `Droite graduée de 0 à ${o.max}`;
    if (den > 1 && !o.visibles) d += `, chaque unité partagée en ${den} parts égales`;
    const points = o.points.filter(p => p.texte).map(p => `point ${p.texte}`);
    if (points.length) d += ', avec le ' + points.join(', le ');
    if (o.grenouille !== undefined && o.grenouille !== null) d += `, la grenouille est à ${o.grenouille ? nomFraction(o.grenouille, den) : '0'}`;
    return d + (T ? '.' : '');
  }

  D6.droite = { dessiner, LARGEUR, MARGE, Y };
})(window.D6);
