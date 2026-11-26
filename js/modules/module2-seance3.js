// Module 2, séance 3 : dixièmes et centièmes, les échanges (une barre vaut 10 petits carrés).
// Ce fichier est chargé après module2-fractions-decimales.js : il remplace la séance annoncée m2s3.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const F = D6.fractions;

  D6.ajouterErreurs({ 'echange': 'Ne fait pas les échanges entre unités, dixièmes et centièmes' });

  // Générateurs pour l'entraînement et le défi
  function genDecomposer() {
    return { type: 'carre', mode: 'decomposer', bandes: hasard(1, 9), cases: hasard(1, 9), consigne: ['Écrivez la fraction coloriée avec des dixièmes et des centièmes.'] };
  }
  function genRegrouper() {
    const b = hasard(1, 6), c = hasard(11, 19);
    const theme = choisir(['carre', 'monnaie']);
    return {
      type: 'echanges', theme, depart: [0, b, c], but: 'reduire', ecrire: 'centiemes',
      consigne: [theme === 'monnaie' ? `Vous avez ${b} pièces de 10 centimes et ${c} pièces de 1 centime. ` : `Sur le plateau : ${b} barres et ${c} petits carrés. `,
        'Faites les échanges pour avoir le moins de pièces possible, puis écrivez la fraction.']
    };
  }
  function genCompleter() {
    const k = hasard(1, 9);
    return Math.random() < 0.5
      ? { type: 'completer', a: [k, 10], b: [k * 10, 100], manque: 'num', facteur: false, consigne: ['Complétez pour que les deux fractions soient égales.'] }
      : { type: 'completer', a: [k * 10, 100], b: [k, 10], manque: 'num', facteur: false, consigne: ['Simplifiez : complétez pour que les deux fractions soient égales.'] };
  }
  function genSigne() {
    const k = hasard(1, 9);
    const b = choisir([[k * 10, 100], [k * 10 + hasard(1, 9), 100], [hasard(1, 9), 100], [(k - 1) * 10 + hasard(1, 9), 100]]);
    const [x, y] = Math.random() < 0.5 ? [[k, 10], b] : [b, [k, 10]];
    return { type: 'signe', a: x, b: y, figure: false, consigne: ['Complétez avec le signe <, > ou =.'] };
  }
  function genQuiARaison() {
    const a = hasard(2, 8), b = hasard(2, 8);
    return {
      type: 'choix',
      consigne: ['Ryan dit : « ', { f: [a, 10] }, ' + ', { f: [b, 100] }, ' = ', { f: [a + b, 110] }, '. » A-t-il raison ?'],
      options: [
        { texte: 'Oui, il a raison.', juste: false, erreur: 'centieme-dixieme', message: 'Dessinez-le sur le grand carré : combien de petits carrés en tout ?' },
        { texte: 'Non, il a tort.', juste: true }
      ],
      explication: [`${a} barres et ${b} petits carrés, cela fait ${a * 10 + b} petits carrés : `, { f: [a, 10] }, ' + ', { f: [b, 100] }, ' = ', { f: [a * 10 + b, 100] }, '.']
    };
  }

  function genRetirerUnite() {
    const r = hasard(1, 9);
    return {
      type: 'echanges', theme: 'carre', depart: [1, 0, 0], but: { retirer: 2, nombre: r }, ecrire: 'centiemes',
      consigne: [`Défi : il y a une plaque, c'est-à-dire une unité. Enlevez ${r} petits carrés, puis écrivez ce qui reste.`]
    };
  }
  function genPlusGrand() {
    const k = hasard(2, 8);
    const fr = melanger([[k, 10], [k * 10 - hasard(1, 9), 100], [hasard(1, 9), 100], [(k - 1) * 10 + hasard(1, 9), 100]]);
    const uniques = fr.filter((f, i) => fr.findIndex(g => F.comparer(f, g) === 0) === i);
    const max = uniques.reduce((m, f) => (F.comparer(f, m) > 0 ? f : m));
    return {
      type: 'choix',
      consigne: ['Défi : quelle est la plus grande de ces fractions ?'],
      options: uniques.map(f => (f === max
        ? { texte: [{ f }], juste: true }
        : { texte: [{ f }], juste: false, erreur: f[1] === 100 && f[0] > k ? 'centieme-dixieme' : 'comparaison', message: 'Écrivez-les toutes en centièmes pour les comparer.' })),
      aide: [{ f: [1, 10] }, ' = ', { f: [10, 100] }, ' : écrivez toutes les fractions en centièmes.'],
      explication: ['En centièmes : ', { f: [k, 10] }, ' = ', { f: [k * 10, 100] }, '. La plus grande est ', { f: max }, '.']
    };
  }

  D6.ajouterSeance('m2', {
    id: 'm2s3',
    titre: 'Dixièmes et centièmes : les échanges',
    resume: 'Une barre vaut 10 petits carrés.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'echanges', theme: 'carre', depart: [0, 4, 13], but: 'reduire', ecrire: 'centiemes',
            consigne: ['Sur le plateau : 4 barres et 13 petits carrés. Une barre vaut 10 petits carrés. Faites les échanges pour avoir le moins de pièces possible, puis écrivez la fraction.'],
            apres: ['10 petits carrés font une barre : 4 barres et 13 petits carrés, c\'est 5 barres et 3 petits carrés, soit ', { f: [53, 100] }, '.']
          },
          {
            type: 'echanges', theme: 'monnaie', depart: [0, 3, 14], but: 'reduire', ecrire: 'centiemes',
            consigne: ['Votre porte-monnaie contient 3 pièces de 10 centimes et 14 pièces de 1 centime. Échangez pour avoir le moins de pièces possible, puis écrivez la somme.'],
            apres: ['10 pièces de 1 centime valent une pièce de 10 centimes : il y a 44 centimes, soit ', { f: [44, 100] }, ' d\'euro.']
          },
          {
            type: 'echanges', theme: 'carre', depart: [0, 3, 0], but: { retirer: 2, nombre: 6 }, ecrire: 'centiemes',
            consigne: ['Il y a 3 barres. Enlevez 6 petits carrés, puis écrivez ce qui reste.'],
            apres: ['Pour enlever des petits carrés, on a cassé une barre en 10 petits carrés : il reste ', { f: [24, 100] }, '.']
          },
          {
            type: 'carre', mode: 'decomposer', bandes: 2, cases: 7,
            consigne: ['Le grand carré est l\'unité. Écrivez la fraction coloriée avec des dixièmes et des centièmes.'],
            apres: ['Les bandes entières sont les dixièmes, les petits carrés qui restent sont les centièmes.']
          },
          {
            type: 'echanges', theme: 'carre', depart: [1, 2, 0], but: { retirer: 1, nombre: 5 }, ecrire: 'dixiemes',
            consigne: ['Il y a une plaque, c\'est-à-dire une unité, et 2 barres. Enlevez 5 barres, puis écrivez ce qui reste.'],
            apres: ['Une plaque vaut 10 barres : on l\'a échangée pour pouvoir enlever 5 barres. Il reste ', { f: [7, 10] }, '.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Une unité, c\'est ', { g: '10 dixièmes' }, ' ; un dixième, c\'est ', { g: '10 centièmes' }, '.'],
              ['On peut échanger dans les deux sens : 10 petits carrés contre une barre, ou une barre contre 10 petits carrés.'],
              [{ f: [27, 100] }, ' = ', { f: [2, 10] }, ' + ', { f: [7, 100] }, ' : 2 dixièmes et 7 centièmes.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Ryan dit : « ', { f: [3, 10] }, ' + ', { f: [4, 100] }, ' = ', { f: [7, 110] }, '. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'centieme-dixieme', message: 'Dessinez-le sur le grand carré : combien de petits carrés en tout ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['3 barres et 4 petits carrés, cela fait 34 petits carrés : ', { f: [3, 10] }, ' + ', { f: [4, 100] }, ' = ', { f: [34, 100] }, '.']
          },
          { type: 'carre', mode: 'decomposer', bandes: 6, cases: 1, consigne: ['Écrivez la fraction coloriée avec des dixièmes et des centièmes.'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'carre', mode: 'decomposer', bandes: 4, cases: 9, consigne: ['Écrivez la fraction coloriée avec des dixièmes et des centièmes.'] },
          { type: 'completer', a: [6, 10], b: [60, 100], manque: 'num', facteur: true, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [80, 100], b: [8, 10], manque: 'num', facteur: false, consigne: ['Simplifiez : complétez pour que les deux fractions soient égales.'] },
          { type: 'signe', a: [3, 10], b: [25, 100], figure: false, consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'signe', a: [7, 100], b: [1, 10], figure: false, consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'ranger', fractions: [[4, 10], [35, 100], [9, 100], [52, 100]], consigne: ['Rangez ces fractions du plus petit au plus grand.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genDecomposer(), genDecomposer(), genRegrouper(), genCompleter(), genSigne(), genSigne(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genRetirerUnite(), genPlusGrand()] }
    ]
  });
})(window.D6);
