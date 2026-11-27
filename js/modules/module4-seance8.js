// Module 4, séance 8 : estimer un résultat. On arrondit chaque nombre à l'unité, on calcule de tête,
// et l'ordre de grandeur permet de repérer une virgule mal placée ou une erreur de calculatrice.
// Ce fichier est chargé après module4-operations.js : il remplace la séance annoncée m4s8.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const vt = (v, den) => D6.decimaux.valeurTexte(0, v, den);
  const PERSONNES = [{ nom: 'Lina', il: 'elle' }, { nom: 'Hugo', il: 'il' }, { nom: 'Jade', il: 'elle' }, { nom: 'Malik', il: 'il' }];
  const DIXIEMES = [1, 2, 3, 4, 6, 7, 8, 9];
  const SIGNE = { '+': '+', '-': '−', '×': '×' };
  const NOM = { '+': 'la somme', '-': 'la différence', '×': 'le produit' };

  // Un nombre décimal dont le chiffre des dixièmes n'est ni 0 ni 5 (l'arrondi à l'unité est alors sans hésitation)
  function nombre(min, max, dec) {
    const e = hasard(min, max), d = choisir(DIXIEMES);
    return dec === 2 ? vt(e * 100 + d * 10 + hasard(1, 9), 100) : vt(e * 10 + d, 10);
  }
  const rond = t => { const [n, d] = D6.decimaux.fraction(t); return Math.round(n / d); };
  // Le résultat exact de a op b, en texte, et ses deux voisins (virgule décalée d'un rang)
  function resultats(a, s, b) {
    const [na, da] = D6.decimaux.fraction(a), [nb, db] = D6.decimaux.fraction(b);
    let num, den;
    if (s === '×') { num = na * nb; den = da * db; } else {
      den = Math.max(da, db);
      num = s === '+' ? na * (den / da) + nb * (den / db) : na * (den / da) - nb * (den / db);
    }
    return { juste: vt(num, den), fois10: vt(num * 10, den), sur10: vt(num, den * 10) };
  }
  const calculer = (x, s, y) => (s === '+' ? x + y : s === '-' ? x - y : x * y);

  function couple(signe, difficile) {
    if (signe === '×') return difficile ? [nombre(10, 19, 1), nombre(3, 9, 1)] : [nombre(2, 9, 1), nombre(2, 6, 1)];
    if (signe === '-') { const a = nombre(12, 40, choisir([1, 2])); return [a, nombre(2, rond(a) - 4, choisir([1, 2]))]; }
    return [nombre(5, 40, choisir([1, 2])), nombre(2, 30, choisir([1, 2]))];
  }
  function genEstimer(signe, difficile) {
    const [a, b] = couple(signe, difficile);
    return { type: 'estimer', a, signe, b, consigne: [`Estimez ${a} ${SIGNE[signe]} ${b}, puis retrouvez le résultat exact.`] };
  }
  function genCalculatrice() {
    const p = choisir(PERSONNES), signe = choisir(['×', '×', '+']);
    const [a, b] = couple(signe);
    const r = resultats(a, signe, b), lu = choisir(['juste', 'fois10', 'sur10']);
    const est = calculer(rond(a), signe, rond(b)), possible = lu === 'juste';
    return {
      type: 'choix',
      consigne: [`${p.nom} tape ${a} ${SIGNE[signe]} ${b} sur sa calculatrice et lit ${r[lu]}. Sans poser le calcul, ce résultat est-il possible ?`],
      options: [
        { texte: 'Oui, il est possible.', juste: possible, erreur: 'estimation', message: `Arrondissez ${a} et ${b} à l'unité, puis calculez de tête. ${r[lu]} est-il proche ?` },
        { texte: `Non, ${p.il} s'est trompé${p.il === 'elle' ? 'e' : ''} en tapant.`, juste: !possible, erreur: 'estimation', message: `Arrondissez ${a} et ${b} à l'unité, puis calculez de tête. ${r[lu]} est-il proche ?` }
      ].map(o => (o.juste ? { texte: o.texte, juste: true } : o)),
      explication: [`${a} ${SIGNE[signe]} ${b} ≈ ${rond(a)} ${SIGNE[signe]} ${rond(b)} = ${est}. ${possible ? `${r[lu]} est proche de ${est} : c'est possible (et c'est juste).` : `${r[lu]} est loin de ${est} : il y a une erreur, sans doute une touche « virgule » mal tapée. Le bon résultat est ${r.juste}.`}`]
    };
  }
  function genQuelResultat(signe) {
    const s = signe || choisir(['+', '-', '×']);
    const [a, b] = couple(s);
    const r = resultats(a, s, b), est = calculer(rond(a), s, rond(b));
    const message = v => `${v} est loin de ${NOM[s]} des nombres arrondis. Arrondissez ${a} et ${b} à l'unité, puis calculez de tête.`;
    return {
      type: 'choix',
      consigne: [`Sans poser le calcul, quel est le résultat de ${a} ${SIGNE[s]} ${b} ?`],
      options: melanger([
        { texte: r.juste, juste: true },
        { texte: r.fois10, juste: false, erreur: 'estimation', message: message(r.fois10) },
        { texte: r.sur10, juste: false, erreur: 'estimation', message: message(r.sur10) }
      ]),
      explication: [`${a} ${SIGNE[s]} ${b} ≈ ${rond(a)} ${SIGNE[s]} ${rond(b)} = ${est}. Seul ${r.juste} est proche de ${est}.`]
    };
  }
  // Des courses : le budget est assez loin de l'estimation pour que l'on puisse décider sans calcul exact
  const ARTICLES = ['un cahier', 'une trousse', 'un livre', 'une gourde', 'un classeur', 'un compas', 'une règle', 'un stylo plume'];
  const CENTIMES = [10, 15, 20, 30, 40, 49, 60, 75, 80, 90, 95, 99];
  function genProbleme(difficile) {
    const p = choisir(PERSONNES);
    const n = difficile ? 4 : 3;
    const noms = melanger(ARTICLES).slice(0, n);
    const prix = noms.map(() => hasard(1, 9) * 100 + choisir(CENTIMES));
    const total = prix.reduce((x, y) => x + y, 0);
    const est = prix.reduce((x, c) => x + Math.round(c / 100), 0);
    const assez = Math.random() < 0.5;
    const budget = assez ? est + hasard(3, 5) : Math.max(2, est - hasard(3, 5));
    const ok = total <= budget * 100;
    const liste = noms.map((o, i) => `${o} à ${D6.decimaux.decimal(prix[i], 100)} €`);
    return {
      type: 'choix',
      consigne: [`${p.nom} achète ${liste.slice(0, -1).join(', ')} et ${liste[n - 1]}. ${p.il === 'elle' ? 'Elle' : 'Il'} a ${budget} €. Sans poser l'addition, ${p.il === 'elle' ? 'a-t-elle' : 'a-t-il'} assez d'argent ?`],
      options: [
        { texte: 'Oui, assez.', juste: ok, erreur: 'estimation', message: 'Arrondissez chaque prix à l\'euro le plus proche, puis additionnez de tête.' },
        { texte: 'Non, pas assez.', juste: !ok, erreur: 'estimation', message: 'Arrondissez chaque prix à l\'euro le plus proche, puis additionnez de tête.' }
      ].map(o => (o.juste ? { texte: o.texte, juste: true } : o)),
      explication: [`En arrondissant : ${prix.map(c => Math.round(c / 100)).join(' + ')} = ${est} €. ${ok ? `C'est moins que ${budget} € : ${p.il} a assez.` : `C'est plus que ${budget} € : ${p.il} n'a pas assez.`} (Le total exact est ${D6.decimaux.decimal(total, 100)} €.)`]
    };
  }

  D6.ajouterSeance('m4', {
    id: 'm4s8',
    titre: 'Estimer un résultat',
    resume: 'Trouver un ordre de grandeur avant de calculer.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'estimer', a: '19,8', signe: '+', b: '30,9',
            consigne: ['19,8 est presque 20. Arrondissez les deux nombres, calculez de tête, puis retrouvez le résultat exact parmi les étiquettes. Le signe ≈ se lit « environ égal à ».'],
            apres: ['20 + 31 = 51 : le résultat est environ 51. Parmi 507, 50,7 et 5,07, seul 50,7 est proche de 51.']
          },
          {
            type: 'estimer', a: '4,8', signe: '×', b: '3,1',
            consigne: ['Estimez 4,8 × 3,1, puis retrouvez le résultat exact.'],
            apres: ['5 × 3 = 15 : le résultat est environ 15. C\'est 14,88, et pas 148,8 ni 1,488.']
          },
          {
            type: 'estimer', a: '12,1', signe: '-', b: '3,92',
            consigne: ['Estimez 12,1 − 3,92. Attention : 3,92 est tout près de 4.'],
            apres: ['12 − 4 = 8 : 12,1 − 3,92 = 8,18.']
          },
          {
            type: 'estimer', a: '0,9', signe: '×', b: '21,3',
            consigne: ['Estimez 0,9 × 21,3. 0,9 est presque 1.'],
            apres: ['1 × 21 = 21 : 0,9 × 21,3 = 19,17. Le résultat est un peu plus petit que 21,3, puisque 0,9 est plus petit que 1.']
          },
          {
            type: 'choix',
            consigne: ['Lina tape 6,2 × 4,9 sur sa calculatrice et lit 303,8. Sans poser le calcul, ce résultat est-il possible ?'],
            options: [
              { texte: 'Oui, il est possible.', juste: false, erreur: 'estimation', message: 'Arrondissez 6,2 et 4,9 à l\'unité, puis calculez de tête. 303,8 est-il proche ?' },
              { texte: 'Non, elle s\'est trompée en tapant.', juste: true }
            ],
            explication: ['6,2 × 4,9 ≈ 6 × 5 = 30. 303,8 est bien trop grand : Lina a sans doute oublié une virgule en tapant 6,2 (elle a tapé 62). Le bon résultat est 30,38.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Pour ', { g: 'estimer' }, ' un résultat, on arrondit chaque nombre à l\'unité, puis on calcule de tête : 4,8 × 3,1 ≈ 5 × 3 = 15.'],
              ['Le signe ≈ se lit « environ égal à ».'],
              ['L\'estimation ne donne pas le résultat exact, mais elle permet de ', { g: 'vérifier' }, ' un calcul : 14,88 est proche de 15, alors que 148,8 et 1,488 sont impossibles.'],
              ['Avant de poser un calcul ou d\'utiliser la calculatrice, on estime : une virgule mal placée se voit tout de suite.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Hugo a posé 3,8 × 2,1 et trouve 79,8. Sans refaire le calcul, que pensez-vous de son résultat ?'],
            options: [
              { texte: 'C\'est possible.', juste: false, erreur: 'estimation', message: '3,8 est presque 4 et 2,1 est presque 2. Combien font 4 × 2 ?' },
              { texte: 'C\'est faux : le résultat doit être proche de 8.', juste: true },
              { texte: 'On ne peut pas savoir sans refaire le calcul.', juste: false, erreur: 'estimation', message: 'On peut estimer : arrondissez 3,8 et 2,1 à l\'unité, puis calculez de tête.' }
            ],
            explication: ['3,8 × 2,1 ≈ 4 × 2 = 8. 79,8 est dix fois trop grand : Hugo a mal placé la virgule. 3,8 × 2,1 = 7,98.']
          },
          {
            type: 'choix',
            consigne: ['Sans poser le calcul, quel est le résultat de 9,7 + 5,8 ?'],
            options: [
              { texte: '155', juste: false, erreur: 'estimation', message: '9,7 est presque 10 et 5,8 presque 6. Combien font 10 + 6 ?' },
              { texte: '15,5', juste: true },
              { texte: '1,55', juste: false, erreur: 'estimation', message: '9,7 est presque 10 et 5,8 presque 6. Combien font 10 + 6 ?' }
            ],
            explication: ['9,7 + 5,8 ≈ 10 + 6 = 16. Seul 15,5 est proche de 16.']
          },
          { type: 'estimer', a: '7,2', signe: '×', b: '2,9', consigne: ['Estimez 7,2 × 2,9, puis retrouvez le résultat exact.'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'estimer', a: '28,7', signe: '+', b: '11,4', consigne: ['Estimez, puis retrouvez le résultat exact.'] },
          { type: 'estimer', a: '9,1', signe: '×', b: '5,8', consigne: ['Estimez, puis retrouvez le résultat exact.'] },
          { type: 'estimer', a: '25,3', signe: '-', b: '9,8', consigne: ['Estimez, puis retrouvez le résultat exact.'] },
          {
            type: 'choix',
            consigne: ['Inès achète un cahier à 2,90 €, une trousse à 6,15 € et un livre à 7,80 €. Elle a 20 €. Sans poser l\'addition, a-t-elle assez d\'argent ?'],
            options: [
              { texte: 'Oui, assez.', juste: true },
              { texte: 'Non, pas assez.', juste: false, erreur: 'estimation', message: 'Arrondissez chaque prix à l\'euro le plus proche, puis additionnez de tête.' }
            ],
            explication: ['En arrondissant : 3 + 6 + 8 = 17 €. C\'est moins que 20 € : elle a assez. (Le total exact est 16,85 €.)']
          }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genEstimer('+'), genEstimer('×'), genEstimer('-'), genCalculatrice(), genQuelResultat(), genProbleme()])
      },
      { phase: 'defi', generer: () => [genEstimer('×', true), genQuelResultat('×'), genProbleme(true)] }
    ]
  });
})(window.D6);
