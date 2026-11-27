// Module 5, séance 4 : problèmes à deux étapes. On trouve d'abord une information cachée (le prix de plusieurs objets,
// la somme d'un enfant), puis on répond à la question.
// Ce fichier est chargé après module5-modeles.js : il remplace la séance annoncée m5s4.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const { ecrire, resteApres, achatsMixtes, ensemble, sansCalcul, PRENOMS, il, Il, sansDix } = D6.modelesBarres;
  const FIN = ' Complétez le schéma, puis calculez en deux étapes.';
  const OBJETS = [['cahiers', 'Un cahier', 'les cahiers'], ['stylos', 'Un stylo', 'les stylos'], ['croissants', 'Un croissant', 'les croissants'], ['tickets de bus', 'Un ticket de bus', 'les tickets'], ['gommes', 'Une gomme', 'les gommes']];
  const e = k => ecrire(k, 100, true);

  function genReste(difficile) {
    const p = choisir(PRENOMS), o = choisir(OBJETS), n = hasard(2, difficile ? 5 : 4), prix = sansDix(105, 395);
    const T = choisir(difficile ? [2000, 5000] : [1000, 2000].filter(t => t > prix * n + 100));
    if (!T || T <= prix * n + 100) return genReste(difficile);
    return resteApres({ p: prix, n, T, nom: 'argent',
      etape1: `combien coûtent les ${n} ${o[0]} ?`, etape2: 'combien d\'argent reste-t-il ?',
      consigne: [`${p} a ${T / 100} €. ${Il(p)} achète ${n} ${o[0]} à ${e(prix)} € l'un. Combien d'argent lui reste-t-il ?${FIN}`] });
  }
  function genMixte() {
    const n = hasard(2, 5), p = sansDix(85, 165), q = sansDix(105, 295), nom = choisir(PRENOMS);
    const [objet, autre] = choisir([['croissants', 'une baguette'], ['pains au chocolat', 'une bouteille de lait'], ['yaourts', 'un paquet de riz']]);
    return achatsMixtes({ p, n, q, nom: 'courses', etape1: `combien coûtent les ${n} ${objet} ?`,
      consigne: [`${nom} achète ${n} ${objet} à ${e(p)} € pièce et ${autre} à ${e(q)} €. Combien paie-t-${il(nom)} en tout ?${FIN}`] });
  }
  function genEnsemble() {
    const [petit, grand] = melanger(PRENOMS).slice(0, 2);
    if (Math.random() < 0.5) {
      const x = sansDix(205, 795), d = sansDix(105, 395);
      return ensemble({ x, d, euros: true, unite: '€', petit, grand, etape1: `combien a ${grand} ?`,
        consigne: [`${petit} a ${e(x)} €. ${grand} a ${e(d)} € de plus. Combien d'argent ont-ils ensemble ?${FIN}`] });
    }
    const x = sansDix(11, 39), d = sansDix(3, 19);
    return ensemble({ x, d, den: 10, unite: 'km', petit, grand, etape1: `quelle distance ${grand} a-t-${il(grand)} parcourue ?`,
      consigne: [`${petit} a couru ${ecrire(x, 10)} km. ${grand} a couru ${ecrire(d, 10)} km de plus. Quelle distance ont-ils parcourue à eux deux ?${FIN}`] });
  }
  // Quelle information cachée faut-il trouver d'abord ?
  function genDabord() {
    const p = choisir(PRENOMS), o = choisir(OBJETS), n = hasard(3, 5), prix = sansDix(105, 295);
    return {
      type: 'choix',
      consigne: [`${p} a 20 €. ${Il(p)} achète ${n} ${o[0]} à ${e(prix)} € l'un. Combien d'argent lui reste-t-il ? Que faut-il calculer d'abord ?`],
      options: melanger([
        { texte: `Le prix des ${n} ${o[0]}`, juste: true },
        { texte: `Le prix d'${o[1].toLowerCase()}`, juste: false, erreur: 'etape-oubliee', message: `Le prix d'un seul objet est dans l'énoncé : ${e(prix)} €. Il n'y a rien à calculer.` },
        { texte: 'L\'argent qui reste', juste: false, erreur: 'etape-oubliee', message: 'C\'est la question finale. Pour y répondre, il manque une information : laquelle ?' }
      ]),
      explication: [`On ne peut pas enlever directement : il faut d'abord le prix des ${n} ${o[0]}, ${e(prix)} × ${n} = ${e(prix * n)} €. Ensuite, 20 − ${e(prix * n)} = ${e(2000 - prix * n)} €.`]
    };
  }

  D6.ajouterSeance('m5', {
    id: 'm5s4',
    titre: 'Problèmes à deux étapes',
    resume: 'Trouver d\'abord une information cachée.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          resteApres({ p: 135, n: 3, T: 2000, nom: 'argent', etape1: 'combien coûtent les 3 cahiers ?', etape2: 'combien d\'argent reste-t-il ?',
            consigne: ['Lina a 20 €. Elle achète 3 cahiers à 1,35 € l\'un. Combien d\'argent lui reste-t-il ?', ' La barre entière, c\'est les 20 €. Elle contient les 3 cahiers, puis ce qui reste. Il y a deux « ? » : le prix des 3 cahiers est une information cachée.'],
            explication: ['On ne connaît pas le prix des 3 cahiers : on le calcule d\'abord.'],
            apres: ['Deux étapes : d\'abord l\'information cachée (4,05 €), ensuite la réponse à la question (15,95 €).'] }),
          achatsMixtes({ p: 115, n: 2, q: 130, nom: 'courses', etape1: 'combien coûtent les 2 croissants ?',
            consigne: ['Hugo achète 2 croissants à 1,15 € pièce et une baguette à 1,30 €. Combien paie-t-il en tout ?' + FIN],
            explication: ['D\'abord les 2 croissants, puis on ajoute la baguette.'],
            apres: ['2,30 + 1,30 = 3,60 €. Vérification : 1 + 1 + 1 = 3, c\'est proche.'] }),
          ensemble({ x: 450, d: 230, euros: true, unite: '€', petit: 'Lina', grand: 'Hugo', etape1: 'combien a Hugo ?',
            consigne: ['Lina a 4,50 €. Hugo a 2,30 € de plus. Combien d\'argent ont-ils ensemble ?', ' Trois barres : Lina, Hugo, et les deux ensemble.'],
            explication: ['On ne sait pas combien a Hugo : c\'est l\'information cachée.'],
            apres: ['Attention au piège : 4,50 + 2,30 = 6,80 €, c\'est seulement l\'argent de Hugo, pas la réponse.'] }),
          {
            type: 'choix',
            consigne: ['Malik a 10 €. Il achète 4 stylos à 1,25 € l\'un. Combien d\'argent lui reste-t-il ? Que faut-il calculer d\'abord ?'],
            options: [
              { texte: 'Le prix d\'un stylo', juste: false, erreur: 'etape-oubliee', message: 'Le prix d\'un stylo est dans l\'énoncé : 1,25 €. Il n\'y a rien à calculer.' },
              { texte: 'Le prix des 4 stylos', juste: true },
              { texte: 'L\'argent qui reste', juste: false, erreur: 'etape-oubliee', message: 'C\'est la question finale. Pour y répondre, il manque une information : laquelle ?' }
            ],
            explication: ['D\'abord le prix des 4 stylos : 1,25 × 4 = 5 €. Ensuite, 10 − 5 = 5 €.']
          },
          ensemble({ x: 14, d: 8, den: 10, unite: 'm', petit: 'rouge', grand: 'bleu', etape1: 'combien mesure le ruban bleu ?',
            consigne: ['Un ruban rouge mesure 1,4 m. Un ruban bleu mesure 0,8 m de plus. Quelle longueur font les deux rubans ensemble ?' + FIN],
            explication: ['D\'abord la longueur du ruban bleu, puis on réunit les deux rubans.'],
            apres: ['1,4 + 0,8 = 2,2 m pour le bleu ; 1,4 + 2,2 = 3,6 m ensemble.'] }),
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Dans un problème à ', { g: 'deux étapes' }, ', il manque une information pour répondre tout de suite : c\'est l\'', { g: 'information cachée' }, '.'],
              ['On la cherche d\'abord (étape 1), puis on répond à la question (étape 2). Sur le schéma, chacune a son « ? ».'],
              ['Le résultat de l\'étape 1 n\'est pas la réponse : relisez la question avant de conclure.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          genDabord(),
          sansCalcul(resteApres({ p: 245, n: 2, T: 1000, nom: 'argent', etape1: '', etape2: '',
            consigne: ['Jade a 10 €. Elle achète 2 livres à 2,45 € l\'un. Combien d\'argent lui reste-t-il ? Placez les nombres sur le schéma, puis calculez.'] })),
          sansCalcul(ensemble({ x: 26, d: 9, den: 10, unite: 'kg', petit: 'Emma', grand: 'Rayan', etape1: '',
            consigne: ['Le sac d\'Emma pèse 2,6 kg. Celui de Rayan pèse 0,9 kg de plus. Combien pèsent les deux sacs ensemble ? Placez les nombres sur le schéma, puis calculez.'] }))
        ]
      },
      {
        phase: 'ecrire', exercices: [
          resteApres({ p: 165, n: 4, T: 2000, nom: 'argent', etape1: 'combien coûtent les 4 tickets ?', etape2: 'combien d\'argent reste-t-il ?',
            consigne: ['Nathan a 20 €. Il achète 4 tickets de bus à 1,65 € l\'un. Combien d\'argent lui reste-t-il ?'] }),
          achatsMixtes({ p: 95, n: 3, q: 215, nom: 'courses', etape1: 'combien coûtent les 3 yaourts ?',
            consigne: ['Inès achète 3 yaourts à 0,95 € pièce et un paquet de riz à 2,15 €. Combien paie-t-elle en tout ?'] }),
          ensemble({ x: 365, d: 140, euros: true, unite: '€', petit: 'Emma', grand: 'Rayan', etape1: 'combien a Rayan ?',
            consigne: ['Emma a 3,65 €. Rayan a 1,40 € de plus. Combien d\'argent ont-ils ensemble ?'] })
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genReste(), genMixte(), genEnsemble(), genDabord(), genReste(), genEnsemble()])
      },
      { phase: 'defi', generer: () => [genReste(true), genMixte(), genEnsemble()] }
    ]
  });
})(window.D6);
