// Module 2, séance 1 : les dixièmes.
// Ce fichier est chargé après module2-fractions-decimales.js : il remplace la séance annoncée m2s1.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;

  const UNITE = 'Chaque bande représente une unité. ';
  const premieres = k => Array.from({ length: k }, (_, i) => i);

  D6.ajouterErreurs({ 'dixieme-dizaine': 'Confond dixième et dizaine' });

  // Générateurs pour l'entraînement et le défi
  function genColorier() {
    const k = Math.random() < 0.7 ? hasard(1, 9) : hasard(11, 19);
    return { type: 'colorier', parts: 10, unites: k > 10 ? 2 : 1, cible: k, consigne: [k > 10 ? UNITE : '', 'Coloriez ', { f: [k, 10] }, k > 10 ? '.' : ' de la bande.'] };
  }
  function genNommer() {
    const k = hasard(1, 9);
    return { type: 'nommer', parts: 10, colories: D6.outils.indicesAuHasard(10, k), phrase: false, consigne: ['Quelle fraction de la bande est coloriée ?'] };
  }
  function genPlacer() {
    const max = choisir([1, 2]);
    let g; do { g = hasard(1, 10 * max - 1); } while (g % 10 === 0);
    return { type: 'placer', max, den: 10, cibles: [[g, 10]], consigne: ['Placez ', { f: [g, 10] }, ' sur la droite graduée.'] };
  }
  function genLire() {
    const max = choisir([1, 2]);
    let g; do { g = hasard(1, 10 * max - 1); } while (g % 10 === 0);
    return { type: 'lire', max, den: 10, g, decomposer: g > 10, consigne: [g > 10 ? 'Quelle fraction correspond au point A ? Écrivez-la de deux façons.' : 'Quelle fraction correspond au point A ?'] };
  }
  function genSigne() {
    if (Math.random() < 0.5) {
      const [a, b] = melanger([...Array(19).keys()].map(i => i + 1)).slice(0, 2);
      return { type: 'signe', a: [a, 10], b: [b, 10], figure: false, consigne: ['Complétez avec le signe <, > ou =.'] };
    }
    const k = hasard(1, 9);
    const autre = choisir([[1, 2], [1, 1], [1, 5]]);
    const [a, b] = Math.random() < 0.5 ? [[k, 10], autre] : [autre, [k, 10]];
    return { type: 'signe', a, b, figure: Math.random() < 0.3, consigne: ['Complétez avec le signe <, > ou =.'] };
  }
  function genDecomposer() {
    const k = hasard(1, 2) * 10 + hasard(1, 9);
    return { type: 'decomposer', mode: 'decomposer', num: k, den: 10, figure: Math.random() < 0.4, consigne: ['Écrivez ', { f: [k, 10] }, ' avec un nombre entier et une fraction plus petite que 1.'] };
  }
  function genCompleter() {
    const [a, b] = choisir([[[1, 2], [5, 10]], [[1, 5], [2, 10]], [[2, 5], [4, 10]], [[3, 5], [6, 10]], [[4, 5], [8, 10]], [[3, 2], [15, 10]]]);
    return { type: 'completer', a, b, manque: 'num', facteur: false, consigne: ['Complétez pour que les deux fractions soient égales.'] };
  }

  function genPieces(n) {
    const options = [
      { texte: [{ f: [n, 10] }, ' d\'euro'], juste: true },
      { texte: [{ f: [10, n] }, ' d\'euro'], juste: false, erreur: 'inversion', message: 'Un euro, c\'est 10 pièces : quel est le nombre du bas ?' },
      { texte: [{ f: [n, 100] }, ' d\'euro'], juste: false, erreur: 'denominateur', message: 'Combien de pièces de 10 centimes faut-il pour faire 1 euro ?' }
    ];
    if (n > 10) options.push({ texte: ['1 + ', { f: [n - 10, 10] }, ' d\'euro'], juste: true });
    return {
      type: 'choix', multiple: n > 10,
      consigne: [`Défi : Léa a ${n} pièces de 10 centimes. Quelle fraction d'euro a-t-elle ?`, n > 10 ? ' Il peut y avoir plusieurs bonnes réponses.' : ''],
      options: melanger(options),
      erreurOubli: 'choix-faux', messageOubli: 'Il y a deux bonnes réponses.',
      aide: ['Une pièce de 10 centimes, c\'est ', { f: [1, 10] }, ' d\'euro.'],
      explication: n > 10
        ? [`${n} pièces, c'est `, { f: [n, 10] }, ' d\'euro : 10 pièces font 1 euro, et il en reste ', String(n - 10), ', donc 1 + ', { f: [n - 10, 10] }, '.']
        : [`${n} pièces de 10 centimes, c'est `, { f: [n, 10] }, ' d\'euro.']
    };
  }

  function genPlacerTrois() {
    const cibles = [];
    while (cibles.length < 3) {
      const g = hasard(1, 19);
      if (g !== 10 && !cibles.some(c => c[0] === g)) cibles.push([g, 10]);
    }
    if (!cibles.some(c => c[0] > 10)) cibles[0] = [hasard(11, 19), 10];
    if (new Set(cibles.map(c => c[0])).size < 3) return genPlacerTrois();
    return { type: 'placer', max: 2, den: 10, cibles, consigne: ['Défi : placez ces trois fractions sur la droite graduée.'] };
  }

  D6.ajouterSeance('m2', {
    id: 'm2s1',
    titre: 'Les dixièmes',
    resume: 'Une bande coupée en 10 parts égales.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'graduer', parts: 10, longueur: 10, regle: true, unite: 'cm',
            consigne: ['Cette bande mesure une unité, ici 10 cm. Coupez-la en 10 parts égales en vous aidant de la règle, et regardez la droite.'],
            apres: ['Chaque part mesure 1 cm : c\'est ', { g: 'un dixième' }, ' de la bande. Les coupes donnent les graduations en dixièmes.']
          },
          {
            type: 'tirelire', piece: 10, pieces: 13,
            consigne: ['Remplissez la tirelire avec des pièces de 10 centimes jusqu\'à avoir exactement 1 euro, puis complétez.'],
            apres: ['Dix pièces de 10 centimes font 1 euro : chaque pièce est un dixième d\'euro.']
          },
          {
            type: 'verre', den: 10, cible: 7, unite: 'litre',
            consigne: ['Cette bouteille contient 1 litre quand elle est pleine. Remplissez-la jusqu\'à ', { f: [7, 10] }, ' de litre.'],
            apres: ['Sept dixièmes de litre : il manque encore trois dixièmes pour remplir la bouteille.']
          },
          {
            type: 'colorier', parts: 10, cible: 4,
            consigne: ['Cette bande est partagée en 10 parts égales. Coloriez ', { f: [4, 10] }, ' de la bande.']
          },
          {
            type: 'colorier', parts: 10, unites: 2, cible: 13,
            consigne: [UNITE + 'Coloriez ', { f: [13, 10] }, '.'],
            apres: ['Dix dixièmes font une bande entière, et il en reste trois : ', { f: [13, 10] }, ' = 1 + ', { f: [3, 10] }, '.']
          },
          {
            type: 'sauter', max: 2, den: 10, cible: 13,
            consigne: ['La grenouille avance d\'un dixième d\'unité à chaque saut. Faites-la sauter jusqu\'à ', { f: [13, 10] }, '.'],
            apres: ['Au dixième saut, elle était sur 1 : dix dixièmes font une unité.']
          },
          {
            type: 'mur', cible: [1, 2], rangees: [1, 2, 5, 10],
            consigne: ['Un demi est colorié. Dans chaque rangée où c\'est possible, coloriez à partir de la gauche la même longueur.'],
            apres: ['Un demi, c\'est cinq dixièmes. Avec des cinquièmes, on ne tombe pas pile sur un demi.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            figure: { parts: 10, colories: [0, 1, 2] },
            lignes: [
              ['Quand on partage l\'unité en ', { g: '10 parts égales' }, ', chaque part est ', { g: 'un dixième' }, ' : ', { f: [1, 10] }, '. Ici, on a colorié ', { f: [3, 10] }, '.'],
              ['Dix dixièmes font une unité : ', { f: [10, 10] }, ' = 1. Une pièce de 10 centimes est un dixième d\'euro.'],
              ['Attention : un dixième est une petite part de l\'unité. Ce n\'est pas une dizaine, qui vaut 10.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            figure: { parts: 10, colories: [0] },
            consigne: ['Tom dit : « Un dixième, c\'est 10. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'dixieme-dizaine', message: 'Regardez la bande : la part coloriée est-elle plus grande que l\'unité ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['Un dixième est une toute petite part : l\'unité partagée en 10. Il est plus petit que 1. Dix, c\'est une dizaine d\'unités.']
          },
          {
            type: 'choix',
            figures: [
              { parts: 10, colories: [0], legende: [{ f: [1, 10] }] },
              { parts: 2, colories: [0], legende: [{ f: [1, 2] }] }
            ],
            consigne: ['Inès dit : « ', { f: [1, 10] }, ' est plus grand que ', { f: [1, 2] }, ', car 10 est plus grand que 2. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'grand-denominateur', message: 'Comparez les parts coloriées des deux bandes.' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['En partageant en 10, les parts sont bien plus petites qu\'en partageant en 2 : ', { f: [1, 10] }, ' < ', { f: [1, 2] }, '.']
          },
          { type: 'lire', max: 1, den: 10, g: 7, consigne: ['Quelle fraction correspond au point A ?'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'nommer', parts: 10, colories: [0, 1, 2, 3, 4, 5], consigne: ['Complétez les phrases avec les bons nombres.'] },
          { type: 'placer', max: 1, den: 10, cibles: [[3, 10]], consigne: ['Placez ', { f: [3, 10] }, ' sur la droite graduée.'] },
          { type: 'placer', max: 2, den: 10, cibles: [[16, 10]], consigne: ['Placez ', { f: [16, 10] }, ' sur la droite graduée.'] },
          { type: 'lire', max: 2, den: 10, g: 12, decomposer: true, consigne: ['Quelle fraction correspond au point A ? Écrivez-la de deux façons.'] },
          { type: 'decomposer', mode: 'decomposer', num: 13, den: 10, figure: true, consigne: ['Écrivez ', { f: [13, 10] }, ' avec un nombre entier et une fraction plus petite que 1.'] },
          { type: 'completer', a: [1, 2], b: [5, 10], manque: 'num', facteur: true, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [1, 5], b: [2, 10], manque: 'num', facteur: false, consigne: ['Complétez pour que les deux fractions soient égales.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genColorier(), genNommer(), genPlacer(), genLire(), genSigne(), genSigne(), genDecomposer(), genCompleter()])
      },
      { phase: 'defi', generer: () => [genPieces(hasard(3, 9)), genPieces(hasard(11, 15)), genPlacerTrois()] }
    ]
  });
})(window.D6);
