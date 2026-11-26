// Module 1 : fractions et partages. La séance 1 est écrite ici ; les séances suivantes ont chacune leur fichier
// (module1-seance2.js, ...), qui remplace la séance annoncée (bientot) du même identifiant.
// Une séance = des étapes (phases) ; chaque étape a une liste d'exercices fixes ou une fonction generer().
'use strict';
(function (D6) {
  const { choisir, hasard, melanger, indicesAuHasard } = D6.outils;

  const PRENOMS = ['Inès', 'Noah', 'Lina', 'Kenzo', 'Maëlys', 'Timothée', 'Jade', 'Enzo', 'Léa', 'Ryan', 'Anaïs', 'Mathis'];
  const PERSONNES = [
    { nom: 'Tom', il: 'il' }, { nom: 'Sofia', il: 'elle' }, { nom: 'Yanis', il: 'il' },
    { nom: 'Chloé', il: 'elle' }, { nom: 'Malik', il: 'il' }, { nom: 'Emma', il: 'elle' }
  ];

  D6.ajouterErreurs({
    'parts-inegales-acceptees': 'Parle de fraction alors que les parts ne sont pas égales',
    'parts-egales-refusees': 'Ne reconnaît pas des parts égales'
  });

  function enumerer(noms) { return noms.length < 2 ? noms.join('') : noms.slice(0, -1).join(', ') + ' et ' + noms[noms.length - 1]; }
  function coupesEgales(L, n) { return Array.from({ length: n - 1 }, (_, i) => (i + 1) * L / n); }

  // Coupes au hasard qui ne donnent pas des parts toutes égales
  function coupesInegales(L, n) {
    for (;;) {
      const c = indicesAuHasard(L - 1, n - 1).map(i => i + 1);
      const tailles = D6.bande.parts(L, c).map(p => p.taille);
      if (tailles.some(t => t !== tailles[0])) return c;
    }
  }

  // Générateurs pour l'entraînement
  function genColorier() {
    const n = choisir([2, 3, 4, 5, 6, 8, 10]);
    const k = hasard(1, n - 1);
    return { type: 'colorier', parts: n, cible: k, consigne: ['Coloriez ', { f: [k, n] }, ' de la bande.'] };
  }

  function genNommer() {
    const n = choisir([3, 4, 5, 6, 8]);
    const k = hasard(1, n - 1);
    return { type: 'nommer', parts: n, colories: indicesAuHasard(n, k), phrase: false, consigne: ['Quelle fraction de la bande est coloriée ?'] };
  }

  function genCouper() {
    const { n, L } = choisir([{ n: 2, L: 12 }, { n: 3, L: 12 }, { n: 4, L: 12 }, { n: 6, L: 12 }, { n: 5, L: 10 }]);
    const noms = melanger(PRENOMS).slice(0, n);
    return {
      type: 'couper', objet: 'chocolat', longueur: L, noms,
      consigne: [`${enumerer(noms)} se partagent cette tablette. Coupez-la en parts égales.`],
      apres: ['Chaque part est ', { f: [1, n] }, ' de la tablette.']
    };
  }

  function genEgales() {
    const n = choisir([3, 4, 6]);
    const L = 12;
    const egales = Math.random() < 0.5;
    const p = choisir(PERSONNES);
    const coupes = egales ? coupesEgales(L, n) : coupesInegales(L, n);
    return {
      type: 'choix', regleDispo: true,
      figure: { longueur: L, coupes, objet: 'bande', colories: [hasard(0, n - 1)] },
      consigne: [`${p.nom} dit : « La partie coloriée est `, { f: [1, n] }, ` de la bande. » A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: egales, erreur: 'parts-inegales-acceptees', message: 'Regardez bien la taille des parts. Vous pouvez prendre la règle.' },
        { texte: `Non, ${p.il} a tort.`, juste: !egales, erreur: 'parts-egales-refusees', message: 'Mesurez les parts avec la règle : sont-elles de la même longueur ?' }
      ],
      aide: ['Mesurez chaque part avec la règle.'],
      explication: egales
        ? [`La bande est partagée en ${n} parts égales et une part est coloriée : c'est bien `, { f: [1, n] }, '.']
        : [`Il y a ${n} parts, mais elles ne sont pas égales : la partie coloriée n'est pas `, { f: [1, n] }, ' de la bande.']
    };
  }

  // Défi : trois fractions de valeurs différentes
  function genAssocier() {
    const choisies = [];
    while (choisies.length < 3) {
      const n = hasard(2, 8);
      const k = hasard(1, n - 1);
      if (!choisies.some(([a, b]) => a * n === k * b)) choisies.push([k, n]);
    }
    return { type: 'associer', paires: choisies, melanger: true, consigne: ['Défi : placez chaque fraction à côté de la bande qui lui correspond.'] };
  }

  const seance1 = {
    id: 'm1s1',
    titre: 'Partager en parts égales',
    resume: 'Couper, colorier, puis écrire une fraction.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'couper', objet: 'chocolat', longueur: 12, noms: ['Inès', 'Noah'],
            consigne: ['Inès et Noah se partagent cette tablette de chocolat. Coupez-la pour que chacun ait la même quantité. Pour couper, cliquez entre deux carreaux.'],
            apres: ['Chaque part est la moitié de la tablette. On dit aussi ', { g: 'un demi' }, '.']
          },
          {
            type: 'couper', objet: 'chocolat', longueur: 12, noms: ['Lina', 'Kenzo', 'Maëlys'],
            consigne: ['Lina, Kenzo et Maëlys se partagent maintenant la même tablette. Coupez-la en parts égales.'],
            apres: ['Chaque part est ', { g: 'un tiers' }, ' de la tablette.']
          },
          {
            type: 'plier', cible: 8,
            consigne: ['Cette bande de papier doit être partagée en 8 parts égales, sans règle et sans ciseaux. Pliez-la, puis regardez la bande dépliée.'],
            apres: ['Un pli donne des demis, deux plis des quarts, trois plis des huitièmes. Plus on plie, plus les parts sont petites.']
          },
          {
            type: 'couper', objet: 'ruban', longueur: 12, regle: true, unite: 'cm', noms: ['Jade', 'Léa', 'Anaïs', 'Sarah'],
            consigne: ['Ce ruban mesure 12 cm. Quatre amies veulent chacune un morceau de la même longueur. Coupez le ruban en vous aidant de la règle.'],
            apres: ['Chaque morceau est ', { g: 'un quart' }, ' du ruban.']
          },
          {
            type: 'distribuer', objets: 12, noms: ['Inès', 'Noah', 'Lina'],
            consigne: ['Inès, Noah et Lina se partagent équitablement ces 12 bonbons. Distribuez-les dans les assiettes, puis complétez la phrase.'],
            apres: ['Chaque assiette contient un tiers des bonbons : un tiers de 12 bonbons, c\'est 4 bonbons.']
          },
          {
            type: 'reporter', mode: 'unite', n: 3,
            consigne: ['Kenzo a gardé seulement ce morceau de sa bande. Il sait que c\'est un tiers de la bande. Reportez le morceau bout à bout pour retrouver la bande entière.'],
            apres: ['Trois tiers font la bande entière.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            figure: { longueur: 12, coupes: [3, 6, 9], objet: 'bande', ecart: 0 },
            lignes: [
              ['Pour partager équitablement, on coupe en ', { g: 'parts égales' }, '.'],
              ['En 2 parts égales, chaque part est ', { g: 'un demi' }, '. En 3 parts égales, chaque part est ', { g: 'un tiers' }, '. En 4 parts égales, chaque part est ', { g: 'un quart' }, '.'],
              ['Un tiers de 12 bonbons, c\'est une part quand on partage les 12 bonbons en 3 parts égales : 4 bonbons.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'colorier', parts: 4, cible: 1,
            consigne: ['Cette bande est partagée en 4 parts égales. Coloriez un quart de la bande.'],
            apres: ['Un quart, c\'est une part sur quatre parts égales.']
          },
          {
            type: 'colorier', parts: 5, cible: 3,
            consigne: ['Cette bande est partagée en 5 parts égales. Coloriez trois parts.'],
            apres: ['Vous avez colorié trois parts sur cinq : ce sont ', { g: 'trois cinquièmes' }, ' de la bande.']
          },
          {
            type: 'choix', regleDispo: true,
            figure: { longueur: 12, coupes: [2, 5, 9], objet: 'bande', colories: [0] },
            consigne: ['Tom a colorié une part de sa bande. Il dit : « J\'ai colorié un quart de la bande. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'parts-inegales-acceptees', message: 'Regardez bien la taille des parts. Vous pouvez prendre la règle pour les mesurer.' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            aide: ['Mesurez chaque part : ont-elles toutes la même longueur ?'],
            explication: ['Tom a bien 4 parts, mais elles ne sont pas égales : on ne peut pas parler de quarts.']
          },
          {
            type: 'choix', regleDispo: true,
            figure: { longueur: 12, coupes: [4, 8], objet: 'bande', colories: [1] },
            consigne: ['Sofia dit : « La partie coloriée est un tiers de la bande. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: true },
              { texte: 'Non, elle a tort.', juste: false, erreur: 'parts-egales-refusees', message: 'Mesurez les parts : sont-elles égales ? Combien y en a-t-il ?' }
            ],
            aide: ['Mesurez chaque part avec la règle.'],
            explication: ['La bande est partagée en 3 parts égales et une part est coloriée : c\'est bien un tiers.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          {
            type: 'retenir',
            consigne: ['Voici comment on écrit une fraction.'],
            figure: { longueur: 4, coupes: [1, 2, 3], objet: 'bande', colories: [0, 1, 2] },
            lignes: [
              ['La bande est partagée en 4 parts égales et on en a colorié 3. On écrit ', { f: [3, 4] }, ' et on lit « trois quarts ».'],
              ['Le nombre du bas, le ', { g: 'dénominateur' }, ', dit en combien de parts égales on partage.'],
              ['Le nombre du haut, le ', { g: 'numérateur' }, ', dit combien de parts on prend.']
            ]
          },
          { type: 'nommer', parts: 4, colories: [0, 1, 2], consigne: ['Complétez les phrases avec les bons nombres.'] },
          { type: 'nommer', parts: 6, colories: [1, 4], consigne: ['Complétez les phrases avec les bons nombres. Attention, les parts coloriées ne se touchent pas.'] },
          { type: 'nommer', parts: 5, colories: [0, 1], phrase: false, consigne: ['Quelle fraction de la bande est coloriée ? Placez les nombres.'] }
        ]
      },
      { phase: 'entrainer', generer: () => melanger([genCouper(), genColorier(), genColorier(), genEgales(), genNommer(), genNommer()]) },
      { phase: 'defi', generer: () => [genAssocier()] }
    ]
  };

  D6.ajouterModule({
    id: 'm1', ordre: 1, couleur: 'orange',
    titre: 'Fractions et partages',
    resume: 'Partager en parts égales, nommer et écrire des fractions.',
    seances: [
      seance1,
      { id: 'm1s2', titre: 'Plus d\'une unité', resume: 'Des fractions plus grandes que 1, avec plusieurs bandes.', bientot: true },
      { id: 'm1s3', titre: 'Les fractions sur une droite graduée', resume: 'Placer et lire des fractions.', bientot: true },
      { id: 'm1s4', titre: 'Comparer des fractions', resume: 'Avec des bandes superposées.', bientot: true },
      { id: 'm1s5', titre: 'Des fractions égales', resume: 'Deux écritures pour la même part.', bientot: true }
    ]
  });
})(window.D6);
