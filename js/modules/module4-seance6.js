// Module 4, séance 6 : multiplier un nombre décimal par un nombre entier. Des bandes mises bout à bout sur la droite
// graduée, les jetons multipliés puis échangés, et le calcul en dixièmes ou en centièmes.
// Ce fichier est chargé après module4-operations.js : il remplace la séance annoncée m4s6.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const vt = (v, den) => D6.decimaux.valeurTexte(0, v, den);
  const PERSONNES = [{ nom: 'Inès', il: 'elle' }, { nom: 'Hugo', il: 'il' }, { nom: 'Lina', il: 'elle' }, { nom: 'Nathan', il: 'il' }];

  // Un nombre à dec chiffres après la virgule, dont le dernier n'est pas un zéro, entre min et max (en 1/10^dec)
  function decimal(dec, min, max) {
    let v;
    do { v = hasard(min, max); } while (v % 10 === 0);
    return vt(v, 10 ** dec);
  }

  function genBandes() {
    const k = hasard(2, 9), n = hasard(3, 5);
    return { type: 'boutabout', a: vt(k, 10), n, dixiemes: Math.random() < 0.5, consigne: [`Mettez ${n} bandes de ${vt(k, 10)} bout à bout pour calculer ${vt(k, 10)} × ${n}.`] };
  }
  function genJetons() {
    const n = hasard(2, 4);
    const a = decimal(2, 101, Math.floor(900 / n));
    return { type: 'jetons', colonnes: ['U', 'd', 'c'], operation: { a, signe: '×', b: String(n) }, consigne: [`Calculez ${a} × ${n} avec les jetons.`] };
  }
  function genCalcul(difficile) {
    const dec = difficile ? choisir([2, 3]) : choisir([1, 2]);
    const n = difficile ? hasard(6, 9) : hasard(2, 6);
    const a = decimal(dec, dec === 1 ? 11 : 101, dec === 3 ? 2999 : 999);
    return { type: 'calcul', a, signe: '×', b: String(n), consigne: [difficile ? `Défi : calculez ${a} × ${n}.` : `Calculez ${a} × ${n}.`] };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const k = hasard(2, 9), n = hasard(3, 9);
    if (k * n < 10) return genQuiARaison();
    const a = vt(k, 10), faux = `0,${k * n}`, juste = vt(k * n, 10);
    return {
      type: 'choix',
      consigne: [`${p.nom} a calculé : ${a} × ${n} = ${faux}. A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: false, erreur: 'produit-decimal', message: `${a} × ${n}, c'est ${n} fois ${k} dixièmes. Combien de dixièmes en tout ?` },
        { texte: `Non, ${p.il} a tort.`, juste: true }
      ],
      explication: [`${n} × ${k} dixièmes = ${k * n} dixièmes, c'est ${juste}, pas ${faux} (qui est ${k * n} centièmes). Un résultat plus petit que ${a} n'est pas possible : on prend ${n} fois ${a}.`]
    };
  }
  function genAddition() {
    const k = hasard(2, 9), n = hasard(3, 5), a = vt(k, 10);
    return {
      type: 'choix',
      consigne: [`Quel calcul donne le même résultat que ${a} × ${n} ?`],
      options: melanger([
        { texte: Array(n).fill(a).join(' + '), juste: true },
        { texte: `${a} + ${n}`, juste: false, erreur: 'choix-faux', message: `${a} × ${n}, c'est ${n} fois ${a}, pas ${a} plus ${n}.` },
        { texte: Array(k).fill(n).join(' + '), juste: false, erreur: 'choix-faux', message: `Cette addition donne ${k * n}, un nombre entier. Comptez combien de fois on prend ${a}.` }
      ]),
      explication: [`${a} × ${n}, c'est ${n} fois ${a} : ${Array(n).fill(a).join(' + ')} = ${vt(k * n, 10)}.`]
    };
  }
  function genProbleme() {
    const cas = choisir([
      { phrase: (a, n) => `Un cahier coûte ${a} €. Combien coûtent ${n} cahiers ?`, dec: 2, min: 105, max: 395, unite: '€' },
      { phrase: (a, n) => `Une bouteille contient ${a} L de jus. Combien de litres dans ${n} bouteilles ?`, dec: 2, min: 25, max: 175, unite: 'L' },
      { phrase: (a, n) => `Un tour de piste mesure ${a} km. Malik fait ${n} tours. Quelle distance parcourt-il ?`, dec: 1, min: 4, max: 25, unite: 'km' }
    ]);
    const a = decimal(cas.dec, cas.min, cas.max), n = hasard(3, 6);
    const centimes = D6.decimaux.fraction(a)[0] * n;
    if (cas.unite === '€' && centimes % 10 === 0 && centimes % 100 !== 0) return genProbleme();   // pas de « 2,7 € »
    return { type: 'calcul', a, signe: '×', b: String(n), unite: cas.unite, consigne: [cas.phrase(a, n)] };
  }

  D6.ajouterSeance('m4', {
    id: 'm4s6',
    titre: 'Multiplier un décimal par un entier',
    resume: 'Des bandes mises bout à bout.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'boutabout', a: '0,4', n: 3, dixiemes: true,
            consigne: ['Une bande mesure 0,4. Mettez 3 bandes bout à bout, depuis 0. Quelle longueur obtenez-vous ?'],
            apres: ['3 × 4 dixièmes = 12 dixièmes = 1,2. 0,4 × 3 = 0,4 + 0,4 + 0,4 = 1,2.']
          },
          {
            type: 'boutabout', a: '0,7', n: 4, dixiemes: true,
            consigne: ['Calculez 0,7 × 4 avec les bandes.'],
            apres: ['4 × 7 dixièmes = 28 dixièmes, c\'est 2 unités et 8 dixièmes : 0,7 × 4 = 2,8.']
          },
          {
            type: 'boutabout', a: '1,5', n: 3,
            consigne: ['Calculez 1,5 × 3 avec les bandes.'],
            apres: ['3 × 1 = 3 et 3 × 5 dixièmes = 15 dixièmes = 1,5. 3 + 1,5 = 4,5.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], operation: { a: '1,35', signe: '×', b: '3' },
            consigne: ['Le tableau représente 1,35. Multipliez par 3 : chaque jeton devient 3 jetons. Faites les échanges, puis écrivez le résultat.'],
            apres: ['15 centièmes donnent 1 dixième et 5 centièmes ; 9 + 1 = 10 dixièmes donnent 1 unité ; 3 + 1 = 4 unités. 1,35 × 3 = 4,05.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], operation: { a: '0,85', signe: '×', b: '4' },
            consigne: ['Calculez 0,85 × 4 avec les jetons.'],
            apres: ['20 centièmes = 2 dixièmes ; 32 + 2 = 34 dixièmes = 3 unités et 4 dixièmes. 0,85 × 4 = 3,4.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['0,4 × 3, c\'est ', { g: '3 fois 0,4' }, ' : 0,4 + 0,4 + 0,4.'],
              ['On compte en dixièmes : 3 × 4 dixièmes = 12 dixièmes = 1,2. Avec des centièmes : 1,35 × 3 = 135 centièmes × 3 = 405 centièmes = 4,05.'],
              ['Quand on multiplie par un nombre entier plus grand que 1, le résultat est ', { g: 'plus grand' }, ' que le nombre de départ.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Inès a calculé : 0,4 × 3 = 0,12. A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'produit-decimal', message: '0,4 × 3, c\'est 3 fois 4 dixièmes. Combien de dixièmes en tout ?' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['3 × 4 dixièmes = 12 dixièmes = 1,2. Inès a écrit 12 centièmes. D\'ailleurs, 0,12 est plus petit que 0,4 : impossible, puisqu\'on prend 3 fois 0,4.']
          },
          genAddition(),
          { type: 'boutabout', a: '0,3', n: 5, dixiemes: true, consigne: ['Calculez 0,3 × 5 avec les bandes.'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'calcul', a: '2,4', signe: '×', b: '3', consigne: ['Calculez. Pensez en dixièmes.'] },
          { type: 'calcul', a: '0,25', signe: '×', b: '4', consigne: ['Calculez. Pensez en centièmes.'] },
          { type: 'calcul', a: '1,06', signe: '×', b: '5', consigne: ['Calculez.'] },
          { type: 'calcul', a: '1,35', signe: '×', b: '3', unite: '€', consigne: ['Un cahier coûte 1,35 €. Combien coûtent 3 cahiers ?'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genBandes(), genJetons(), genCalcul(), genCalcul(), genQuiARaison(), genAddition(), genProbleme()])
      },
      { phase: 'defi', generer: () => [genCalcul(true), genProbleme()] }
    ]
  });
})(window.D6);
