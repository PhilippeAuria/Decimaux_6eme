// Module 1, séance 2 : des fractions plus grandes que 1 (plusieurs unités).
// Ce fichier est chargé après module1-fractions.js : il remplace la séance annoncée m1s2.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger, nomFraction } = D6.outils;

  const PERSONNES = [
    { nom: 'Tom', il: 'il' }, { nom: 'Sofia', il: 'elle' }, { nom: 'Yanis', il: 'il' },
    { nom: 'Chloé', il: 'elle' }, { nom: 'Malik', il: 'il' }, { nom: 'Emma', il: 'elle' }
  ];
  const UNITE = 'Chaque bande représente une unité. ';

  D6.ajouterErreurs({
    'comparer-a-1': 'Ne situe pas une fraction par rapport à 1',
    'reste-oublie': 'Oublie la part qui reste dans un problème'
  });

  const premieres = k => Array.from({ length: k }, (_, i) => i);
  // Une fraction k/n plus grande que 1 et qui n'est pas un nombre entier
  function fractionPlusGrande(denominateurs, entiersMax) {
    const n = choisir(denominateurs);
    return { n, k: hasard(1, entiersMax) * n + hasard(1, n - 1) };
  }

  // Générateurs pour l'entraînement et le défi
  function genColorier() {
    const n = choisir([2, 3, 4, 5, 6]);
    const k = hasard(n + 1, 3 * n - 1);
    const unites = Math.min(4, Math.ceil(k / n) + hasard(0, 1));
    return { type: 'colorier', parts: n, unites, cible: k, consigne: [UNITE + 'Coloriez ', { f: [k, n] }, '.'] };
  }

  function genNommer() {
    const { n, k } = fractionPlusGrande([3, 4, 5, 6], 2);
    return {
      type: 'nommer', parts: n, unites: Math.ceil(k / n), colories: premieres(k), phrase: false,
      consigne: [UNITE + 'Quelle fraction est coloriée ? Placez les nombres.']
    };
  }

  function genComparer() {
    const n = choisir([2, 3, 4, 5, 6]);
    const cas = choisir(['moins', 'egal', 'plus']);
    const k = cas === 'moins' ? hasard(1, n - 1) : cas === 'egal' ? n : hasard(n + 1, 2 * n - 1);
    const avecFigure = Math.random() < 0.5;
    const opt = (texte, id) => (cas === id
      ? { texte, juste: true }
      : { texte, juste: false, erreur: 'comparer-a-1', message: `Comparez le numérateur ${k} et le dénominateur ${n} : il faut ${n} parts pour faire une unité.` });
    return {
      type: 'choix',
      figure: avecFigure ? { parts: n, unites: 2, colories: premieres(k) } : null,
      consigne: avecFigure
        ? [UNITE + 'La partie coloriée représente ', { f: [k, n] }, '. Cette fraction est-elle plus petite que 1, égale à 1 ou plus grande que 1 ?']
        : ['La fraction ', { f: [k, n] }, ' est-elle plus petite que 1, égale à 1 ou plus grande que 1 ?'],
      options: [opt('Plus petite que 1', 'moins'), opt('Égale à 1', 'egal'), opt('Plus grande que 1', 'plus')],
      aide: [`Une unité, c'est `, { f: [n, n] }, '.'],
      explication: cas === 'egal'
        ? [{ f: [k, n] }, ` = 1 : ${n} parts sur ${n}, c'est exactement une unité.`]
        : [`Il faut ${n} parts pour faire une unité, et on en a ${k} : `, { f: [k, n] }, cas === 'moins' ? ' < 1.' : ' > 1.']
    };
  }

  // « 7 huitièmes » au lieu de « 7 quarts » : l'erreur la plus fréquente avec plusieurs unités
  function genQuiARaison() {
    const n = choisir([3, 4, 5]);
    const k = hasard(n + 1, 2 * n - 1);
    const p = choisir(PERSONNES);
    const faux = Math.random() < 0.6;
    const dit = faux ? [k, 2 * n] : [k, n];
    return {
      type: 'choix',
      figure: { parts: n, unites: 2, colories: premieres(k) },
      consigne: [UNITE + `${p.nom} dit : « La partie coloriée représente `, { f: dit }, `. » A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: !faux, erreur: 'denominateur-total', message: 'Combien de parts y a-t-il dans une seule bande ?' },
        { texte: `Non, ${p.il} a tort.`, juste: faux, erreur: 'choix-faux', message: `Comptez les parts d'une bande, puis toutes les parts coloriées.` }
      ],
      aide: [`L'unité, c'est une seule bande. Elle est partagée en ${n} parts égales.`],
      explication: faux
        ? [`${p.nom} a compté les parts des deux bandes. Une bande entière est partagée en ${n} parts égales : la partie coloriée représente `, { f: [k, n] }, '.']
        : [`Chaque bande a ${n} parts égales et ${k} parts sont coloriées : c'est bien `, { f: [k, n] }, '.']
    };
  }

  function genDecomposer() {
    const { n, k } = fractionPlusGrande([2, 3, 4, 5, 6], 2);
    return {
      type: 'decomposer', mode: 'decomposer', num: k, den: n, figure: Math.random() < 0.5,
      consigne: ['Écrivez ', { f: [k, n] }, ' avec un nombre entier et une fraction plus petite que 1.']
    };
  }

  function genEncadrer() {
    const { n, k } = fractionPlusGrande([2, 3, 4, 5, 6], 3);
    return {
      type: 'decomposer', mode: 'encadrer', num: k, den: n, figure: Math.random() < 0.3,
      consigne: ['Entre quels nombres entiers qui se suivent se trouve ', { f: [k, n] }, ' ?']
    };
  }

  function genAcheter() {
    const n = choisir([3, 4]);
    const e = hasard(2, 3), r = hasard(1, n - 1);
    const k = e * n + r;
    const opt = (v, juste, erreur, message) => ({ texte: `${v} rubans`, juste, erreur, message });
    const options = [
      opt(e, false, 'reste-oublie', `Avec ${e} rubans, on n'a que ${nomFraction(e * n, n)}. Il en manque.`),
      opt(e + 1, true),
      opt(k, false, 'choix-faux', `Chaque ruban donne ${n} morceaux : ${k} rubans, c'est beaucoup trop.`)
    ];
    if (n !== e && n !== e + 1) options.push(opt(n, false, 'choix-faux', 'Relisez l\'énoncé : combien de morceaux faut-il en tout ?'));
    return {
      type: 'choix',
      consigne: ['Défi : pour décorer la classe, il faut ', { f: [k, n] }, ` de ruban. Le magasin vend des rubans entiers, que l'on peut couper en ${n} morceaux égaux. Combien de rubans faut-il acheter, au minimum ?`],
      options: melanger(options),
      aide: [{ f: [k, n] }, ` : ${k} morceaux, et ${n} morceaux dans chaque ruban.`],
      explication: [{ f: [k, n] }, ` = ${e} + `, { f: [r, n] }, `. Avec ${e} rubans, il manque encore `, { f: [r, n] }, ` de ruban : il faut en acheter ${e + 1}.`]
    };
  }

  function genPlusGrandesQue1() {
    const fractions = [];
    const ajouter = f => { if (!fractions.some(([a, b]) => a === f[0] && b === f[1])) fractions.push(f); };
    while (fractions.length < 2) { const { n, k } = fractionPlusGrande([2, 3, 4, 5, 6, 8], 2); ajouter([k, n]); }
    const n1 = choisir([3, 4, 5, 6]);
    ajouter([n1, n1]);
    while (fractions.length < 5) { const n = choisir([3, 4, 5, 7, 8, 10]); ajouter([hasard(1, n - 1), n]); }
    return {
      type: 'choix', multiple: true,
      consigne: ['Défi : cochez toutes les fractions plus grandes que 1.'],
      options: melanger(fractions).map(([a, b]) => (a > b
        ? { texte: [{ f: [a, b] }], juste: true }
        : { texte: [{ f: [a, b] }], juste: false, erreur: 'comparer-a-1', message: a === b ? `Vous avez coché une fraction égale à 1, pas plus grande.` : 'Vous avez coché une fraction plus petite que 1.' })),
      erreurOubli: 'comparer-a-1', messageOubli: 'Il manque des fractions plus grandes que 1.',
      aide: ['Comparez le numérateur et le dénominateur de chaque fraction.'],
      explication: ['Une fraction est plus grande que 1 quand son numérateur est plus grand que son dénominateur : il y a plus de parts qu\'il n\'en faut pour faire une unité.']
    };
  }

  D6.ajouterSeance('m1', {
    id: 'm1s2',
    titre: 'Plus d\'une unité',
    resume: 'Des fractions plus grandes que 1, avec plusieurs bandes.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'colorier', objet: 'chocolat', parts: 4, cible: 5, ajouter: true, unitesMax: 3,
            texteAjouter: 'Prendre une autre tablette',
            consigne: ['Pour son gâteau, Lina a besoin de cinq quarts de tablette de chocolat. Chaque tablette est partagée en 4 parts égales. Coloriez les parts dont elle a besoin.'],
            apres: ['Une tablette entière, c\'est quatre quarts. Avec cinq quarts, on dépasse une tablette : il en faut une deuxième.']
          },
          {
            type: 'assembler', parts: 3, morceaux: 7, unites: 3,
            consigne: ['Malik a 7 morceaux de ruban. Chaque morceau est un tiers d\'un ruban. Rangez les morceaux bout à bout, puis complétez la phrase.'],
            apres: ['Sept tiers de ruban, c\'est deux rubans entiers et encore un tiers.']
          },
          {
            type: 'convertir', n: 3, entiers: 2, reste: 1,
            consigne: ['Cette fois, c\'est l\'inverse : il y a 2 rubans entiers et un tiers de ruban. Coupez les rubans entiers en tiers, puis écrivez le tout avec une seule fraction.'],
            apres: ['Deux rubans et un tiers, c\'est sept tiers de ruban.']
          },
          {
            type: 'reporter', mode: 'mesurer', n: 4, k: 7,
            consigne: ['Ce petit morceau mesure un quart d\'unité. Reportez-le bout à bout pour mesurer le ruban, puis écrivez sa longueur.'],
            apres: ['Le ruban est plus long que l\'unité : il mesure plus que 1.']
          },
          {
            type: 'pizzas', pizzas: 3, noms: ['Jade', 'Enzo', 'Léa', 'Ryan'],
            consigne: ['Jade, Enzo, Léa et Ryan se partagent équitablement 3 pizzas. Coupez les pizzas, donnez les parts, puis écrivez ce que reçoit chaque enfant.'],
            apres: ['3 pizzas partagées entre 4 enfants : chacun reçoit trois quarts de pizza.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            figure: { parts: 4, unites: 2, colories: premieres(5) },
            lignes: [
              ['Une unité partagée en 4 parts égales contient ', { g: 'quatre quarts' }, ' : ', { f: [4, 4] }, ' = 1.'],
              ['Ici, on a colorié cinq quarts : ', { f: [5, 4] }, '. Il y a plus de parts que dans une unité, donc ', { f: [5, 4] }, ' est ', { g: 'plus grand que 1' }, '.'],
              ['Le dénominateur compte les parts d\'', { g: 'une seule unité' }, ', même quand il y a plusieurs bandes.'],
              ['Quand on partage 3 pizzas entre 4 enfants, chacun reçoit ', { f: [3, 4] }, ' de pizza.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'colorier', parts: 4, unites: 2, cible: 7,
            consigne: [UNITE + 'Coloriez ', { f: [7, 4] }, '.'],
            apres: ['Une bande entière et trois quarts de l\'autre : ce sont sept quarts.']
          },
          {
            type: 'choix',
            figure: { parts: 4, unites: 2, colories: premieres(7) },
            consigne: [UNITE + 'Tom dit : « La partie coloriée représente ', { f: [7, 8] }, '. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'denominateur-total', message: 'Combien de parts y a-t-il dans une seule bande ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            aide: ['L\'unité, c\'est une seule bande.'],
            explication: ['Tom a compté les parts des deux bandes. Une bande entière est partagée en 4 parts égales : la partie coloriée représente ', { f: [7, 4] }, '.']
          },
          {
            type: 'choix',
            figure: { parts: 3, unites: 2, colories: premieres(4) },
            consigne: [UNITE + 'La partie coloriée représente ', { f: [4, 3] }, '. Cette fraction est-elle plus petite que 1, égale à 1 ou plus grande que 1 ?'],
            options: [
              { texte: 'Plus petite que 1', juste: false, erreur: 'comparer-a-1', message: 'Regardez la première bande : est-elle entièrement coloriée ?' },
              { texte: 'Égale à 1', juste: false, erreur: 'comparer-a-1', message: 'Une bande entière est coloriée, et encore une part de plus.' },
              { texte: 'Plus grande que 1', juste: true }
            ],
            explication: ['Une bande entière, c\'est ', { f: [3, 3] }, '. On a une part de plus : ', { f: [4, 3] }, ' > 1.']
          },
          {
            type: 'choix',
            figure: { parts: 5, unites: 2, colories: premieres(5) },
            consigne: [UNITE + 'La partie coloriée représente ', { f: [5, 5] }, '. Cette fraction est-elle plus petite que 1, égale à 1 ou plus grande que 1 ?'],
            options: [
              { texte: 'Plus petite que 1', juste: false, erreur: 'comparer-a-1', message: 'Regardez la première bande : il ne manque aucune part.' },
              { texte: 'Égale à 1', juste: true },
              { texte: 'Plus grande que 1', juste: false, erreur: 'comparer-a-1', message: 'Regardez la deuxième bande : est-elle coloriée ?' }
            ],
            explication: ['Cinq cinquièmes, c\'est exactement une bande entière : ', { f: [5, 5] }, ' = 1.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'nommer', parts: 3, unites: 2, nbColories: 5, consigne: [UNITE + 'Complétez les phrases avec les bons nombres.'] },
          { type: 'nommer', parts: 5, unites: 2, nbColories: 8, phrase: false, consigne: [UNITE + 'Quelle fraction est coloriée ? Placez les nombres.'] },
          {
            type: 'decomposer', mode: 'decomposer', num: 7, den: 4, figure: true,
            consigne: [UNITE + 'On a colorié ', { f: [7, 4] }, '. Écrivez cette fraction avec un nombre entier et une fraction plus petite que 1.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            figure: { parts: 4, unites: 2, colories: premieres(7) },
            lignes: [
              [{ f: [7, 4] }, ' = ', { f: [4, 4] }, ' + ', { f: [3, 4] }, ' = 1 + ', { f: [3, 4] }, '.'],
              ['Sept quarts, c\'est une unité entière et encore trois quarts. Donc ', { f: [7, 4] }, ' est ', { g: 'entre 1 et 2' }, ' : 1 < ', { f: [7, 4] }, ' < 2.']
            ]
          },
          {
            type: 'decomposer', mode: 'decomposer', num: 11, den: 3, figure: true,
            consigne: ['Écrivez ', { f: [11, 3] }, ' avec un nombre entier et une fraction plus petite que 1.']
          },
          {
            type: 'decomposer', mode: 'encadrer', num: 9, den: 4, figure: true,
            consigne: ['Entre quels nombres entiers qui se suivent se trouve ', { f: [9, 4] }, ' ?']
          },
          {
            type: 'decomposer', mode: 'encadrer', num: 13, den: 5, figure: false,
            consigne: ['Entre quels nombres entiers qui se suivent se trouve ', { f: [13, 5] }, ' ?']
          }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genColorier(), genNommer(), genComparer(), genQuiARaison(), genDecomposer(), genEncadrer()])
      },
      { phase: 'defi', generer: () => [genAcheter(), genPlusGrandesQue1()] }
    ]
  });
})(window.D6);
