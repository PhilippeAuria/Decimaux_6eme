// Module 3, séance 2 : le tableau de numération (placer des jetons et faire des échanges, glisse-nombre).
// Ce fichier est chargé après module3-nombres-decimaux.js : il remplace la séance annoncée m3s2.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const dec = (k, d) => D6.decimaux.decimal(k, d);

  // Générateurs pour l'entraînement et le défi
  function genPlacer() {
    const nombre = dec(hasard(101, 999), 100);
    return { type: 'jetons', colonnes: ['U', 'd', 'c'], cible: nombre, consigne: [`Placez des jetons pour représenter ${nombre}.`] };
  }
  function genLire() {
    const u = hasard(1, 4), d = hasard(10, 16), c = hasard(1, 9);
    const nombre = dec(u * 100 + d * 10 + c, 100);
    return {
      type: 'jetons', colonnes: ['U', 'd', 'c'], depart: { U: u, d, c }, cible: nombre, ecrire: true,
      consigne: [`Il y a ${u} jetons en unités, ${d} en dixièmes et ${c} en centièmes. Faites les échanges, puis écrivez le nombre.`]
    };
  }
  function genAjouter() {
    const base = hasard(101, 899);
    const ajout = hasard(2, 9);
    const fin = base + ajout;
    if (Math.floor(fin / 10) === Math.floor(base / 10)) return genAjouter();   // il faut un échange
    const b = dec(base, 100);
    return {
      type: 'jetons', colonnes: ['U', 'd', 'c'], depart: { U: Math.floor(base / 100), d: Math.floor(base / 10) % 10, c: base % 10 },
      cible: dec(fin, 100), ecrire: true,
      consigne: [`Le tableau représente ${b}. Ajoutez ${ajout} centièmes, faites les échanges, puis écrivez le nombre obtenu.`]
    };
  }
  function genGlisse() {
    const chiffres = String(hasard(12, 98));
    const depart = -choisir([1, 2]);
    const sens = Math.random() < 0.5 ? 1 : -1;
    const pas = choisir([1, 2]);
    const but = depart + sens * pas;
    if (but < -3 || but + chiffres.length - 1 > 2) return genGlisse();   // les chiffres doivent rester dans le tableau
    const facteur = 10 ** pas;
    const op = sens > 0 ? '×' : ':';
    const nombre = D6.glisseEcrire(chiffres, depart);
    return {
      type: 'glisse', chiffres, depart, but, question: [`${nombre} ${op} ${facteur} = `],
      consigne: [`Calculez ${nombre} ${op} ${facteur} avec le glisse-nombre, puis écrivez le résultat.`]
    };
  }
  function genTableau() {
    const D = hasard(0, 3), U = hasard(1, 9), d = hasard(0, 9), c = hasard(0, 9);
    const nombre = `${D ? D : ''}${U},${d}${c}`;
    return { type: 'tableau', colonnes: ['D', 'U', 'd', 'c'], chiffres: { D, U, d, c }, consigne: [`Placez ${nombre} dans le tableau de numération.`] };
  }
  function genQuiARaison() {
    const u = hasard(1, 4), d = hasard(11, 15), c = hasard(1, 9);
    const juste = dec(u * 100 + d * 10 + c, 100);
    return {
      type: 'choix',
      consigne: [`Le tableau contient ${u} jetons en unités, ${d} en dixièmes et ${c} en centièmes. Sofia dit : « C'est ${u},${d}${c}. » A-t-elle raison ?`],
      options: [
        { texte: 'Oui, elle a raison.', juste: false, erreur: 'echange', message: 'Une colonne a plus de 9 jetons : que faut-il faire ?' },
        { texte: 'Non, elle a tort.', juste: true }
      ],
      explication: [`${d} dixièmes, c'est 1 unité et ${d - 10} dixièmes : le nombre est ${juste}.`]
    };
  }

  D6.ajouterSeance('m3', {
    id: 'm3s2',
    titre: 'Le tableau de numération',
    resume: 'Placer des jetons et faire des échanges.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], cible: '3,42',
            consigne: ['Placez des jetons dans le tableau pour représenter 3,42.'],
            apres: ['3 jetons en unités, 4 en dixièmes, 2 en centièmes : chaque chiffre dit combien de jetons il y a dans sa colonne.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], depart: { U: 2, d: 13, c: 5 }, cible: '3,35', ecrire: true,
            consigne: ['Il y a 2 jetons en unités, 13 en dixièmes et 5 en centièmes. Faites les échanges pour qu\'aucune colonne n\'ait plus de 9 jetons, puis écrivez le nombre.'],
            apres: ['10 dixièmes valent 1 unité : 2 unités et 13 dixièmes, c\'est 3 unités et 3 dixièmes.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], depart: { U: 2, d: 3, c: 5 }, cible: '2,43', ecrire: true,
            consigne: ['Le tableau représente 2,35. Ajoutez 8 centièmes, faites les échanges, puis écrivez le nombre obtenu.'],
            apres: ['5 + 8 = 13 centièmes : on échange 10 centièmes contre 1 dixième. 2,35 + 0,08 = 2,43.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], depart: { U: 4, d: 0, c: 2 }, cible: '3,97', ecrire: true,
            consigne: ['Le tableau représente 4,02. Enlevez 5 centièmes, puis écrivez le nombre obtenu.'],
            apres: ['Pour enlever 5 centièmes, on a cassé une unité en 10 dixièmes, puis un dixième en 10 centièmes. 4,02 − 0,05 = 3,97.']
          },
          {
            type: 'glisse', chiffres: '342', depart: -2, but: -1, question: ['3,42 × 10 = '],
            consigne: ['Avec le glisse-nombre, calculez 3,42 × 10, puis écrivez le résultat.'],
            apres: ['Multiplier par 10, c\'est glisser d\'un rang vers la gauche : chaque chiffre prend une valeur 10 fois plus grande.']
          },
          {
            type: 'glisse', chiffres: '56', depart: -1, but: -3, question: ['5,6 : 100 = '],
            consigne: ['Avec le glisse-nombre, calculez 5,6 : 100, puis écrivez le résultat.'],
            apres: ['Diviser par 100, c\'est glisser de deux rangs vers la droite. On écrit des zéros pour les rangs vides : 0,056.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Dans le tableau de numération, une colonne vaut ', { g: '10 fois' }, ' la colonne à sa droite : 1 unité = 10 dixièmes, 1 dixième = 10 centièmes.'],
              ['Quand une colonne a 10 jetons ou plus, on les ', { g: 'échange' }, ' contre 1 jeton de la colonne de gauche. Pour enlever, on peut casser 1 jeton en 10 jetons de la colonne de droite.'],
              ['Multiplier par 10, 100, 1000, c\'est glisser les chiffres de 1, 2, 3 rangs vers la gauche ; diviser, c\'est les glisser vers la droite.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Le tableau contient 1 jeton en unités, 12 en dixièmes et 3 en centièmes. Sofia dit : « C\'est 1,123. » A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'echange', message: 'Une colonne a plus de 9 jetons : que faut-il faire ?' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['12 dixièmes, c\'est 1 unité et 2 dixièmes : le nombre est 2,23.']
          },
          { type: 'jetons', colonnes: ['D', 'U', 'd', 'c'], cible: '20,07', consigne: ['Placez des jetons pour représenter 20,07.'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'tableau', colonnes: ['D', 'U', 'd', 'c'], chiffres: { D: 1, U: 4, d: 0, c: 6 }, consigne: ['Placez 14,06 dans le tableau de numération.'] },
          { type: 'glisse', chiffres: '27', depart: -1, but: 1, question: ['2,7 × 100 = '], consigne: ['Avec le glisse-nombre, calculez 2,7 × 100, puis écrivez le résultat.'] },
          { type: 'glisse', chiffres: '15', depart: 0, but: -2, question: ['15 : 100 = '], consigne: ['Avec le glisse-nombre, calculez 15 : 100, puis écrivez le résultat.'] },
          { type: 'jetons', colonnes: ['U', 'd', 'c'], depart: { U: 1, d: 9, c: 14 }, cible: '2,04', ecrire: true, consigne: ['Il y a 1 jeton en unités, 9 en dixièmes et 14 en centièmes. Faites les échanges, puis écrivez le nombre.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genPlacer(), genLire(), genAjouter(), genGlisse(), genGlisse(), genTableau(), genQuiARaison()])
      },
      {
        phase: 'defi', generer: () => [
          { type: 'jetons', colonnes: ['U', 'd', 'c'], depart: { U: 5, d: 0, c: 0 }, cible: '4,93', ecrire: true, consigne: ['Défi : le tableau représente 5. Enlevez 7 centièmes, puis écrivez le nombre obtenu.'] },
          { type: 'glisse', chiffres: '4', depart: 0, but: -3, question: ['4 : 1000 = '], consigne: ['Défi : calculez 4 : 1000 avec le glisse-nombre, puis écrivez le résultat.'] }
        ]
      }
    ]
  });
})(window.D6);
