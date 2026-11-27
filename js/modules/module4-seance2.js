// Module 4, séance 2 : poser une addition de nombres décimaux en alignant les virgules.
// Ce fichier est chargé après module4-operations.js : il remplace la séance annoncée m4s2.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const vt = (v, den) => D6.decimaux.valeurTexte(0, v, den);
  const PERSONNES = [{ nom: 'Emma', il: 'elle' }, { nom: 'Noah', il: 'il' }, { nom: 'Inès', il: 'elle' }, { nom: 'Yanis', il: 'il' }];

  // Un nombre avec exactement « dec » chiffres après la virgule (le dernier n'est pas 0)
  function nombre(dec, max) {
    const P = 10 ** dec;
    let v;
    do { v = hasard(dec ? 1 : 1, max * P); } while (dec && v % 10 === 0);
    return vt(v, P);
  }
  // Deux nombres qui n'ont pas le même nombre de chiffres après la virgule
  function paire() {
    const [da, db] = choisir([[1, 2], [2, 1], [0, 2], [2, 0], [1, 0], [0, 1], [1, 3], [3, 1]]);
    return [nombre(da, choisir([9, 30])), nombre(db, choisir([9, 20]))];
  }
  function genPoser(aligner) {
    const [a, b] = paire();
    return {
      type: 'poser', a, signe: '+', b, aligner,
      consigne: [aligner ? `Posez l'addition ${a} + ${b} : décalez ${b} pour aligner les virgules, puis calculez.` : `Posez et calculez ${a} + ${b}.`]
    };
  }
  function genCalcul() {
    const [a, b] = paire();
    return { type: 'calcul', a, signe: '+', b, consigne: [`Calculez ${a} + ${b}.`] };
  }
  function genPrix() {
    const p1 = hasard(105, 1999), p2 = hasard(5, 399);
    const e = v => D6.decimaux.decimal(v, 100);
    return {
      type: 'poser', a: e(p1), signe: '+', b: e(p2),
      consigne: [`Un livre coûte ${e(p1)} € et un stylo ${e(p2)} €. Posez l'addition pour trouver le prix total, en euros.`]
    };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const e1 = hasard(1, 9), d1 = hasard(1, 9), e2 = hasard(1, 5), d2 = hasard(1, 9), c2 = hasard(1, 9);
    const a = `${e1},${d1}`, b = `${e2},${d2}${c2}`;
    const faux = D6.calculs.analyse(a, '+', b).decale();
    const juste = D6.calculs.analyse(a, '+', b).attendu;
    return {
      type: 'choix',
      consigne: [`${p.nom} a posé ${a} + ${b} en écrivant les deux nombres calés à droite, et ${p.il} trouve ${faux}. A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: false, erreur: 'alignement', message: `Dans ${a}, le ${d1} est le chiffre des dixièmes. Sous quel chiffre de ${b} l'a-t-${p.il} mis ?` },
        { texte: `Non, ${p.il} a tort.`, juste: true }
      ],
      explication: [`Il faut aligner les virgules : ${a} = ${a}0. ${a}0 + ${b} = ${juste}. ${p.nom} a ajouté des dixièmes à des centièmes.`]
    };
  }
  function genQuelResultat() {
    const a = nombre(1, 9), b = nombre(2, 5);
    const c = D6.calculs.analyse(a, '+', b);
    const faux = [c.decale(), c.t(c.sansEchange())].filter(x => x && x !== c.attendu);
    const options = melanger([...new Set([c.attendu].concat(faux, [vt(c.R + 10, c.P)]))]
      .map(t => ({ texte: t, juste: t === c.attendu, erreur: t === c.decale() ? 'alignement' : 'retenue', message: t === c.decale() ? 'Les virgules étaient-elles alignées ?' : 'Une retenue a-t-elle été oubliée ?' })));
    return {
      type: 'choix',
      consigne: [`Défi : quel est le résultat de ${a} + ${b} ? Faites le calcul posé dans votre tête ou au brouillon.`],
      options,
      explication: [`En alignant les virgules : ${c.parts.map(p => `${p.e},${p.d.padEnd(c.nd, '0')}`).join(' + ')} = ${c.attendu}.`]
    };
  }

  D6.ajouterSeance('m4', {
    id: 'm4s2',
    titre: 'Poser une addition',
    resume: 'Aligner les virgules.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'poser', a: '3,4', signe: '+', b: '1,25', aligner: true,
            consigne: ['Posez 3,4 + 1,25. Le second nombre est mal placé : décalez-le pour que les virgules soient l\'une sous l\'autre, puis calculez.'],
            apres: ['Virgule sous virgule : les dixièmes sont sous les dixièmes. 3,4 + 1,25 = 4,65.']
          },
          {
            type: 'poser', a: '12,5', signe: '+', b: '3,75', aligner: true,
            consigne: ['Posez 12,5 + 3,75, puis calculez.'],
            apres: ['5 dixièmes + 7 dixièmes = 12 dixièmes : on écrit 2 et on retient 1 unité. 12,5 + 3,75 = 16,25.']
          },
          {
            type: 'poser', a: '5', signe: '+', b: '2,4', aligner: true,
            consigne: ['Posez 5 + 2,4. Où se cache la virgule de 5 ?'],
            apres: ['5 = 5,0 : la virgule est juste après le chiffre des unités. 5 + 2,4 = 7,4.']
          },
          {
            type: 'poser', a: '0,8', signe: '+', b: '0,35', aligner: true,
            consigne: ['Posez 0,8 + 0,35, puis calculez.'],
            apres: ['0,8 = 0,80 : 80 centièmes + 35 centièmes = 115 centièmes. 0,8 + 0,35 = 1,15.']
          },
          {
            type: 'poser', a: '46,8', signe: '+', b: '7,57',
            consigne: ['Calculez 46,8 + 7,57. Les nombres sont déjà bien placés. Écrivez les retenues dans les petites cases.'],
            apres: ['Deux retenues : 46,8 + 7,57 = 54,37.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Pour poser une addition, on écrit les nombres ', { g: 'virgule sous virgule' }, ' : les unités sous les unités, les dixièmes sous les dixièmes.'],
              ['On peut compléter avec des zéros : 3,4 + 1,25, c\'est 3,40 + 1,25.'],
              ['Un nombre entier a une virgule cachée après le chiffre des unités : 5 = 5,0.'],
              ['On calcule de droite à gauche, avec les retenues, et on place la virgule du résultat sous les autres.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Emma a posé 3,4 + 1,25 en écrivant les deux nombres calés à droite, et elle trouve 1,59. A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'alignement', message: '3,4 est plus grand que 3 : la somme peut-elle valoir 1,59 ?' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['Elle a mis le 4 des dixièmes sous le 5 des centièmes. Virgule sous virgule : 3,40 + 1,25 = 4,65.']
          },
          {
            type: 'poser', a: '7,05', signe: '+', b: '2,9', aligner: true,
            consigne: ['Posez 7,05 + 2,9, puis calculez.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'poser', a: '23,46', signe: '+', b: '8,7', consigne: ['Posez et calculez 23,46 + 8,7.'] },
          { type: 'calcul', a: '15', signe: '+', b: '4,38', consigne: ['Calculez 15 + 4,38.'] },
          { type: 'poser', a: '0,975', signe: '+', b: '0,06', aligner: true, consigne: ['Posez 0,975 + 0,06, puis calculez.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genPoser(true), genPoser(true), genPoser(false), genCalcul(), genPrix(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genQuelResultat(), genPoser(true)] }
    ]
  });
})(window.D6);
