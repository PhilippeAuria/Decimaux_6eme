// Module 3, séance 1 : de la fraction à la virgule (2 unités et 35 centièmes s'écrivent 2,35).
// Ce fichier est chargé après module3-nombres-decimaux.js : il remplace la séance annoncée m3s1.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;

  // Générateurs pour l'entraînement et le défi
  function genVersDecimal() {
    const den = choisir([10, 100, 100, 1000]);
    const k = hasard(1, den === 10 ? 59 : den === 100 ? 599 : 2999);
    return { type: 'virgule', mode: 'versDecimal', k, den, consigne: ['Écrivez cette fraction avec une virgule.'] };
  }
  function genSomme() {
    const den = choisir([10, 100, 1000]);
    return { type: 'virgule', mode: 'somme', entier: hasard(1, 12), k: hasard(1, den - 1), den, consigne: ['Écrivez ce nombre avec une virgule.'] };
  }
  function genVersFraction() {
    const den = choisir([10, 100, 1000]);
    return { type: 'virgule', mode: 'versFraction', k: hasard(11, den * 9), den, consigne: ['Écrivez ce nombre sous forme de fraction décimale.'] };
  }
  function genTableau() {
    const u = hasard(0, 9), d = hasard(0, 9), c = hasard(1, 9);
    return {
      type: 'tableau', colonnes: ['U', 'd', 'c'], chiffres: { U: u, d, c }, figure: { carres: [u, d * 10 + c] },
      consigne: ['Chaque grand carré est une unité. Placez les chiffres dans le tableau.']
    };
  }
  function genGlisse() {
    const chiffres = String(hasard(12, 999));
    const but = -choisir([1, 2]);
    const nom = but === -1 ? 'dixièmes' : 'centièmes';
    return {
      type: 'glisse', chiffres, depart: 0, but, question: [`${chiffres} ${nom} = `],
      consigne: [`${chiffres} ${nom}, c'est ${chiffres} divisé par ${but === -1 ? 10 : 100}. Faites glisser les chiffres, puis écrivez le nombre.`]
    };
  }
  function genQuiARaison() {
    const k = hasard(1, 9);
    return {
      type: 'choix',
      consigne: ['Tom écrit : « ', { f: [k, 10] }, ` = ${k},10 ». A-t-il raison ?`],
      options: [
        { texte: 'Oui, il a raison.', juste: false, erreur: 'virgule', message: 'Combien d\'unités entières y a-t-il dans cette fraction ?' },
        { texte: 'Non, il a tort.', juste: true }
      ],
      explication: [{ f: [k, 10] }, ` est plus petit que 1 : 0 unité et ${k} dixièmes, donc 0,${k}. Le 10 du dénominateur ne s'écrit pas après la virgule.`]
    };
  }

  function genEgal() {
    const e = hasard(1, 9), c = hasard(1, 9);
    const options = melanger([
      { texte: `${e},0${c}`, juste: true },
      { texte: `${e},${c}`, juste: false, erreur: 'position-chiffre', message: `Le ${c} est un chiffre des centièmes : il doit être au deuxième rang après la virgule.` },
      { texte: `${e},${c}0`, juste: false, erreur: 'position-chiffre', message: `${e},${c}0, c'est ${c} dixièmes, pas ${c} centièmes.` },
      { texte: `${e}0,${c}`, juste: false, erreur: 'virgule', message: 'La partie entière est ' + e + '.' }
    ]);
    return {
      type: 'choix',
      consigne: ['Défi : quel nombre est égal à ', String(e), ' + ', { f: [c, 100] }, ' ?'],
      options,
      aide: [`Il y a ${e} unités, 0 dixième et ${c} centièmes.`],
      explication: [`${e} unités, 0 dixième et ${c} centièmes : ${e},0${c}. Le 0 garde la place des dixièmes.`]
    };
  }

  D6.ajouterSeance('m3', {
    id: 'm3s1',
    titre: 'De la fraction à la virgule',
    resume: '2 unités et 35 centièmes s\'écrivent 2,35.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'tableau', colonnes: ['U', 'd', 'c'], chiffres: { U: 2, d: 3, c: 5 }, figure: { carres: [2, 35] },
            consigne: ['Chaque grand carré est une unité. Il y a 2 grands carrés entiers et 35 centièmes. Placez les chiffres dans le tableau de numération.'],
            apres: ['2 unités, 3 dixièmes (3 bandes) et 5 centièmes (5 petits carrés) : on écrit ', { g: '2,35' }, '. La virgule sépare les unités des dixièmes.']
          },
          {
            type: 'glisse', chiffres: '235', depart: 0, but: -2, question: ['235 centièmes = '],
            consigne: ['Voici le glisse-nombre. 235 centièmes, c\'est 235 divisé par 100. Faites glisser les chiffres pour diviser par 100, puis écrivez le nombre.'],
            apres: ['Diviser par 100, c\'est glisser de deux rangs vers la droite : ', { f: [235, 100] }, ' = 2,35.']
          },
          {
            type: 'tableau', colonnes: ['U', 'd'], chiffres: { U: 1, d: 7 }, figure: { bandes: [1, 7] },
            consigne: ['Chaque bande est une unité, partagée en dixièmes. Placez les chiffres dans le tableau.'],
            apres: ['1 unité et 7 dixièmes : 1,7.']
          },
          {
            type: 'tableau', colonnes: ['U', 'd', 'c'], chiffres: { U: 3, d: 4, c: 5 }, figure: { monnaie: [3, 4, 5] },
            consigne: ['Voici le contenu d\'un porte-monnaie : des pièces de 1 euro, de 10 centimes et de 1 centime. Placez les chiffres dans le tableau.'],
            apres: ['3 euros, 4 pièces de 10 centimes (des dixièmes d\'euro) et 5 pièces de 1 centime (des centièmes) : 3,45 €.']
          },
          {
            type: 'glisse', chiffres: '47', depart: 0, but: -1, question: ['47 dixièmes = '],
            consigne: ['47 dixièmes, c\'est 47 divisé par 10. Faites glisser les chiffres, puis écrivez le nombre.'],
            apres: ['Diviser par 10, c\'est glisser d\'un rang vers la droite : ', { f: [47, 10] }, ' = 4,7.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              [{ f: [235, 100] }, ' = 2 + ', { f: [35, 100] }, ' = ', { g: '2,35' }, '. La ', { g: 'virgule' }, ' sépare la partie entière (2) de la partie décimale (35).'],
              ['Après la virgule : le premier chiffre est celui des ', { g: 'dixièmes' }, ', le deuxième celui des ', { g: 'centièmes' }, ', le troisième celui des ', { g: 'millièmes' }, '.'],
              ['Diviser par 10, c\'est faire glisser les chiffres d\'un rang vers la droite ; diviser par 100, de deux rangs.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Tom écrit : « ', { f: [3, 10] }, ' = 3,10 ». A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'virgule', message: 'Combien d\'unités entières y a-t-il dans trois dixièmes ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: [{ f: [3, 10] }, ' est plus petit que 1 : 0 unité et 3 dixièmes, donc 0,3.']
          },
          { type: 'tableau', colonnes: ['U', 'd', 'c'], chiffres: { U: 0, d: 6, c: 8 }, figure: { carres: [0, 68] }, consigne: ['Le grand carré est une unité. Placez les chiffres dans le tableau.'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'virgule', mode: 'versDecimal', k: 235, den: 100, consigne: ['Écrivez cette fraction avec une virgule.'] },
          { type: 'virgule', mode: 'versDecimal', k: 7, den: 10, consigne: ['Écrivez cette fraction avec une virgule.'] },
          { type: 'virgule', mode: 'somme', entier: 5, k: 42, den: 100, consigne: ['Écrivez ce nombre avec une virgule.'] },
          { type: 'virgule', mode: 'somme', entier: 3, k: 125, den: 1000, consigne: ['Écrivez ce nombre avec une virgule.'] },
          { type: 'virgule', mode: 'versFraction', k: 38, den: 10, consigne: ['Écrivez ce nombre sous forme de fraction décimale.'] },
          { type: 'virgule', mode: 'versFraction', k: 1207, den: 100, consigne: ['Écrivez ce nombre sous forme de fraction décimale.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genVersDecimal(), genVersDecimal(), genSomme(), genVersFraction(), genTableau(), genGlisse(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genEgal(), { type: 'virgule', mode: 'versDecimal', k: hasard(1, 9) * 100 + hasard(1, 9), den: 1000, consigne: ['Défi : écrivez cette fraction avec une virgule.'] }] }
    ]
  });
})(window.D6);
