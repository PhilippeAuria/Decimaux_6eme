// Module 3, séance 3 : le rôle de chaque chiffre (chiffre des dixièmes et nombre de dixièmes).
// Ce fichier est chargé après module3-nombres-decimaux.js : il remplace la séance annoncée m3s3.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const dec = (k, d) => D6.decimaux.decimal(k, d);
  const NOMS = { D: 'dizaines', U: 'unités', d: 'dixièmes', c: 'centièmes', m: 'millièmes' };

  // Un nombre à virgule sans chiffre répété au même rang qu'un autre, pour que le clic soit sans ambiguïté
  function nombreAuHasard(decimales) {
    for (;;) {
      const k = hasard(10 ** (decimales + 1), 10 ** (decimales + 2) - 1);
      const s = dec(k, 10 ** decimales);
      const chiffres = s.replace(',', '');
      if (new Set(chiffres).size === chiffres.length) return s;
    }
  }

  // Générateurs pour l'entraînement et le défi
  function genCliquer() {
    const nombre = nombreAuHasard(choisir([2, 3]));
    const rangs = ['D', 'U', 'd', 'c'].concat(nombre.split(',')[1].length === 3 ? ['m'] : []);
    const rang = choisir(rangs);
    return { type: 'chiffre', mode: 'cliquer', nombre, rang, consigne: [`Dans ${nombre}, cliquez sur le chiffre des ${NOMS[rang]}.`] };
  }
  function genNombreDe() {
    const nombre = nombreAuHasard(2);
    const rang = choisir(['d', 'c']);
    return { type: 'chiffre', mode: 'nombreDe', nombre, rang, consigne: [`Combien y a-t-il de ${NOMS[rang]} en tout dans ${nombre} ?`] };
  }
  function genGlisse() {
    const k = hasard(11, 99);
    const nombre = dec(k, 10);
    return {
      type: 'glisse', chiffres: String(k), depart: -1, but: 1, question: [`${nombre} = `], questionFin: ' centièmes',
      consigne: [`Combien de centièmes dans ${nombre} ? Multipliez ${nombre} par 100 avec le glisse-nombre, puis écrivez le résultat.`],
      apres: [`${nombre} = ${k * 10} centièmes.`]
    };
  }
  function genQuiARaison() {
    const nombre = nombreAuHasard(2);
    const [e, d] = nombre.split(',');
    return {
      type: 'choix',
      consigne: [`Tom dit : « Dans ${nombre}, il y a ${d[0]} dixièmes en tout. » A-t-il raison ?`],
      options: [
        { texte: 'Oui, il a raison.', juste: false, erreur: 'chiffre-nombre', message: `Les ${e} unités contiennent aussi des dixièmes.` },
        { texte: 'Non, il a tort.', juste: true }
      ],
      explication: [`${d[0]} est le chiffre des dixièmes. Mais il y a ${e}${d[0]} dixièmes en tout, car chaque unité vaut 10 dixièmes.`]
    };
  }

  function genDevinette() {
    const D = hasard(1, 4), d = hasard(1, 9), c = hasard(11, 19);
    const juste = dec(D * 1000 + d * 10 + c, 100);
    const options = melanger([...new Set([juste, `${D}0,${d}${c}`, `${D},${d}${c}`, dec(D * 1000 + d * 10 + (c % 10), 100)])]).map(t => (t === juste
      ? { texte: t, juste: true }
      : { texte: t, juste: false, erreur: 'chiffre-rang', message: `${c} centièmes, c'est 1 dixième et ${c - 10} centièmes : il faut faire l'échange.` }));
    return {
      type: 'choix',
      consigne: [`Défi : quel nombre a ${D} dizaines, 0 unité, ${d} dixièmes et ${c} centièmes ?`],
      options,
      aide: [`${c} centièmes, c'est plus de 9 centièmes : échangez 10 centièmes contre 1 dixième.`],
      explication: [`${c} centièmes = 1 dixième et ${c - 10} centièmes. Donc ${D} dizaines, 0 unité, ${d + 1} dixièmes et ${c - 10} centièmes : ${juste}.`]
    };
  }

  D6.ajouterSeance('m3', {
    id: 'm3s3',
    titre: 'Le rôle de chaque chiffre',
    resume: 'Chiffre des dixièmes et nombre de dixièmes.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'chiffre', mode: 'cliquer', nombre: '23,47', rang: 'd',
            consigne: ['Dans 23,47, cliquez sur le chiffre des dixièmes.'],
            apres: ['Le chiffre des dixièmes est le premier après la virgule : 4.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], depart: { U: 2, d: 3, c: 4 }, cible: '2,34', etat: { U: 0, d: 23, c: 4 },
            question: { avant: 'Dans 2,34, il y a en tout ', apres: ' dixièmes.', reponse: 23 },
            consigne: ['Le tableau représente 2,34. Cassez les unités en dixièmes jusqu\'à ce qu\'il ne reste plus aucun jeton en unités. Puis complétez.'],
            apres: ['Le chiffre des dixièmes est 3, mais le nombre de dixièmes est 23 : les 2 unités valent 20 dixièmes.']
          },
          {
            type: 'glisse', chiffres: '34', depart: -1, but: 1, question: ['3,4 = '], questionFin: ' centièmes',
            consigne: ['Combien de centièmes dans 3,4 ? Pour compter en centièmes, on multiplie par 100 : faites-le avec le glisse-nombre, puis écrivez le résultat.'],
            apres: ['3,4 = 340 centièmes. Le chiffre des centièmes de 3,4 est 0, mais il y a 340 centièmes en tout.']
          },
          {
            type: 'chiffre', mode: 'nombreDe', nombre: '23,47', rang: 'd',
            consigne: ['Combien y a-t-il de dixièmes en tout dans 23,47 ?'],
            apres: ['Le chiffre des dixièmes est 4, mais il y a 234 dixièmes en tout : 23 unités font 230 dixièmes, plus 4.']
          },
          {
            type: 'chiffre', mode: 'nombreDe', nombre: '4,35', rang: 'd',
            contexte: 'Avec 4,35 €, on peut avoir au plus ', unite: 'pièces de 10 centimes',
            consigne: ['Combien de pièces de 10 centimes peut-on avoir, au plus, avec 4,35 € ?'],
            apres: ['Une pièce de 10 centimes est un dixième d\'euro : 4,35 € contient 43 dixièmes d\'euro, et il reste 5 centimes.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Dans 23,47 : le ', { g: 'chiffre des dixièmes' }, ' est 4 (le premier après la virgule).'],
              ['Le ', { g: 'nombre de dixièmes' }, ' est 234 : on lit tous les chiffres jusqu\'à celui des dixièmes, car chaque unité vaut 10 dixièmes.'],
              ['De même, le chiffre des centièmes est 7, et le nombre de centièmes est 2347.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Tom dit : « Dans 5,68, il y a 6 dixièmes en tout. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'chiffre-nombre', message: 'Les 5 unités contiennent aussi des dixièmes.' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['6 est le chiffre des dixièmes. Mais il y a 56 dixièmes en tout, car 5 unités font 50 dixièmes.']
          },
          { type: 'chiffre', mode: 'cliquer', nombre: '12,05', rang: 'c', consigne: ['Dans 12,05, cliquez sur le chiffre des centièmes.'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'chiffre', mode: 'cliquer', nombre: '305,62', rang: 'D', consigne: ['Dans 305,62, cliquez sur le chiffre des dizaines.'] },
          { type: 'chiffre', mode: 'cliquer', nombre: '8,149', rang: 'm', consigne: ['Dans 8,149, cliquez sur le chiffre des millièmes.'] },
          { type: 'chiffre', mode: 'nombreDe', nombre: '7,82', rang: 'c', consigne: ['Combien y a-t-il de centièmes en tout dans 7,82 ?'] },
          { type: 'chiffre', mode: 'nombreDe', nombre: '15,6', rang: 'd', consigne: ['Combien y a-t-il de dixièmes en tout dans 15,6 ?'] },
          { type: 'chiffre', mode: 'nombreDe', nombre: '0,93', rang: 'c', consigne: ['Combien y a-t-il de centièmes en tout dans 0,93 ?'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genCliquer(), genCliquer(), genNombreDe(), genNombreDe(), genGlisse(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genDevinette(), genNombreDe()] }
    ]
  });
})(window.D6);
