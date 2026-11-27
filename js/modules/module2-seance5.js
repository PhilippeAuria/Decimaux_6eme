// Module 2, séance 5 : décomposer une fraction décimale (23 dixièmes, c'est 2 unités et 3 dixièmes).
// Ce fichier est chargé après module2-fractions-decimales.js : il remplace la séance annoncée m2s5.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;

  D6.ajouterErreurs({ 'decomposition-rang': 'Se trompe en décomposant en unités, dixièmes, centièmes' });

  // Générateurs pour l'entraînement et le défi
  function genDecomposer() {
    const den = choisir([10, 100, 100, 1000]);
    const k = den === 10 ? hasard(11, 99) : den === 100 ? hasard(101, 999) : hasard(1001, 9999);
    return { type: 'rangs', mode: 'decomposer', k, den, consigne: ['Décomposez cette fraction en unités, dixièmes, centièmes...'] };
  }
  function genRecomposer() {
    const den = choisir([10, 100, 1000]);
    const k = den === 10 ? hasard(11, 99) : den === 100 ? hasard(101, 999) : hasard(1001, 9999);
    return { type: 'rangs', mode: 'recomposer', k, den, consigne: ['Écrivez cette somme avec une seule fraction.'] };
  }
  function genPlateau() {
    const theme = choisir(['carre', 'monnaie']);
    const b = hasard(10, 19), c = hasard(10, 29);
    return {
      type: 'echanges', theme, depart: [0, b, c], niveaux: [0, 1, 2], but: 'reduire', ecrire: 'rangs',
      consigne: [theme === 'monnaie' ? `Vous avez ${b} pièces de 10 centimes et ${c} pièces de 1 centime. ` : `Sur le plateau : ${b} barres et ${c} petits carrés. `,
        'Faites tous les échanges possibles, puis complétez.']
    };
  }
  function genDecomposerSimple() {
    const k = hasard(11, 59);
    return { type: 'decomposer', mode: 'decomposer', num: k, den: 10, figure: Math.random() < 0.4, consigne: ['Écrivez ', { f: [k, 10] }, ' avec un nombre entier et une fraction plus petite que 1.'] };
  }
  function genQuiARaison() {
    const e = hasard(1, 5), d = hasard(1, 9);
    return {
      type: 'choix',
      consigne: ['Inès dit : « ', String(e), ' + ', { f: [d, 10] }, ' = ', { f: [e + d, 10] }, '. » A-t-elle raison ?'],
      options: [
        { texte: 'Oui, elle a raison.', juste: false, erreur: 'conversion', message: `Une unité, c'est combien de dixièmes ?` },
        { texte: 'Non, elle a tort.', juste: true }
      ],
      explication: [`${e} ${e > 1 ? 'unités' : 'unité'}, c'est ${e * 10} dixièmes : `, String(e), ' + ', { f: [d, 10] }, ' = ', { f: [e * 10 + d, 10] }, '.']
    };
  }

  function genCombienUnites() {
    const k = hasard(101, 999);
    const e = Math.floor(k / 100);
    const options = melanger([...new Set([e, Math.floor(k / 10), k, k % 100])]).map(v => (v === e
      ? { texte: `${v} ${v > 1 ? 'unités' : 'unité'}`, juste: true }
      : { texte: `${v} unités`, juste: false, erreur: 'decomposition-rang', message: 'Une unité, c\'est 100 centièmes.' }));
    return {
      type: 'choix',
      consigne: [`Défi : dans ${k} centièmes, combien y a-t-il d'unités entières ?`],
      options,
      aide: ['Une unité, c\'est 100 centièmes : combien de fois 100 dans ce nombre ?'],
      explication: [{ f: [k, 100] }, ` = ${e} + `, { f: [k % 100, 100] }, ` : ${e} ${e > 1 ? 'unités entières' : 'unité entière'}.`]
    };
  }

  D6.ajouterSeance('m2', {
    id: 'm2s5',
    titre: 'Décomposer une fraction décimale',
    resume: '23 dixièmes, c\'est 2 unités et 3 dixièmes.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'echanges', theme: 'carre', depart: [0, 23, 0], niveaux: [0, 1], but: 'reduire', ecrire: 'rangs',
            consigne: ['Sur le plateau : 23 barres, c\'est-à-dire 23 dixièmes. 10 barres font une plaque, une unité. Faites les échanges, puis complétez.'],
            apres: ['23 dixièmes, c\'est 2 unités et 3 dixièmes : ', { f: [23, 10] }, ' = 2 + ', { f: [3, 10] }, '.']
          },
          {
            type: 'decomposer', mode: 'decomposer', num: 23, den: 10, figure: true,
            consigne: ['Chaque bande est une unité. Écrivez ', { f: [23, 10] }, ' avec un nombre entier et une fraction plus petite que 1.']
          },
          {
            type: 'echanges', theme: 'carre', depart: [0, 12, 15], niveaux: [0, 1, 2], but: 'reduire', ecrire: 'rangs',
            consigne: ['Sur le plateau : 12 barres et 15 petits carrés. Faites tous les échanges possibles, puis complétez.'],
            apres: ['12 barres et 15 petits carrés, c\'est 1 unité, 3 dixièmes et 5 centièmes : ', { f: [135, 100] }, ' = 1 + ', { f: [3, 10] }, ' + ', { f: [5, 100] }, '.']
          },
          {
            type: 'echanges', theme: 'monnaie', depart: [0, 14, 23], niveaux: [0, 1, 2], but: 'reduire', ecrire: 'rangs',
            consigne: ['Le porte-monnaie contient 14 pièces de 10 centimes et 23 pièces de 1 centime. Échangez pour avoir le moins de pièces possible, puis complétez.'],
            apres: ['163 centimes, c\'est 1 euro, 6 pièces de 10 centimes et 3 pièces de 1 centime.']
          },
          {
            type: 'rangs', mode: 'decomposer', k: 347, den: 100,
            consigne: ['Décomposez cette fraction en unités, dixièmes et centièmes.'],
            apres: ['3 unités, 4 dixièmes et 7 centièmes : chaque chiffre de 347 donne un rang.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              [{ f: [23, 10] }, ' = 2 + ', { f: [3, 10] }, ' : 23 dixièmes, c\'est 2 unités et 3 dixièmes.'],
              [{ f: [347, 100] }, ' = 3 + ', { f: [4, 10] }, ' + ', { f: [7, 100] }, ' : 3 unités, 4 dixièmes et 7 centièmes.'],
              ['Dans l\'autre sens, on convertit tout dans la plus petite unité : 2 + ', { f: [3, 10] }, ' = ', { f: [20, 10] }, ' + ', { f: [3, 10] }, ' = ', { f: [23, 10] }, '.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Inès dit : « 2 + ', { f: [3, 10] }, ' = ', { f: [5, 10] }, '. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'conversion', message: 'Une unité, c\'est combien de dixièmes ?' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['2 unités, c\'est 20 dixièmes : 2 + ', { f: [3, 10] }, ' = ', { f: [23, 10] }, '.']
          },
          {
            type: 'choix',
            consigne: ['Malik dit : « Dans ', { f: [23, 10] }, ', il y a 23 unités. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'decomposition-rang', message: 'Ce sont des dixièmes : 10 dixièmes font une unité.' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['Il y a 23 dixièmes, c\'est-à-dire 2 unités et 3 dixièmes.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'rangs', mode: 'decomposer', k: 56, den: 10, consigne: ['Décomposez cette fraction en unités et dixièmes.'] },
          { type: 'rangs', mode: 'decomposer', k: 408, den: 100, consigne: ['Décomposez cette fraction en unités, dixièmes et centièmes.'] },
          { type: 'rangs', mode: 'recomposer', k: 327, den: 100, consigne: ['Écrivez cette somme avec une seule fraction.'] },
          { type: 'rangs', mode: 'recomposer', k: 45, den: 10, consigne: ['Écrivez cette somme avec une seule fraction.'] },
          { type: 'rangs', mode: 'decomposer', k: 2154, den: 1000, consigne: ['Décomposez cette fraction en unités, dixièmes, centièmes et millièmes.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genDecomposer(), genDecomposer(), genRecomposer(), genRecomposer(), genPlateau(), genDecomposerSimple(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genCombienUnites(), { type: 'rangs', mode: 'recomposer', k: hasard(1, 9) * 1000 + hasard(1, 9) * 100 + hasard(1, 9), den: 1000, consigne: ['Défi : écrivez cette somme avec une seule fraction.'] }] }
    ]
  });
})(window.D6);
