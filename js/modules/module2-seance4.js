// Module 2, séance 4 : les millièmes (avec la loupe).
// Ce fichier est chargé après module2-fractions-decimales.js : il remplace la séance annoncée m2s4.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const F = D6.fractions;

  D6.ajouterErreurs({ 'millieme-centieme': 'Confond centième et millième' });

  // Un nombre de millièmes à trois chiffres non nuls (pas de zéro, pour commencer)
  const millieme = () => hasard(1, 9) * 100 + hasard(1, 9) * 10 + hasard(1, 9);

  // Générateurs pour l'entraînement et le défi
  function genLoupe() {
    const lire = Math.random() < 0.5;
    const cible = millieme();
    return lire
      ? { type: 'loupe', mode: 'lire', cible, consigne: ['Regardez le point A à la loupe, jusqu\'aux millièmes, et écrivez sa fraction.'] }
      : { type: 'loupe', mode: 'placer', cible, consigne: ['Avec la loupe, placez ', { f: [cible, 1000] }, ' sur la droite.'] };
  }
  function genBalance() {
    const m = millieme();
    return { type: 'balance', masse: m, objet: choisir(['le paquet', 'la boîte', 'le sac']), ecrire: choisir(['fraction', 'decomposition']), consigne: ['Équilibrez la balance avec les masses, puis complétez.'] };
  }
  function genCompleter() {
    const [a, b] = choisir([
      () => { const k = hasard(1, 9); return [[k, 10], [k * 100, 1000]]; },
      () => { const k = hasard(11, 99); return [[k, 100], [k * 10, 1000]]; },
      () => { const k = hasard(1, 9); return [[k * 100, 1000], [k, 10]]; },
      () => { const k = hasard(1, 9); return [[k, 100], [k * 10, 1000]]; }
    ])();
    return { type: 'completer', a, b, manque: 'num', facteur: false, consigne: [b[1] < a[1] ? 'Simplifiez : complétez pour que les deux fractions soient égales.' : 'Complétez pour que les deux fractions soient égales.'] };
  }
  function genSigne() {
    const k = hasard(1, 9);
    const b = choisir([[k * 100 - hasard(1, 9), 1000], [k * 100 + hasard(1, 99), 1000], [k, 1000], [k, 100], [k * 100, 1000]]);
    const [x, y] = Math.random() < 0.5 ? [[k, 10], b] : [b, [k, 10]];
    return { type: 'signe', a: x, b: y, figure: false, consigne: ['Complétez avec le signe <, > ou =.'] };
  }
  function genQuiARaison() {
    const k = hasard(2, 9);
    return {
      type: 'choix',
      consigne: ['Emma dit : « ', { f: [k, 1000] }, ' est plus grand que ', { f: [k, 100] }, ', car 1000 est plus grand que 100. » A-t-elle raison ?'],
      options: [
        { texte: 'Oui, elle a raison.', juste: false, erreur: 'grand-denominateur', message: 'Un millième est une part bien plus petite qu\'un centième.' },
        { texte: 'Non, elle a tort.', juste: true }
      ],
      explication: ['Un millième, c\'est un centième coupé en 10 : ', { f: [k, 1000] }, ' < ', { f: [k, 100] }, '.']
    };
  }

  function genRangerDefi() {
    const fractions = [];
    while (fractions.length < 4) {
      const d = choisir([10, 100, 1000]);
      const f = [hasard(1, d - 1), d];
      if (!fractions.some(g => F.comparer(f, g) === 0)) fractions.push(f);
    }
    if (new Set(fractions.map(f => f[1])).size < 3) return genRangerDefi();
    return { type: 'ranger', fractions, consigne: ['Défi : rangez ces fractions du plus petit au plus grand.'] };
  }
  function genMasses() {
    const k = hasard(2, 8);
    const proche = Math.random() < 0.5 ? k * 100 - hasard(1, 9) : k * 100 + hasard(1, 9);   // juste en dessous ou au-dessus
    const masses = melanger([[k, 10], [proche, 1000], [(k - 1) * 10 + hasard(1, 9), 100]]);
    const max = masses.reduce((m, f) => (F.comparer(f, m) > 0 ? f : m));
    const noms = ['Le paquet A', 'Le paquet B', 'Le paquet C'];
    return {
      type: 'choix',
      consigne: ['Défi : le paquet A pèse ', { f: masses[0] }, ' de kg, le paquet B ', { f: masses[1] }, ' de kg et le paquet C ', { f: masses[2] }, ' de kg. Lequel est le plus lourd ?'],
      options: masses.map((f, i) => ({ texte: noms[i], juste: f === max, erreur: 'comparaison', message: 'Écrivez les trois masses en grammes, c\'est-à-dire en millièmes de kilogramme.' })),
      aide: ['1 kg = 1000 g : écrivez chaque fraction en millièmes.'],
      explication: masses.flatMap((f, i) => [i ? ', ' : 'En grammes : ', noms[i].replace('Le paquet ', ''), ` pèse ${f[0] * (1000 / f[1])} g`]).concat(['.'])
    };
  }

  D6.ajouterSeance('m2', {
    id: 'm2s4',
    titre: 'Les millièmes',
    resume: 'Avec la loupe.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'loupe', mode: 'placer', cible: 347,
            consigne: ['Placez ', { f: [347, 1000] }, ' sur la droite. Cliquez sur un espace pour le regarder à la loupe, deux fois, jusqu\'à voir les millièmes.'],
            apres: ['Trois cent quarante-sept millièmes : entre 3 et 4 dixièmes, puis entre 34 et 35 centièmes, puis 7 millièmes de plus.']
          },
          {
            type: 'loupe', mode: 'lire', cible: 582,
            consigne: ['Regardez le point A à la loupe, jusqu\'aux millièmes, et écrivez sa fraction.']
          },
          {
            type: 'loupe', mode: 'placer', cible: 63,
            consigne: ['Placez ', { f: [63, 1000] }, ' sur la droite, avec la loupe.'],
            apres: ['Soixante-trois millièmes, c\'est moins d\'un dixième : 0 dixième, 6 centièmes et 3 millièmes.']
          },
          {
            type: 'balance', masse: 245, objet: 'le paquet de biscuits', ecrire: 'fraction',
            consigne: ['Équilibrez la balance avec les masses marquées, puis complétez.'],
            apres: ['1 kilogramme, c\'est 1000 grammes : un gramme est un millième de kilogramme.']
          },
          {
            type: 'balance', masse: 362, objet: 'la boîte', ecrire: 'decomposition',
            consigne: ['Équilibrez la balance, puis écrivez la masse avec des dixièmes, des centièmes et des millièmes de kilogramme.'],
            apres: ['Une masse de 100 g est un dixième de kg, 10 g un centième, 1 g un millième.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Quand on partage l\'unité en ', { g: '1000 parts égales' }, ', chaque part est ', { g: 'un millième' }, ' : ', { f: [1, 1000] }, '.'],
              ['Un dixième, c\'est 10 centièmes, et un centième, c\'est 10 millièmes : ', { f: [1, 10] }, ' = ', { f: [10, 100] }, ' = ', { f: [100, 1000] }, '.'],
              [{ f: [347, 1000] }, ' = ', { f: [3, 10] }, ' + ', { f: [4, 100] }, ' + ', { f: [7, 1000] }, '. Un gramme est un millième de kilogramme, un millimètre un millième de mètre.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Emma dit : « ', { f: [4, 1000] }, ' est plus grand que ', { f: [4, 100] }, ', car 1000 est plus grand que 100. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'grand-denominateur', message: 'Un millième est une part bien plus petite qu\'un centième.' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['Un millième, c\'est un centième coupé en 10 : ', { f: [4, 1000] }, ' < ', { f: [4, 100] }, '.']
          },
          {
            type: 'choix',
            consigne: ['Lina dit : « ', { f: [5, 10] }, ' = ', { f: [5, 1000] }, '. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'millieme-centieme', message: 'Un dixième, c\'est 100 millièmes.' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['Un dixième, c\'est 100 millièmes : ', { f: [5, 10] }, ' = ', { f: [500, 1000] }, '.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'completer', a: [3, 10], b: [300, 1000], manque: 'num', facteur: true, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [45, 100], b: [450, 1000], manque: 'num', facteur: true, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'completer', a: [7, 100], b: [70, 1000], manque: 'num', facteur: false, consigne: ['Complétez pour que les deux fractions soient égales.'] },
          { type: 'balance', masse: 128, objet: 'la pomme', ecrire: 'decomposition', consigne: ['Équilibrez la balance, puis écrivez la masse avec des dixièmes, des centièmes et des millièmes de kilogramme.'] },
          { type: 'signe', a: [299, 1000], b: [3, 10], figure: false, consigne: ['Complétez avec le signe <, > ou =.'] },
          { type: 'ranger', fractions: [[3, 10], [25, 100], [7, 1000], [305, 1000]], consigne: ['Rangez ces fractions du plus petit au plus grand.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genLoupe(), genLoupe(), genBalance(), genCompleter(), genCompleter(), genSigne(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genMasses(), genRangerDefi()] }
    ]
  });
})(window.D6);
