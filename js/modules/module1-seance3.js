// Module 1, séance 3 : les fractions sur une droite graduée.
// Ce fichier est chargé après module1-fractions.js : il remplace la séance annoncée m1s3.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;

  const PERSONNES = [
    { nom: 'Tom', il: 'il' }, { nom: 'Sofia', il: 'elle' }, { nom: 'Yanis', il: 'il' },
    { nom: 'Chloé', il: 'elle' }, { nom: 'Malik', il: 'il' }, { nom: 'Emma', il: 'elle' }
  ];

  // Une droite au hasard : max unités, den graduations par unité, sans dépasser 24 graduations
  function droiteAuHasard(maxPossibles) {
    for (;;) {
      const max = choisir(maxPossibles);
      const den = hasard(2, 10);
      if (max * den <= 24) return { max, den };
    }
  }
  // Une graduation qui n'est pas un nombre entier
  function graduation(max, den) {
    for (;;) { const g = hasard(1, max * den - 1); if (g % den) return g; }
  }

  // Générateurs pour l'entraînement et le défi
  function genPlacer() {
    const { max, den } = droiteAuHasard([1, 2, 3]);
    const g = graduation(max, den);
    return { type: 'placer', max, den, cibles: [[g, den]], consigne: ['Placez ', { f: [g, den] }, ' sur la droite graduée.'] };
  }

  function genLire(decomposer) {
    const { max, den } = droiteAuHasard(decomposer ? [2, 3] : [1, 2, 3]);
    let g = graduation(max, den);
    if (decomposer && g < den) g += den;
    return {
      type: 'lire', max, den, g, decomposer,
      consigne: [decomposer ? 'Quelle fraction correspond au point A ? Écrivez-la de deux façons.' : 'Quelle fraction correspond au point A ?']
    };
  }

  // Un point placé en comptant les traits depuis celui de 0 : une graduation trop tôt
  function genQuiARaison() {
    const den = choisir([3, 4, 5, 6]);
    const k = hasard(2, den - 1);
    const p = choisir(PERSONNES);
    const faux = Math.random() < 0.6;
    return {
      type: 'choix',
      droite: { max: 1, den, points: [{ g: faux ? k - 1 : k, frac: [k, den] }] },
      consigne: [`${p.nom} a placé `, { f: [k, den] }, ` sur cette droite. A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: !faux, erreur: 'compte-traits', message: 'Comptez les espaces entre les graduations, en partant de 0.' },
        { texte: `Non, ${p.il} a tort.`, juste: faux, erreur: 'choix-faux', message: `Comptez les parts entre 0 et le point : combien y en a-t-il ?` }
      ],
      aide: [`Entre 0 et 1, il y a ${den} parts égales.`],
      explication: faux
        ? [`${p.nom} a compté les traits en partant de celui de 0. Il faut compter les espaces : `, { f: [k, den] }, ' est une graduation plus loin.']
        : [`Le point est à ${k} parts de 0, et chaque unité est partagée en ${den} : c'est bien `, { f: [k, den] }, '.']
    };
  }

  function genSauter() {
    const den = choisir([2, 3, 4, 5]);
    const max = den <= 3 ? 3 : 2;
    const k = graduation(max, den);
    return {
      type: 'sauter', max, den, cible: k,
      consigne: ['À chaque saut, la grenouille avance de ', { f: [1, den] }, ' d\'unité. Faites-la sauter jusqu\'à ', { f: [k, den] }, '.']
    };
  }

  // Défi : trois fractions à placer, une dans chaque unité
  function genPlacerTrois() {
    const den = choisir([3, 4]);
    const cibles = [0, 1, 2].map(u => [u * den + hasard(1, den - 1), den]);
    return {
      type: 'placer', max: 3, den, cibles: melanger(cibles),
      consigne: ['Défi : placez ces trois fractions sur la droite graduée.']
    };
  }

  // Défi : seuls 0 et 2 sont écrits, il faut retrouver l'unité
  function genLireSans1() {
    const den = choisir([2, 3, 4, 5]);
    const g = graduation(2, den);
    return {
      type: 'lire', max: 2, den, g, marques: [0, 2],
      consigne: ['Défi : quelle fraction correspond au point A ?']
    };
  }

  D6.ajouterSeance('m1', {
    id: 'm1s3',
    titre: 'Les fractions sur une droite graduée',
    resume: 'Placer et lire des fractions.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'graduer', parts: 4,
            consigne: ['Cette bande mesure une unité : elle va exactement de 0 à 1 sur la droite. Coupez-la en 4 parts égales et regardez ce qui se passe sur la droite.'],
            apres: ['Les coupes sont devenues des graduations. Entre deux graduations, il y a un quart d\'unité.']
          },
          {
            type: 'plier', cible: 4, plisMax: 3, droite: true,
            consigne: ['Cette fois, la bande n\'a pas de carreaux pour vous aider. Pliez-la pour partager l\'unité en 4 parts égales, et regardez la droite.'],
            apres: ['Plier en deux, puis encore en deux, donne des quarts : les plis tombent sur les graduations.']
          },
          {
            type: 'sauter', max: 2, den: 3, cible: 5,
            consigne: ['La grenouille part de 0. À chaque saut, elle avance d\'un tiers d\'unité. Faites-la sauter jusqu\'à ', { f: [5, 3] }, '.'],
            apres: ['Au troisième saut, elle était sur 1 : trois tiers font une unité. Deux sauts de plus, et elle arrive à cinq tiers, plus loin que 1.']
          },
          {
            type: 'curseur', max: 2, den: 4, cible: 5,
            consigne: ['Faites glisser le point jusqu\'à ', { f: [5, 4] }, '. La bande colorée part de 0 et vous suit.'],
            apres: ['La bande mesure cinq quarts d\'unité, et le point est à cinq quarts de 0.']
          },
          {
            type: 'grenouilles', max: 2, pas: [2, 4], noms: ['verte', 'bleue'],
            consigne: ['La grenouille verte saute d\'un demi d\'unité, la bleue d\'un quart. Faites-les sauter jusqu\'à ce qu\'elles se retrouvent au même endroit.'],
            apres: ['Un demi et deux quarts sont au même endroit sur la droite.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            droite: { max: 1, den: 4, sauts: 3, points: [{ g: 3, frac: [3, 4] }] },
            lignes: [
              ['Pour placer ', { f: [3, 4] }, ', on partage l\'unité, de 0 à 1, en ', { g: '4 parts égales' }, '.'],
              ['Puis on avance de ', { g: '3 parts' }, ' en partant de 0. On compte les espaces entre les graduations, pas les traits.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          { type: 'placer', max: 1, den: 5, cibles: [[3, 5]], consigne: ['Placez ', { f: [3, 5] }, ' sur la droite graduée.'] },
          {
            type: 'placer', max: 2, den: 4, cibles: [[7, 4]], consigne: ['Placez ', { f: [7, 4] }, ' sur la droite graduée.'],
            apres: ['Sept quarts, c\'est une unité entière et encore trois quarts : le point est entre 1 et 2.']
          },
          {
            type: 'choix',
            droite: { max: 1, den: 4, points: [{ g: 2, frac: [3, 4] }] },
            consigne: ['Pour placer ', { f: [3, 4] }, ', Yanis a compté trois traits en partant du trait de 0. A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'compte-traits', message: 'Comptez les parts entre 0 et le point de Yanis.' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            aide: ['Entre 0 et 1, il y a 4 parts égales. Combien y en a-t-il entre 0 et le point ?'],
            explication: ['Yanis a compté le trait de 0. Son point n\'est qu\'à deux quarts de 0. Il faut compter les espaces : ', { f: [3, 4] }, ' est une graduation plus loin.']
          },
          {
            type: 'choix',
            droite: { max: 2, den: 4, points: [{ g: 5, texte: 'A' }] },
            consigne: ['Emma dit : « Le point A correspond à ', { f: [5, 8] }, '. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'denominateur-total', message: 'Combien de parts égales y a-t-il entre 0 et 1 ?' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            aide: ['L\'unité, c\'est l\'espace entre 0 et 1.'],
            explication: ['Emma a compté les parts de toute la droite, de 0 à 2. Le dénominateur compte les parts d\'une seule unité : il y en a 4. Le point A correspond à ', { f: [5, 4] }, '.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'lire', max: 1, den: 6, g: 5, consigne: ['Quelle fraction correspond au point A ? Placez les nombres.'] },
          { type: 'lire', max: 2, den: 3, g: 4, consigne: ['Quelle fraction correspond au point A ?'] },
          { type: 'lire', max: 3, den: 4, g: 9, decomposer: true, consigne: ['Quelle fraction correspond au point A ? Écrivez-la de deux façons.'] },
          { type: 'lire', max: 2, den: 5, g: 7, decomposer: true, consigne: ['Quelle fraction correspond au point A ? Écrivez-la de deux façons.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genPlacer(), genPlacer(), genLire(false), genLire(true), genQuiARaison(), genSauter()])
      },
      { phase: 'defi', generer: () => [genPlacerTrois(), genLireSans1()] }
    ]
  });
})(window.D6);
