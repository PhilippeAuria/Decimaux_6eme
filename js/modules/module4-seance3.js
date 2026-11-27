// Module 4, séance 3 : soustraire des nombres décimaux, en cassant une unité en 10 dixièmes quand il le faut.
// Ce fichier est chargé après module4-operations.js : il remplace la séance annoncée m4s3.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger, pluriel } = D6.outils;
  const vt = (v, den) => D6.decimaux.valeurTexte(0, v, den);
  const PERSONNES = [{ nom: 'Malik', il: 'il' }, { nom: 'Léa', il: 'elle' }, { nom: 'Tom', il: 'il' }, { nom: 'Inès', il: 'elle' }];
  const avecEchange = (a, b) => D6.calculs.analyse(a, '-', b).retenues.some(x => x);

  function genJetons() {
    const dec = choisir([1, 2]), P = 10 ** dec;
    for (;;) {
      const A = hasard(P + 1, 9 * P), B = hasard(1, A - 1);
      const a = vt(A, P), b = vt(B, P);
      if (!avecEchange(a, b)) continue;
      return {
        type: 'jetons', colonnes: dec === 1 ? ['U', 'd'] : ['U', 'd', 'c'], operation: { a, signe: '-', b },
        consigne: [`Calculez ${a} − ${b} avec les jetons. S'il n'y a pas assez de jetons dans une colonne, cassez-en un de la colonne de gauche.`]
      };
    }
  }
  function genCalcul(difficile) {
    for (;;) {
      const A = difficile ? choisir([1000, 2000, 1005, 1500, 2005]) + hasard(0, 4) * 100 : hasard(150, 1500);
      const B = hasard(11, A - 1);
      const a = vt(A, 100), b = vt(B, 100);
      if (!avecEchange(a, b)) continue;
      return { type: 'calcul', a, signe: '-', b, consigne: [difficile ? `Défi : calculez ${a} − ${b}.` : `Calculez ${a} − ${b}.`] };
    }
  }
  function genEchanges() {
    const monnaie = Math.random() < 0.5;
    const u = hasard(1, 4), d = hasard(0, 4), k = hasard(d + 1, 9);
    const reste = vt(u * 10 + d - k, 10);
    return monnaie
      ? {
        type: 'echanges', theme: 'monnaie', depart: [u, d, 0], niveaux: [0, 1], but: { retirer: 1, nombre: k }, ecrire: 'decimal',
        consigne: [`Vous avez ${u} ${pluriel(u, 'pièce')} de 1 € et ${d} ${pluriel(d, 'pièce')} de 10 centimes. Vous payez ${k} ${pluriel(k, 'pièce')} de 10 centimes. Faites les échanges nécessaires, payez, puis écrivez ce qui reste.`]
      }
      : {
        type: 'echanges', theme: 'carre', depart: [u, d, 0], niveaux: [0, 1], but: { retirer: 1, nombre: k }, ecrire: 'decimal',
        consigne: [`Sur le plateau : ${u} ${pluriel(u, 'plaque')} et ${d} ${pluriel(d, 'barre')}. Enlevez ${k} ${pluriel(k, 'barre')}, puis écrivez ce qui reste.`],
        apres: [`${vt(u * 10 + d, 10)} − ${vt(k, 10)} = ${reste}.`]
      };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const e1 = hasard(3, 9), e2 = hasard(1, e1 - 1), d1 = hasard(0, 7), d2 = hasard(d1 + 1, 9);
    const a = `${e1},${d1}`, b = `${e2},${d2}`;
    const faux = `${e1 - e2},${d2 - d1}`;
    const juste = D6.calculs.analyse(a, '-', b).attendu;
    return {
      type: 'choix',
      consigne: [`${p.nom} a calculé : ${a} − ${b} = ${faux}. A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: false, erreur: 'retenue', message: `Dans les dixièmes, peut-on enlever ${d2} de ${d1} ?` },
        { texte: `Non, ${p.il} a tort.`, juste: true }
      ],
      explication: [`On ne peut pas enlever ${d2} dixièmes de ${d1} dixièmes : on casse 1 unité en 10 dixièmes, ce qui donne ${d1 + 10} dixièmes. ${d1 + 10} − ${d2} = ${d1 + 10 - d2}. Donc ${a} − ${b} = ${juste}. ${p.nom} a enlevé ${d1} de ${d2}, à l'envers.`]
    };
  }
  // Vérifier une soustraction par une addition
  function genVerifier() {
    const A = hasard(21, 99), B = hasard(11, A - 1);
    if (2 * B === A) return genVerifier();   // sinon deux réponses identiques
    const a = vt(A, 10), b = vt(B, 10), r = vt(A - B, 10);
    return {
      type: 'choix',
      consigne: [`${a} − ${b} = ${r}. Quelle addition permet de le vérifier ?`],
      options: melanger([
        { texte: `${r} + ${b} = ${a}`, juste: true },
        { texte: `${a} + ${b} = ${r}`, juste: false, erreur: 'choix-faux', message: `${a} + ${b} est plus grand que ${a} : ce ne peut pas être ${r}.` },
        { texte: `${a} + ${r} = ${b}`, juste: false, erreur: 'choix-faux', message: `Ce qui reste, plus ce qu'on a enlevé, redonne le nombre de départ.` }
      ]),
      explication: [`Ce qui reste (${r}), plus ce qu'on a enlevé (${b}), redonne le nombre de départ : ${r} + ${b} = ${a}.`]
    };
  }

  D6.ajouterSeance('m4', {
    id: 'm4s3',
    titre: 'Soustraire avec des échanges',
    resume: 'Casser une unité en 10 dixièmes.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'jetons', colonnes: ['U', 'd'], operation: { a: '3,2', signe: '-', b: '1,5' },
            consigne: ['Les jetons de 3,2 sont posés. Enlevez les jetons de 1,5. Il n\'y a que 2 dixièmes : cassez d\'abord une unité en 10 dixièmes.'],
            apres: ['On casse 1 unité en 10 dixièmes : 3,2 = 2 unités et 12 dixièmes. On enlève 1 unité et 5 dixièmes : il reste 1 unité et 7 dixièmes. 3,2 − 1,5 = 1,7.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], operation: { a: '4,35', signe: '-', b: '1,8' },
            consigne: ['Calculez 4,35 − 1,8 avec les jetons.'],
            apres: ['3 dixièmes, ce n\'est pas assez pour en enlever 8 : on casse une unité. 4,35 − 1,8 = 2,55.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], operation: { a: '5', signe: '-', b: '2,46' },
            consigne: ['Calculez 5 − 2,46 avec les jetons. Il n\'y a ni dixièmes ni centièmes : il faudra casser deux fois.'],
            apres: ['On casse 1 unité en 10 dixièmes, puis 1 dixième en 10 centièmes. 5 − 2,46 = 2,54.']
          },
          {
            type: 'echanges', theme: 'carre', depart: [2, 1, 0], niveaux: [0, 1], but: { retirer: 1, nombre: 4 }, ecrire: 'decimal',
            consigne: ['Sur le plateau : 2 plaques et 1 barre, c\'est 2,1. Enlevez 4 barres, puis écrivez ce qui reste.'],
            apres: ['Il a fallu casser une plaque en 10 barres. 2,1 − 0,4 = 1,7.']
          },
          {
            type: 'echanges', theme: 'monnaie', depart: [3, 0, 0], niveaux: [0, 1], but: { retirer: 1, nombre: 5 }, ecrire: 'decimal',
            consigne: ['Vous avez 3 pièces de 1 €. Vous devez payer 5 pièces de 10 centimes. Échangez, payez, puis écrivez ce qui reste.'],
            apres: ['1 € = 10 pièces de 10 centimes. 3 € − 0,50 € = 2,50 €.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Pour soustraire, on enlève les unités aux unités, les dixièmes aux dixièmes, les centièmes aux centièmes.'],
              ['Quand il n\'y a pas assez dans une colonne, on ', { g: 'casse' }, ' 1 du rang à gauche en 10 : 1 unité = 10 dixièmes.'],
              ['3,2 − 1,5 : 2 dixièmes, ce n\'est pas assez. 3,2 = 2 unités et 12 dixièmes. 12 − 5 = 7 dixièmes, 2 − 1 = 1 unité : 3,2 − 1,5 = 1,7.'],
              ['Pour vérifier : 1,7 + 1,5 = 3,2.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Malik a calculé : 4,3 − 1,8 = 3,5. A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'retenue', message: 'Dans les dixièmes, peut-on enlever 8 de 3 ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['Malik a fait 8 − 3 au lieu de 3 − 8. On casse 1 unité : 4,3 = 3 unités et 13 dixièmes. 13 − 8 = 5 et 3 − 1 = 2 : 4,3 − 1,8 = 2,5. Vérification : 2,5 + 1,8 = 4,3.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], operation: { a: '6,04', signe: '-', b: '2,7' },
            consigne: ['Calculez 6,04 − 2,7 avec les jetons.']
          },
          genVerifier()
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'calcul', a: '5,2', signe: '-', b: '2,7', consigne: ['Calculez. Pensez aux jetons.'] },
          { type: 'calcul', a: '8,35', signe: '-', b: '3,6', consigne: ['Calculez.'] },
          { type: 'calcul', a: '7', signe: '-', b: '2,45', consigne: ['Calculez. 7 = 7,00.'] },
          { type: 'calcul', a: '10,5', signe: '-', b: '0,8', consigne: ['Calculez.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genJetons(), genCalcul(), genCalcul(), genEchanges(), genQuiARaison(), genVerifier()])
      },
      { phase: 'defi', generer: () => [genCalcul(true), genJetons()] }
    ]
  });
})(window.D6);
