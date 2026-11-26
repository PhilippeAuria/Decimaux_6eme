// Module 1, séance 4 : comparer et ranger des fractions.
// Ce fichier est chargé après module1-fractions.js : il remplace la séance annoncée m1s4.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const F = D6.fractions;

  const PERSONNES = [
    { nom: 'Lina', il: 'elle' }, { nom: 'Tom', il: 'il' }, { nom: 'Sofia', il: 'elle' },
    { nom: 'Yanis', il: 'il' }, { nom: 'Chloé', il: 'elle' }, { nom: 'Malik', il: 'il' }
  ];

  // Deux fractions différentes, selon le cas de comparaison
  function paire(cas) {
    for (;;) {
      let a, b;
      if (cas === 'memeDen') { const n = hasard(3, 10); a = [hasard(1, n + 3), n]; b = [hasard(1, n + 3), n]; }
      if (cas === 'memeNum') { const k = hasard(1, 3); a = [k, hasard(2, 9)]; b = [k, hasard(2, 9)]; }
      if (cas === 'multiple') { const n = hasard(2, 5), m = n * choisir([2, 3]); a = [hasard(1, n - 1), n]; b = [hasard(1, m - 1), m]; }
      if (cas === 'un') { const n = hasard(2, 8); a = [hasard(1, 2 * n), n]; b = [1, 1]; }
      if (F.comparer(a, b) !== 0 || (cas === 'multiple' && Math.random() < 0.15)) return Math.random() < 0.5 ? [a, b] : [b, a];
    }
  }

  // Générateurs pour l'entraînement et le défi
  function genSigne(cas) {
    const [a, b] = paire(cas || choisir(['memeDen', 'memeNum', 'multiple', 'un']));
    return { type: 'signe', a, b, figure: Math.random() < 0.3, consigne: ['Complétez avec le signe <, > ou =.'] };
  }

  function genRanger() {
    const cas = choisir(['memeDen', 'memeNum']);
    const fractions = [];
    const n = hasard(5, 10), k = hasard(1, 3);
    while (fractions.length < 4) {
      const f = cas === 'memeDen' ? [hasard(1, n + 2), n] : [k, hasard(2, 10)];
      if (!fractions.some(g => F.comparer(f, g) === 0)) fractions.push(f);
    }
    return { type: 'ranger', fractions, consigne: ['Rangez ces fractions du plus petit au plus grand.'] };
  }

  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const k = 1;
    const [n1, n2] = melanger([2, 3, 4, 5, 6, 8, 10]).slice(0, 2).sort((x, y) => x - y);   // n1 < n2
    return {
      type: 'choix',
      figures: [
        { parts: n2, colories: [0], legende: [{ f: [k, n2] }] },
        { parts: n1, colories: [0], legende: [{ f: [k, n1] }] }
      ],
      consigne: [`${p.nom} dit : « `, { f: [k, n2] }, ' est plus grand que ', { f: [k, n1] }, `, car ${n2} est plus grand que ${n1}. » A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: false, erreur: 'grand-denominateur', message: 'Regardez les parts coloriées : laquelle est la plus longue ?' },
        { texte: `Non, ${p.il} a tort.`, juste: true }
      ],
      aide: ['Plus on partage la bande en beaucoup de parts, plus chaque part est petite.'],
      explication: [`Une bande partagée en ${n2} a des parts plus petites qu'une bande partagée en ${n1} : `, { f: [k, n2] }, ' < ', { f: [k, n1] }, '.']
    };
  }

  function genDroite() {
    const den = choisir([4, 5, 6, 8]);
    const [g1, g2] = melanger([...Array(2 * den - 1).keys()].map(i => i + 1)).slice(0, 2);
    const plusGrand = g1 > g2 ? 'A' : 'B';
    return {
      type: 'choix',
      droite: { max: 2, den, points: [{ g: g1, texte: 'A' }, { g: g2, texte: 'B' }] },
      consigne: ['Quel point correspond à la plus grande fraction ?'],
      options: [
        { texte: 'Le point A', juste: plusGrand === 'A', erreur: 'comparaison', message: 'Le plus grand nombre est le plus loin de 0.' },
        { texte: 'Le point B', juste: plusGrand === 'B', erreur: 'comparaison', message: 'Le plus grand nombre est le plus loin de 0.' }
      ],
      explication: ['Sur une droite graduée, plus un point est loin de 0, plus le nombre est grand : ',
        F.segment([Math.max(g1, g2), den]), ' > ', F.segment([Math.min(g1, g2), den]), '.']
    };
  }

  function genTarte() {
    const [p1, p2] = melanger(PERSONNES).slice(0, 2);
    const n = choisir([4, 3, 5]), m = 2 * n;
    const a = [hasard(1, n - 1), n];
    let b;
    do { b = [hasard(1, m - 1), m]; } while (b[0] === 2 * a[0] && Math.random() < 0.7);
    const c = F.comparer(a, b);
    return {
      type: 'choix',
      consigne: [`Défi : ${p1.nom} a mangé `, { f: a }, ` de la tarte, et ${p2.nom} `, { f: b }, ' de la même tarte. Qui en a mangé le plus ?'],
      options: [
        { texte: p1.nom, juste: c > 0, erreur: 'compare-num-sans-den', message: 'Les parts n\'ont pas la même taille : partagez d\'abord les deux tartes de la même façon.' },
        { texte: p2.nom, juste: c < 0, erreur: 'compare-num-sans-den', message: 'Les parts n\'ont pas la même taille : partagez d\'abord les deux tartes de la même façon.' },
        { texte: 'Autant l\'un que l\'autre', juste: c === 0, erreur: 'comparaison', message: 'Écrivez les deux fractions avec le même dénominateur.' }
      ],
      aide: ['Si on coupe chaque part de la première tarte en deux, les deux tartes sont partagées de la même façon.'],
      explication: [{ f: a }, ' = ', { f: [2 * a[0], m] }, ', et ', { f: [2 * a[0], m] }, ` ${F.signe(a, b)} `, { f: b }, '.']
    };
  }

  function genRangerDefi() {
    const n = choisir([2, 3, 4]), m = 2 * n;
    let fractions;
    do {
      fractions = [];
      while (fractions.length < 4) {
        const f = Math.random() < 0.5 ? [hasard(1, 2 * n), n] : [hasard(1, 2 * m), m];
        if (!fractions.some(g => F.comparer(f, g) === 0) && f[0] % f[1]) fractions.push(f);
      }
    } while (!fractions.some(f => f[0] > f[1]) || !fractions.some(f => f[0] < f[1]));
    return { type: 'ranger', fractions, consigne: ['Défi : rangez ces fractions du plus petit au plus grand.'] };
  }

  D6.ajouterSeance('m1', {
    id: 'm1s4',
    titre: 'Comparer des fractions',
    resume: 'Avec des bandes superposées.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'superposer', a: [3, 5], b: [4, 5],
            consigne: ['Coloriez les fractions demandées sur les deux bandes, puis superposez-les.'],
            apres: ['Les parts ont la même taille : quatre cinquièmes, c\'est une part de plus que trois cinquièmes.']
          },
          {
            type: 'comparer-parts', dens: [3, 5],
            consigne: ['Préférez-vous un tiers ou un cinquième de cette pizza ? Coupez les deux pizzas pour le savoir.'],
            apres: ['Plus on coupe la pizza en beaucoup de parts, plus chaque part est petite : un tiers est plus grand qu\'un cinquième.']
          },
          {
            type: 'course', max: 1, den: 8, cibles: [3, 5], noms: ['rouge', 'jaune'],
            consigne: ['Faites avancer chaque escargot jusqu\'à sa fraction, puis dites lequel est devant.'],
            apres: ['Sur la droite, le plus grand nombre est le plus loin de 0.']
          },
          {
            type: 'affiner', a: [2, 3], b: [5, 6],
            consigne: ['Les deux bandes ne sont pas partagées de la même façon. Pliez la bande A, puis comparez.'],
            apres: ['En pliant les tiers en deux, on obtient des sixièmes : deux tiers, c\'est quatre sixièmes.']
          },
          {
            type: 'ranger', rubans: true, fractions: [[2, 6], [5, 6], [1, 6], [4, 6]],
            consigne: ['Rangez ces rubans du plus court au plus long.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Avec le ', { g: 'même dénominateur' }, ', les parts ont la même taille : on compare les numérateurs. ', { f: [3, 5] }, ' < ', { f: [4, 5] }, '.'],
              ['Avec le ', { g: 'même numérateur' }, ', la fraction qui a le plus petit dénominateur est la plus grande, car ses parts sont plus grosses. ', { f: [1, 3] }, ' > ', { f: [1, 5] }, '.'],
              ['Sinon, on partage plus finement pour avoir le même dénominateur : ', { f: [2, 3] }, ' = ', { f: [4, 6] }, ' et ', { f: [4, 6] }, ' < ', { f: [5, 6] }, '.'],
              ['La pointe du signe < ou > est toujours du côté du plus petit nombre.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            figures: [
              { parts: 5, colories: [0], legende: [{ f: [1, 5] }] },
              { parts: 3, colories: [0], legende: [{ f: [1, 3] }] }
            ],
            consigne: ['Lina dit : « ', { f: [1, 5] }, ' est plus grand que ', { f: [1, 3] }, ', car 5 est plus grand que 3. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'grand-denominateur', message: 'Regardez les parts coloriées : laquelle est la plus longue ?' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['Un cinquième est une part plus petite qu\'un tiers : ', { f: [1, 5] }, ' < ', { f: [1, 3] }, '.']
          },
          {
            type: 'choix',
            droite: { max: 2, den: 4, points: [{ g: 7, texte: 'A' }, { g: 5, texte: 'B' }] },
            consigne: ['Quel point correspond à la plus grande fraction ?'],
            options: [
              { texte: 'Le point A', juste: true },
              { texte: 'Le point B', juste: false, erreur: 'comparaison', message: 'Le plus grand nombre est le plus loin de 0.' }
            ],
            explication: ['A correspond à ', { f: [7, 4] }, ' et B à ', { f: [5, 4] }, ' : ', { f: [7, 4] }, ' > ', { f: [5, 4] }, '.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'signe', a: [5, 7], b: [3, 7], figure: true, consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'signe', a: [1, 6], b: [1, 4], figure: true, consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'signe', a: [3, 4], b: [5, 8], figure: false, consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'signe', a: [7, 5], b: [1, 1], figure: false, consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'ranger', fractions: [[7, 9], [2, 9], [5, 9], [9, 9]], consigne: ['Rangez ces fractions du plus petit au plus grand.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genSigne('memeDen'), genSigne('memeNum'), genSigne('multiple'), genSigne('un'), genRanger(), genQuiARaison(), genDroite()])
      },
      { phase: 'defi', generer: () => [genTarte(), genRangerDefi()] }
    ]
  });
})(window.D6);
