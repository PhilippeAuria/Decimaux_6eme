// Module 2, séance 2 : les centièmes.
// Ce fichier est chargé après module2-fractions-decimales.js : il remplace la séance annoncée m2s2.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const F = D6.fractions;

  D6.ajouterErreurs({ 'centieme-dixieme': 'Confond dixième et centième' });

  // Générateurs pour l'entraînement et le défi
  function genColorier() {
    const k = hasard(11, 89);
    return { type: 'carre', mode: 'colorier', cible: k, consigne: ['Coloriez ', { f: [k, 100] }, ' du grand carré.'] };
  }
  function genLire() {
    const bandes = hasard(1, 8), cases = hasard(1, 9);
    return { type: 'carre', mode: 'lire', bandes, cases, consigne: ['Quelle fraction du grand carré est coloriée ?'] };
  }
  function genCompleter() {
    const [a, b] = choisir([[[3, 10], [30, 100]], [[7, 10], [70, 100]], [[1, 2], [50, 100]], [[1, 4], [25, 100]], [[3, 4], [75, 100]], [[1, 5], [20, 100]], [[2, 5], [40, 100]], [[9, 10], [90, 100]]]);
    return { type: 'completer', a, b, manque: 'num', facteur: false, consigne: ['Complétez pour que les deux fractions soient égales.'] };
  }
  function genSigne() {
    const k = hasard(1, 9);
    const cas = choisir(['dixCent', 'cent', 'cent']);
    let a, b;
    if (cas === 'dixCent') { a = [k, 10]; b = [choisir([k, k * 10, k * 10 + hasard(1, 9), hasard(1, 99)]), 100]; }
    else { a = [hasard(1, 99), 100]; b = [hasard(1, 99), 100]; }
    if (Math.random() < 0.5) [a, b] = [b, a];
    return { type: 'signe', a, b, figure: false, consigne: ['Complétez avec le signe <, > ou =.'] };
  }
  function genQuiARaison() {
    const k = hasard(2, 9);
    return {
      type: 'choix',
      consigne: ['Malik dit : « ', { f: [k, 10] }, ' = ', { f: [k, 100] }, '. » A-t-il raison ?'],
      options: [
        { texte: 'Oui, il a raison.', juste: false, erreur: 'centieme-dixieme', message: 'Un dixième, c\'est une bande du grand carré ; un centième, c\'est un petit carré.' },
        { texte: 'Non, il a tort.', juste: true }
      ],
      explication: [{ f: [k, 10] }, ` = `, { f: [k * 10, 100] }, ` : ${k} bandes, c'est ${k * 10} petits carrés, pas ${k}.`]
    };
  }

  function genPrix() {
    const objets = ['un cahier', 'une gomme', 'un crayon', 'une règle', 'un stylo'];
    const p = hasard(15, 95);
    const objet = choisir(objets);
    return {
      type: 'choix',
      consigne: [`Défi : ${objet} coûte ${p} centimes. Quelle fraction d'euro est-ce ?`],
      options: melanger([
        { texte: [{ f: [p, 100] }, ' d\'euro'], juste: true },
        { texte: [{ f: [p, 10] }, ' d\'euro'], juste: false, erreur: 'centieme-dixieme', message: '1 euro, c\'est 100 centimes.' },
        { texte: [{ f: [100, p] }, ' d\'euro'], juste: false, erreur: 'inversion', message: 'Le nombre du bas dit en combien de parts on partage l\'euro.' }
      ]),
      explication: ['1 euro, c\'est 100 centimes : un centime est un centième d\'euro. ', `${p} centimes, c'est `, { f: [p, 100] }, ' d\'euro.']
    };
  }
  function genRanger() {
    const fractions = [];
    while (fractions.length < 4) {
      const f = Math.random() < 0.4 ? [hasard(1, 9), 10] : [hasard(1, 99), 100];
      if (!fractions.some(g => F.comparer(f, g) === 0)) fractions.push(f);
    }
    if (!fractions.some(f => f[1] === 10)) fractions[0] = [hasard(1, 9), 10];
    if (fractions.some((f, i) => fractions.some((g, j) => i !== j && F.comparer(f, g) === 0))) return genRanger();
    return { type: 'ranger', fractions, consigne: ['Défi : rangez ces fractions du plus petit au plus grand.'] };
  }

  D6.ajouterSeance('m2', {
    id: 'm2s2',
    titre: 'Les centièmes',
    resume: 'Le grand carré découpé en 100 petits carrés.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'carre', mode: 'decouper',
            consigne: ['Ce grand carré représente une unité. Coupez-le en 10 bandes, puis chaque bande en 10, et complétez.'],
            apres: ['Un petit carré est ', { g: 'un centième' }, ' du grand carré : ', { f: [1, 100] }, '.']
          },
          {
            type: 'carre', mode: 'colorier', cible: 23,
            consigne: ['Coloriez ', { f: [23, 100] }, ' du grand carré. Vous pouvez glisser la souris pour colorier plusieurs cases.'],
            apres: ['Vingt-trois centièmes, c\'est 2 bandes de 10 et encore 3 petits carrés.']
          },
          {
            type: 'carre', mode: 'lire', bandes: 3, cases: 4,
            consigne: ['Quelle fraction du grand carré est coloriée ?'],
            apres: ['3 bandes de 10 et 4 petits carrés : 34 petits carrés, c\'est ', { f: [34, 100] }, '.']
          },
          {
            type: 'carre', mode: 'colorier', cible: 30, egalite: [3, 10],
            consigne: ['Coloriez ', { f: [3, 10] }, ' du grand carré, puis comptez les petits carrés.'],
            apres: ['Trois dixièmes, ce sont 3 bandes, donc 30 petits carrés : ', { f: [3, 10] }, ' = ', { f: [30, 100] }, '.']
          },
          {
            type: 'curseur', max: 1, den: 100, cible: 45,
            droite: { grandes: 10, texteGrandes: g => String(g) },
            ecrire: { debut: '45 cm, c\'est ', fin: ' de mètre.' },
            consigne: ['Ce mètre ruban est gradué en centimètres. Faites glisser le curseur jusqu\'à 45 cm, puis complétez.'],
            apres: ['Un mètre, c\'est 100 centimètres : un centimètre est un centième de mètre.']
          },
          {
            type: 'monnaie', prix: 35, objet: 'le bonbon',
            consigne: ['Un bonbon coûte 35 centimes. Payez le prix exact avec les pièces, puis complétez.'],
            apres: ['1 euro, c\'est 100 centimes : un centime est un centième d\'euro.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Quand on partage l\'unité en ', { g: '100 parts égales' }, ', chaque part est ', { g: 'un centième' }, ' : ', { f: [1, 100] }, '.'],
              ['Cent centièmes font une unité : ', { f: [100, 100] }, ' = 1. Un centime est un centième d\'euro, un centimètre est un centième de mètre.'],
              ['Un dixième, c\'est 10 centièmes : ', { f: [1, 10] }, ' = ', { f: [10, 100] }, '. Une bande du grand carré contient 10 petits carrés.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Malik dit : « ', { f: [7, 10] }, ' = ', { f: [7, 100] }, '. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'centieme-dixieme', message: 'Un dixième, c\'est une bande du grand carré ; un centième, c\'est un petit carré.' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['Sept dixièmes, ce sont 7 bandes, donc 70 petits carrés : ', { f: [7, 10] }, ' = ', { f: [70, 100] }, '.']
          },
          {
            type: 'choix',
            figures: [
              { parts: 100, colories: [0], legende: [{ f: [1, 100] }] },
              { parts: 10, colories: [0], legende: [{ f: [1, 10] }] }
            ],
            consigne: ['Sofia dit : « ', { f: [1, 100] }, ' est plus grand que ', { f: [1, 10] }, ', car 100 est plus grand que 10. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'grand-denominateur', message: 'Comparez les parts coloriées des deux bandes.' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['Un centième est dix fois plus petit qu\'un dixième : ', { f: [1, 100] }, ' < ', { f: [1, 10] }, '.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'carre', mode: 'lire', bandes: 5, cases: 7, consigne: ['Quelle fraction du grand carré est coloriée ?'] },
          { type: 'carre', mode: 'lire', bandes: 0, cases: 8, consigne: ['Quelle fraction du grand carré est coloriée ?'] },
          { type: 'monnaie', prix: 62, objet: 'la gomme', consigne: ['Une gomme coûte 62 centimes. Payez le prix exact, puis complétez.'] },
          { type: 'completer', a: [3, 10], b: [30, 100], manque: 'num', facteur: true, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [1, 2], b: [50, 100], manque: 'num', facteur: false, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [1, 4], b: [25, 100], manque: 'num', facteur: false, consigne: ['Complétez pour que les deux fractions soient égales.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genColorier(), genLire(), genLire(), genCompleter(), genSigne(), genSigne(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genPrix(), genRanger()] }
    ]
  });
})(window.D6);
