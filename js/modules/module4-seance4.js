// Module 4, séance 4 : poser une soustraction de nombres décimaux en alignant les virgules.
// Ce fichier est chargé après module4-operations.js : il remplace la séance annoncée m4s4.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const vt = (v, den) => D6.decimaux.valeurTexte(0, v, den);
  const euros = v => D6.decimaux.decimal(v, 100);
  const PERSONNES = [{ nom: 'Sofia', il: 'elle' }, { nom: 'Noah', il: 'il' }, { nom: 'Emma', il: 'elle' }, { nom: 'Malik', il: 'il' }];
  const analyse = (a, b) => D6.calculs.analyse(a, '-', b);

  function nombre(dec, max) {
    const P = 10 ** dec;
    let v;
    do { v = hasard(1, max * P); } while (dec && v % 10 === 0);
    return vt(v, P);
  }
  // a > b, pas le même nombre de chiffres après la virgule, au moins un échange
  function paire() {
    for (;;) {
      const [da, db] = choisir([[1, 2], [0, 1], [0, 2], [1, 0], [2, 1], [1, 3]]);
      const a = nombre(da, choisir([9, 30])), b = nombre(db, 9);
      const c = analyse(a, b);
      if (c.R > 0 && c.retenues.some(x => x)) return [a, b];
    }
  }
  function genPoser(aligner) {
    const [a, b] = paire();
    return {
      type: 'poser', a, signe: '-', b, aligner,
      consigne: [aligner ? `Posez la soustraction ${a} − ${b} : décalez ${b} pour aligner les virgules, puis calculez.` : `Posez et calculez ${a} − ${b}.`]
    };
  }
  function genCalcul() {
    const [a, b] = paire();
    return { type: 'calcul', a, signe: '-', b, consigne: [`Calculez ${a} − ${b}.`] };
  }
  function genMonnaie() {
    const billet = choisir([5, 10, 20]), prix = hasard(105, billet * 100 - 5);
    if (prix % 10 === 0) return genMonnaie();
    return {
      type: 'poser', a: String(billet), signe: '-', b: euros(prix), aligner: true,
      consigne: [`Un livre coûte ${euros(prix)} €. Vous payez avec un billet de ${billet} €. Posez la soustraction pour trouver la monnaie rendue, en euros.`]
    };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    for (;;) {
      const [a, b] = paire();
      const c = analyse(a, b);
      const faux = c.t(c.sansEchange());
      if (faux === c.attendu) continue;
      return {
        type: 'choix',
        consigne: [`${p.nom} a posé ${a} − ${b} et ${p.il} trouve ${faux}. A-t-${p.il} raison ?`],
        options: [
          { texte: `Oui, ${p.il} a raison.`, juste: false, erreur: 'retenue', message: `Vérifiez avec une addition : ${faux} + ${b}, cela fait-il ${a} ?` },
          { texte: `Non, ${p.il} a tort.`, juste: true }
        ],
        explication: [`${p.nom} a enlevé le petit chiffre du grand dans une colonne, au lieu de casser 1 du rang à gauche. ${a} − ${b} = ${c.attendu}. Vérification : ${c.attendu} + ${b} = ${a}.`]
      };
    }
  }
  function genQuelResultat() {
    const [a, b] = paire();
    const c = analyse(a, b);
    const textes = [...new Set([c.attendu, c.t(c.sansEchange()), c.decale(), c.t(c.R + 10)].filter(Boolean))];
    return {
      type: 'choix',
      consigne: [`Défi : quel est le résultat de ${a} − ${b} ? Faites le calcul posé au brouillon.`],
      options: melanger(textes.map(t => ({ texte: t, juste: t === c.attendu, erreur: t === c.decale() ? 'alignement' : 'retenue', message: 'Vérifiez avec une addition : le résultat plus le nombre enlevé doit redonner le premier nombre.' }))),
      explication: [`En alignant les virgules : ${c.parts.map(p => `${p.e},${p.d.padEnd(c.nd, '0')}`).join(' − ')} = ${c.attendu}. Vérification : ${c.attendu} + ${b} = ${a}.`]
    };
  }

  D6.ajouterSeance('m4', {
    id: 'm4s4',
    titre: 'Poser une soustraction',
    resume: 'Aligner les virgules.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'poser', a: '5,7', signe: '-', b: '2,35', aligner: true,
            consigne: ['Posez 5,7 − 2,35 : décalez le second nombre pour aligner les virgules, puis calculez.'],
            apres: ['5,7 = 5,70. On ne peut pas enlever 5 centièmes de 0 : on casse 1 dixième en 10 centièmes. 5,7 − 2,35 = 3,35.']
          },
          {
            type: 'poser', a: '8', signe: '-', b: '3,6', aligner: true,
            consigne: ['Posez 8 − 3,6. Où se cache la virgule de 8 ?'],
            apres: ['8 = 8,0 : on casse 1 unité en 10 dixièmes. 8 − 3,6 = 4,4.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], operation: { a: '5,2', signe: '-', b: '1,75' },
            consigne: ['Faites d\'abord 5,2 − 1,75 avec les jetons : combien de fois faut-il casser ?'],
            apres: ['On casse 1 unité en 10 dixièmes, puis 1 dixième en 10 centièmes. 5,2 − 1,75 = 3,45. C\'est ce qu\'on écrit dans la soustraction posée.']
          },
          {
            type: 'poser', a: '5,2', signe: '-', b: '1,75', aligner: true,
            consigne: ['Posez maintenant 5,2 − 1,75, comme avec les jetons.']
          },
          {
            type: 'poser', a: '12,4', signe: '-', b: '5,86',
            consigne: ['Calculez 12,4 − 5,86. Les nombres sont déjà bien placés.'],
            apres: ['12,4 = 12,40. On casse trois fois. 12,4 − 5,86 = 6,54. Vérification : 6,54 + 5,86 = 12,4.']
          },
          {
            type: 'poser', a: '5', signe: '-', b: '2,35', aligner: true,
            consigne: ['Tom paie un livre à 2,35 € avec un billet de 5 €. Posez la soustraction pour trouver la monnaie qu\'on lui rend.'],
            apres: ['5 = 5,00 : on lui rend 5 − 2,35 = 2,65 €.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Pour poser une soustraction, on écrit le plus grand nombre en haut, ', { g: 'virgule sous virgule' }, '.'],
              ['On complète le nombre du haut avec des zéros : 5,7 − 2,35, c\'est 5,70 − 2,35.'],
              ['On calcule de droite à gauche. Quand le chiffre du haut est trop petit, on ', { g: 'casse' }, ' 1 du rang à gauche en 10.'],
              ['On vérifie avec une addition : 3,35 + 2,35 = 5,7.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Sofia a posé 6,4 − 2,15 et elle trouve 4,35. A-t-elle raison ?'],
            options: [
              { texte: 'Oui, elle a raison.', juste: false, erreur: 'retenue', message: 'Vérifiez avec une addition : 4,35 + 2,15, cela fait-il 6,4 ?' },
              { texte: 'Non, elle a tort.', juste: true }
            ],
            explication: ['6,4 = 6,40. Dans les centièmes, on ne peut pas enlever 5 de 0 : on casse 1 dixième, 10 − 5 = 5, puis 3 − 1 = 2 dixièmes. 6,4 − 2,15 = 4,25. Vérification : 4,25 + 2,15 = 6,4.']
          },
          {
            type: 'poser', a: '9,1', signe: '-', b: '4,56', aligner: true,
            consigne: ['Posez 9,1 − 4,56, puis calculez.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'poser', a: '23,5', signe: '-', b: '8,74', consigne: ['Posez et calculez 23,5 − 8,74.'] },
          { type: 'calcul', a: '10', signe: '-', b: '6,3', consigne: ['Calculez 10 − 6,3.'] },
          { type: 'poser', a: '7,08', signe: '-', b: '2,9', aligner: true, consigne: ['Posez 7,08 − 2,9, puis calculez.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genPoser(true), genPoser(true), genPoser(false), genCalcul(), genMonnaie(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genQuelResultat(), { type: 'poser', a: '20', signe: '-', b: vt(hasard(501, 1999), 100), aligner: true, consigne: ['Défi : posez cette soustraction et calculez.'] }] }
    ]
  });
})(window.D6);
