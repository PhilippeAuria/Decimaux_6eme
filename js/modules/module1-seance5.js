// Module 1, séance 5 : des fractions égales.
// Ce fichier est chargé après module1-fractions.js : il remplace la séance annoncée m1s5.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const F = D6.fractions;

  const PERSONNES = [
    { nom: 'Noah', il: 'il' }, { nom: 'Inès', il: 'elle' }, { nom: 'Kenzo', il: 'il' },
    { nom: 'Jade', il: 'elle' }, { nom: 'Enzo', il: 'il' }, { nom: 'Anaïs', il: 'elle' }
  ];

  // Une fraction irréductible simple, plus petite que 1
  function fractionSimple() {
    for (;;) {
      const n = hasard(2, 6), k = hasard(1, n - 1);
      if (F.pgcd(k, n) === 1) return [k, n];
    }
  }

  // Générateurs pour l'entraînement et le défi
  function genCompleter(simplifier) {
    const [k, n] = fractionSimple();
    const f = hasard(2, simplifier ? 4 : 5);
    const grand = [k * f, n * f];
    const [a, b] = simplifier ? [grand, [k, n]] : [[k, n], grand];
    const manque = choisir(['num', 'den']);
    return {
      type: 'completer', a, b, manque, facteur: Math.random() < 0.3,
      consigne: [simplifier ? 'Simplifiez : complétez pour que les deux fractions soient égales.' : 'Complétez pour que les deux fractions soient égales.']
    };
  }

  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const [k, n] = fractionSimple();
    const ajoute = Math.random() < 0.6;
    const f = hasard(2, 3);
    const dit = ajoute ? [k + f, n + f] : [k * f, n * f];
    return {
      type: 'choix',
      figures: [
        { parts: n, colories: Array.from({ length: k }, (_, j) => j), legende: [{ f: [k, n] }] },
        { parts: dit[1], colories: Array.from({ length: dit[0] }, (_, j) => j), legende: [{ f: dit }] }
      ],
      consigne: [`${p.nom} dit : « `, { f: [k, n] }, ' = ', { f: dit }, `, car j'ai ${ajoute ? `ajouté ${f}` : `multiplié par ${f}`} en haut et en bas. » A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: !ajoute, erreur: 'ajoute-meme-nombre', message: 'Comparez les longueurs coloriées des deux bandes.' },
        { texte: `Non, ${p.il} a tort.`, juste: ajoute, erreur: 'fraction-egale', message: 'Comparez les longueurs coloriées des deux bandes.' }
      ],
      explication: ajoute
        ? ['Les longueurs coloriées ne sont pas les mêmes : ajouter le même nombre en haut et en bas ne donne pas une fraction égale.']
        : ['Les longueurs coloriées sont les mêmes : en multipliant en haut et en bas par le même nombre, on obtient une fraction égale.']
    };
  }

  function genAssocier() {
    const choisies = [];
    while (choisies.length < 3) {
      const fr = fractionSimple();
      if (!choisies.some(c => F.comparer(c, fr) === 0)) choisies.push(fr);
    }
    return {
      type: 'associer', melanger: false,
      paires: choisies.map(([k, n]) => { const f = hasard(2, 3); return { figure: [k * f, n * f], fraction: [k, n] }; }),
      consigne: ['Placez chaque fraction à côté de la bande qui lui correspond.']
    };
  }

  const DIXIEMES = [[[1, 2], 10], [[3, 5], 10], [[1, 4], 100], [[3, 4], 100], [[2, 5], 10], [[7, 20], 100], [[1, 5], 10], [[9, 50], 100]];
  function genDixiemes([a, d]) {
    const [k, n] = a;
    return {
      type: 'completer', a, b: [k * d / n, d], manque: 'num', facteur: false,
      consigne: ['Défi : écrivez cette fraction avec le dénominateur ', String(d), '.']
    };
  }

  function genIntrus() {
    const [k, n] = fractionSimple();
    const egales = melanger([2, 3, 4, 5]).slice(0, 3).map(f => [k * f, n * f]);
    const f = hasard(2, 4);
    const intrus = choisir([[k + f, n + f], [k * f, n * f + 1], [k * f + 1, n * f]]);
    const options = melanger(egales.map(e => ({ texte: [{ f: e }], juste: false, erreur: 'fraction-egale', message: 'Cette fraction est égale aux autres : simplifiez-la pour voir.' }))
      .concat([{ texte: [{ f: intrus }], juste: true }]));
    return {
      type: 'choix',
      consigne: ['Défi : trois de ces fractions sont égales. Trouvez l\'intrus.'],
      options,
      aide: ['Essayez de simplifier chaque fraction.'],
      explication: ['Les trois autres sont égales à ', { f: [k, n] }, '. ', { f: intrus }, ' n\'est pas égale à ', { f: [k, n] }, '.']
    };
  }

  D6.ajouterSeance('m1', {
    id: 'm1s5',
    titre: 'Des fractions égales',
    resume: 'Deux écritures pour la même part.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'replier', mode: 'plier', a: [1, 2], fois: 2,
            consigne: ['La moitié de la bande est coloriée. Pliez-la encore en deux, deux fois, et écrivez à chaque fois la fraction coloriée.'],
            apres: ['La partie coloriée n\'a pas changé : ', { f: [1, 2] }, ' = ', { f: [2, 4] }, ' = ', { f: [4, 8] }, '.']
          },
          {
            type: 'replier', mode: 'regrouper', a: [6, 8], par: 2,
            consigne: ['Six huitièmes de la bande sont coloriés. Regroupez les parts deux par deux et écrivez la nouvelle fraction.']
          },
          {
            type: 'mur', cible: [1, 2], rangees: [1, 2, 3, 4, 6, 8],
            consigne: ['Voici le mur des fractions. Un demi est colorié. Dans chaque rangée où c\'est possible, coloriez à partir de la gauche la même longueur.'],
            apres: ['Un demi, c\'est deux quarts, trois sixièmes ou quatre huitièmes. Avec des tiers, on ne tombe jamais pile sur un demi.']
          },
          {
            type: 'deux-droites', max: 1, dens: [3, 6], question: 2,
            consigne: ['Sur la droite du bas, cliquez sur les graduations qui tombent pile sous une graduation de la droite du haut. Puis complétez.'],
            apres: ['Deux fractions au même endroit sur la droite sont égales.']
          },
          {
            type: 'colorier', objet: 'chocolat', parts: 12, cible: 9,
            consigne: ['Cette tablette est faite de 12 barres égales. Coloriez ', { f: [3, 4] }, ' de la tablette.'],
            apres: ['Trois quarts de 12 barres, c\'est 9 barres : ', { f: [3, 4] }, ' = ', { f: [9, 12] }, '.']
          },
          {
            type: 'associer', melanger: false,
            paires: [{ figure: [2, 4], fraction: [1, 2] }, { figure: [6, 8], fraction: [3, 4] }, { figure: [4, 6], fraction: [2, 3] }],
            consigne: ['Placez chaque fraction à côté de la bande qui lui correspond.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            figure: { parts: 8, colories: [0, 1, 2, 3, 4, 5] },
            lignes: [
              ['On obtient une fraction égale en ', { g: 'multipliant' }, ' le numérateur et le dénominateur par le même nombre : ', { f: [3, 4] }, ' = ', { f: [6, 8] }, ' (on a multiplié par 2).'],
              ['On peut aussi les ', { g: 'diviser' }, ' par le même nombre : ', { f: [6, 8] }, ' = ', { f: [3, 4] }, '. On dit qu\'on ', { g: 'simplifie' }, ' la fraction.'],
              ['Attention : ajouter le même nombre en haut et en bas ne donne pas une fraction égale.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            figures: [
              { parts: 3, colories: [0, 1], legende: [{ f: [2, 3] }] },
              { parts: 4, colories: [0, 1, 2], legende: [{ f: [3, 4] }] }
            ],
            consigne: ['Noah dit : « ', { f: [2, 3] }, ' = ', { f: [3, 4] }, ', car j\'ai ajouté 1 en haut et en bas. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'ajoute-meme-nombre', message: 'Comparez les longueurs coloriées des deux bandes.' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['Les longueurs coloriées ne sont pas les mêmes : ', { f: [2, 3] }, ' < ', { f: [3, 4] }, '. Ajouter le même nombre en haut et en bas ne donne pas une fraction égale.']
          },
          {
            type: 'choix',
            droite: { max: 1, den: 10, points: [{ g: 5, texte: 'A' }] },
            consigne: ['Quelles fractions correspondent au point A ?'],
            multiple: true,
            options: [
              { texte: [{ f: [5, 10] }], juste: true },
              { texte: [{ f: [1, 2] }], juste: true },
              { texte: [{ f: [1, 5] }], juste: false, erreur: 'fraction-egale', message: 'Un cinquième, c\'est deux dixièmes : regardez la droite.' },
              { texte: [{ f: [5, 5] }], juste: false, erreur: 'fraction-egale', message: 'Cinq cinquièmes, c\'est 1 : le point A n\'est pas sur 1.' }
            ],
            erreurOubli: 'fraction-egale', messageOubli: 'Il y a deux bonnes réponses.',
            explication: ['Le point A est au milieu de 0 et 1 : ', { f: [5, 10] }, ' = ', { f: [1, 2] }, '.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'completer', a: [1, 2], b: [5, 10], manque: 'num', facteur: true, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [3, 4], b: [6, 8], manque: 'den', facteur: true, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [2, 3], b: [8, 12], manque: 'num', facteur: false, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [6, 8], b: [3, 4], manque: 'num', facteur: true, consigne: ['Simplifiez : complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [10, 15], b: [2, 3], manque: 'num', facteur: false, consigne: ['Simplifiez : complétez pour que les deux fractions soient égales.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genCompleter(false), genCompleter(false), genCompleter(true), genCompleter(true), genQuiARaison(), genAssocier()])
      },
      { phase: 'defi', generer: () => melanger(DIXIEMES).slice(0, 2).map(genDixiemes).concat([genIntrus()]) }
    ]
  });
})(window.D6);
