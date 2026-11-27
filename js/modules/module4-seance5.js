// Module 4, séance 5 : multiplier un nombre décimal par 10, 100 et 1 000. Chaque jeton devient 10 jetons,
// puis les échanges le font passer dans la colonne de gauche : les chiffres changent de rang.
// Ce fichier est chargé après module4-operations.js : il remplace la séance annoncée m4s5.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const vt = (v, den) => D6.decimaux.valeurTexte(0, v, den);
  const ECRIT = { 10: '10', 100: '100', 1000: '1 000' };
  const PERSONNES = [{ nom: 'Léo', il: 'il' }, { nom: 'Jade', il: 'elle' }, { nom: 'Yanis', il: 'il' }, { nom: 'Chloé', il: 'elle' }];

  // Un nombre décimal avec dec chiffres après la virgule (le dernier n'est pas un zéro), plus petit que max
  function decimal(dec, max) {
    const P = 10 ** dec;
    let v;
    do { v = hasard(1, max * P - 1); } while (v % 10 === 0);
    return vt(v, P);
  }

  function genJetons() {
    const a = decimal(choisir([1, 2]), 10);
    const dec = a.split(',')[1].length;
    return {
      type: 'jetons', colonnes: dec === 1 ? ['D', 'U', 'd'] : ['D', 'U', 'd', 'c'], operation: { a, signe: '×', b: '10' },
      consigne: [`Calculez ${a} × 10 avec les jetons, puis écrivez le résultat.`]
    };
  }
  function genResultat() {
    const f = choisir([10, 100, 1000]);
    const a = decimal(f === 1000 ? choisir([1, 2, 3]) : choisir([1, 2]), choisir([10, 100]));
    return { type: 'facteur', a, facteur: f, trou: 'resultat', consigne: [`Calculez ${a} × ${ECRIT[f]}.`] };
  }
  function genFacteur() {
    const f = choisir([10, 100, 1000]);
    const a = decimal(choisir([2, 3]), 10);
    return { type: 'facteur', a, facteur: f, trou: 'facteur', consigne: ['Complétez l\'égalité.'] };
  }
  function genNombre(f) {
    const a = decimal(choisir([1, 2, 3]), 10);
    const r = vt(D6.decimaux.fraction(a)[0] * f * 1000 / D6.decimaux.fraction(a)[1], 1000);
    return { type: 'facteur', a, facteur: f, trou: 'nombre', consigne: [`Quel nombre faut-il multiplier par ${ECRIT[f]} pour obtenir ${r} ?`] };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const a = decimal(choisir([1, 2]), 10);
    const juste = vt(D6.decimaux.fraction(a)[0] * 10 * 100 / D6.decimaux.fraction(a)[1], 100);
    return {
      type: 'choix',
      consigne: [`${p.nom} dit : « ${a} × 10 = ${a}0. » A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: false, erreur: 'multiplier-zero', message: `${a}0 et ${a}, est-ce le même nombre ?` },
        { texte: `Non, ${p.il} a tort.`, juste: true }
      ],
      explication: [`${a}0 = ${a} : un zéro écrit à la fin de la partie décimale ne change pas le nombre. En multipliant par 10, chaque chiffre avance d'un rang vers la gauche : ${a} × 10 = ${juste}.`]
    };
  }
  function genProbleme(f) {
    const cas = choisir([
      f === 10 ? null : { objet: 'stylo', les: 'stylos', unite: '€', verbe: 'coûte', verbes: 'coûtent', dec: 2, max: 3 },
      { objet: 'feuille', les: 'feuilles', unite: 'g', verbe: 'pèse', verbes: 'pèsent', dec: 1, max: 6 },
      { objet: 'bille', les: 'billes', unite: 'g', verbe: 'pèse', verbes: 'pèsent', dec: 2, max: 5 }
    ].filter(Boolean));
    const a = decimal(cas.dec, cas.max);
    const une = cas.objet === 'stylo' ? 'Un' : 'Une';
    return {
      type: 'facteur', a, facteur: f, trou: 'resultat', unite: cas.unite,
      consigne: [`${une} ${cas.objet} ${cas.verbe} ${a} ${cas.unite}. Combien ${cas.verbes} ${ECRIT[f]} ${cas.les} ?`]
    };
  }

  D6.ajouterSeance('m4', {
    id: 'm4s5',
    titre: 'Multiplier par 10, 100 et 1 000',
    resume: 'Les jetons changent de colonne.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'jetons', colonnes: ['U', 'd'], operation: { a: '0,3', signe: '×', b: '10' },
            consigne: ['Le tableau représente 0,3. Multipliez par 10, faites les échanges, puis écrivez le résultat.'],
            apres: ['3 dixièmes × 10 = 30 dixièmes, c\'est 3 unités. 0,3 × 10 = 3 : les jetons sont passés dans la colonne de gauche.']
          },
          {
            type: 'jetons', colonnes: ['D', 'U', 'd', 'c'], operation: { a: '2,45', signe: '×', b: '10' },
            consigne: ['Calculez 2,45 × 10 avec les jetons.'],
            apres: ['Les 2 unités sont devenues 2 dizaines, les 4 dixièmes 4 unités, les 5 centièmes 5 dixièmes. 2,45 × 10 = 24,5.']
          },
          {
            type: 'jetons', colonnes: ['C', 'D', 'U', 'd'], operation: { a: '24,5', signe: '×', b: '10' },
            consigne: ['Vous avez trouvé 2,45 × 10 = 24,5. Multipliez encore par 10 : vous obtiendrez 2,45 × 100.'],
            apres: ['2,45 × 100 = 245. Multiplier par 100, c\'est multiplier deux fois par 10 : chaque chiffre a avancé de 2 rangs.']
          },
          {
            type: 'glisse', chiffres: '4', depart: -1, but: 2, question: ['0,4 × 1 000 = '],
            consigne: ['Avec le glisse-nombre, calculez 0,4 × 1 000. De combien de rangs faut-il glisser ?'],
            apres: ['1 000 = 10 × 10 × 10 : on glisse de 3 rangs. Le 4 des dixièmes devient 4 centaines, et on écrit des zéros dans les rangs vides : 0,4 × 1 000 = 400.']
          },
          {
            type: 'facteur', a: '1,25', facteur: 100, trou: 'resultat',
            consigne: ['Sans jetons cette fois : calculez 1,25 × 100.'],
            apres: ['Le 1 des unités devient 1 centaine, le 2 des dixièmes 2 dizaines, le 5 des centièmes 5 unités.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Multiplier par 10, c\'est ', { g: 'décaler chaque chiffre d\'un rang vers la gauche' }, ' : 10 dixièmes font 1 unité, 10 unités font 1 dizaine.'],
              ['Multiplier par 100, c\'est décaler de 2 rangs ; par 1 000, de 3 rangs. On écrit des zéros dans les rangs vides : 0,4 × 1 000 = 400.'],
              ['Attention : 3,4 × 10 n\'est pas 3,40, car 3,40 = 3,4. On trouve 3,4 × 10 = 34.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Léo dit : « Pour multiplier par 10, on écrit un 0 à la fin. Donc 3,4 × 10 = 3,40. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'multiplier-zero', message: '3,40 et 3,4, est-ce le même nombre ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['3,40 = 3,4 : écrire un zéro à la fin de la partie décimale ne change pas le nombre. Ce sont les chiffres qui changent de rang : 3 unités deviennent 3 dizaines, 4 dixièmes deviennent 4 unités. 3,4 × 10 = 34. Écrire un 0 à la fin ne marche que pour un nombre entier : 34 × 10 = 340.']
          },
          {
            type: 'jetons', colonnes: ['D', 'U', 'd', 'c'], operation: { a: '0,57', signe: '×', b: '10' },
            consigne: ['Calculez 0,57 × 10 avec les jetons.']
          },
          { type: 'facteur', a: '0,36', facteur: 100, trou: 'facteur', consigne: ['Par combien a-t-on multiplié 0,36 ? Regardez où est passé le chiffre 3.'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'facteur', a: '4,7', facteur: 100, trou: 'resultat', consigne: ['Calculez.'] },
          { type: 'facteur', a: '0,035', facteur: 1000, trou: 'resultat', consigne: ['Calculez.'] },
          { type: 'facteur', a: '0,68', facteur: 10, trou: 'nombre', consigne: ['Quel nombre faut-il multiplier par 10 pour obtenir 6,8 ?'] },
          { type: 'facteur', a: '2,08', facteur: 100, trou: 'facteur', consigne: ['Complétez l\'égalité.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genJetons(), genResultat(), genResultat(), genFacteur(), genNombre(choisir([10, 100])), genQuiARaison(), genProbleme(choisir([10, 100]))])
      },
      { phase: 'defi', generer: () => [genProbleme(1000), genNombre(1000)] }
    ]
  });
})(window.D6);
