// Module 4, séance 1 : additionner des nombres décimaux avec les jetons ; les échanges remplacent les retenues.
// Ce fichier est chargé après module4-operations.js : il remplace la séance annoncée m4s1.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const vt = (v, den) => D6.decimaux.valeurTexte(0, v, den);
  const euros = v => D6.decimaux.decimal(v, 100);
  const PERSONNES = [{ nom: 'Tom', il: 'il' }, { nom: 'Léa', il: 'elle' }, { nom: 'Malik', il: 'il' }, { nom: 'Sofia', il: 'elle' }];

  // Deux nombres dont la somme demande au moins un échange ; decimales = 1 ou 2
  function paireAvecEchange(decimales) {
    const P = 10 ** decimales;
    for (;;) {
      const A = hasard(P + 1, 6 * P), B = hasard(P / 10 > 1 ? 11 : 1, 4 * P);
      if (A % 10 === 0 || B % 10 === 0) continue;
      if ((A % 10) + (B % 10) < 10) continue;            // un échange au dernier rang
      if (A + B >= 10 * P) continue;
      return [vt(A, P), vt(B, P)];
    }
  }
  function genJetons() {
    const dec = choisir([1, 2]);
    const [a, b] = paireAvecEchange(dec);
    return {
      type: 'jetons', colonnes: dec === 1 ? ['U', 'd'] : ['U', 'd', 'c'], operation: { a, signe: '+', b },
      consigne: [`Calculez ${a} + ${b} avec les jetons : ajoutez les jetons de ${b}, faites les échanges, puis écrivez le résultat.`]
    };
  }
  function genCalcul(difficile) {
    if (difficile) {
      const e = hasard(1, 9);
      const choix = choisir([[`${e},99`, `0,0${hasard(1, 9)}`], [`${e},96`, `${hasard(1, 3)},${hasard(4, 9)}`], [`${hasard(10, 19)},8`, `${hasard(1, 9)},45`]]);
      return { type: 'calcul', a: choix[0], signe: '+', b: choix[1], consigne: ['Défi : calculez, attention aux échanges.'] };
    }
    const P = choisir([10, 100]);
    const A = hasard(11, 15 * P), B = hasard(11, 9 * P);
    const a = vt(A, P), b = vt(B, P);
    return { type: 'calcul', a, signe: '+', b, consigne: [`Calculez ${a} + ${b}.`] };
  }
  function genMonnaie() {
    const p1 = hasard(105, 399), p2 = hasard(15, 299);
    const depart = [Math.floor(p1 / 100) + Math.floor(p2 / 100), Math.floor(p1 / 10) % 10 + Math.floor(p2 / 10) % 10, p1 % 10 + p2 % 10];
    return {
      type: 'echanges', theme: 'monnaie', depart, but: 'reduire', ecrire: 'decimal', niveaux: [0, 1, 2],
      consigne: [`Léo a ${euros(p1)} € et Nina a ${euros(p2)} €. Ils mettent leurs pièces ensemble. Faites les échanges, puis écrivez la somme totale.`]
    };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const x = hasard(1, 5), y = hasard(1, 3), d1 = hasard(3, 9), d2 = hasard(10 - d1, 9);
    const a = `${x},${d1}`, b = `${y},${d2}`;
    const faux = `${x + y},${d1 + d2}`;
    const juste = vt((x + y) * 10 + d1 + d2, 10);
    return {
      type: 'choix',
      consigne: [`${p.nom} a calculé : ${a} + ${b} = ${faux}. A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: false, erreur: 'retenue', message: `${d1} dixièmes + ${d2} dixièmes, cela fait ${d1 + d2} dixièmes. Qu'est-ce qu'on échange ?` },
        { texte: `Non, ${p.il} a tort.`, juste: true }
      ],
      explication: [`${d1} dixièmes + ${d2} dixièmes = ${d1 + d2} dixièmes = 1 unité et ${d1 + d2 - 10} ${d1 + d2 - 10 > 1 ? 'dixièmes' : 'dixième'}. Donc ${a} + ${b} = ${juste}, et pas ${faux}.`]
    };
  }
  function genCarre() {
    const d = hasard(1, 6), c = hasard(11, 99 - 10 * d);
    if (c % 10 === 0) return genCarre();
    return {
      type: 'carre', mode: 'colorier', cible: 10 * d + c,
      consigne: [`Coloriez 0,${d} du grand carré, puis encore ${vt(c, 100)}. Vérifiez : combien de centièmes en tout ?`],
      apres: [`${d * 10} centièmes + ${c} centièmes = ${10 * d + c} centièmes : 0,${d} + ${vt(c, 100)} = ${vt(10 * d + c, 100)}.`]
    };
  }

  D6.ajouterSeance('m4', {
    id: 'm4s1',
    titre: 'Additionner avec les jetons',
    resume: 'Les échanges remplacent les retenues.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'jetons', colonnes: ['U', 'd'], operation: { a: '2,7', signe: '+', b: '1,5' },
            consigne: ['Les jetons de 2,7 sont posés. Ajoutez les jetons de 1,5, faites les échanges, puis écrivez le résultat.'],
            apres: ['7 dixièmes + 5 dixièmes = 12 dixièmes : on échange 10 dixièmes contre 1 unité. 2,7 + 1,5 = 4,2. L\'échange, c\'est la retenue.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], operation: { a: '3,46', signe: '+', b: '2,38' },
            consigne: ['Calculez 3,46 + 2,38 avec les jetons.'],
            apres: ['6 centièmes + 8 centièmes = 14 centièmes : on échange 10 centièmes contre 1 dixième. 3,46 + 2,38 = 5,84.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd', 'c'], operation: { a: '1,85', signe: '+', b: '0,67' },
            consigne: ['Calculez 1,85 + 0,67 avec les jetons. Attention, il y a deux échanges à faire.'],
            apres: ['Deux échanges : les centièmes, puis les dixièmes. 1,85 + 0,67 = 2,52.']
          },
          {
            type: 'carre', mode: 'colorier', cible: 75,
            consigne: ['Coloriez 0,4 du grand carré, puis encore 0,35. Combien de centièmes en tout ?'],
            apres: ['40 centièmes + 35 centièmes = 75 centièmes : 0,4 + 0,35 = 0,75. On ajoute des dixièmes à des dixièmes, des centièmes à des centièmes.']
          },
          {
            type: 'echanges', theme: 'monnaie', depart: [1, 13, 13], but: 'reduire', ecrire: 'decimal', niveaux: [0, 1, 2],
            consigne: ['Léo a 1,45 € et Nina a 0,98 €. Ils mettent leurs pièces ensemble. Faites les échanges, puis écrivez la somme totale.'],
            apres: ['1,45 € + 0,98 € = 2,43 € : 13 pièces de 1 centime donnent 1 pièce de 10 centimes, puis 14 pièces de 10 centimes donnent 1 euro.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Pour additionner deux nombres décimaux, on ajoute les unités aux unités, les dixièmes aux dixièmes, les centièmes aux centièmes.'],
              ['Quand un rang a 10 ou plus, on ', { g: 'échange' }, ' 10 contre 1 du rang à gauche : c\'est la ', { g: 'retenue' }, '.'],
              ['2,7 + 1,5 : 7 dixièmes + 5 dixièmes = 12 dixièmes = 1 unité et 2 dixièmes. Donc 2,7 + 1,5 = 4,2.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Tom a calculé : 2,7 + 1,5 = 3,12. A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'retenue', message: '7 dixièmes + 5 dixièmes font 12 dixièmes. Qu\'est-ce qu\'on échange ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['12 dixièmes, c\'est 1 unité et 2 dixièmes. 2,7 + 1,5 = 4,2. Tom a écrit 12 au rang des dixièmes, mais un rang ne peut avoir qu\'un seul chiffre.']
          },
          {
            type: 'jetons', colonnes: ['U', 'd'], operation: { a: '4,9', signe: '+', b: '0,3' },
            consigne: ['Calculez 4,9 + 0,3 avec les jetons.']
          },
          genCarre()
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'calcul', a: '2,6', signe: '+', b: '1,7', consigne: ['Calculez. Pensez aux jetons.'] },
          { type: 'calcul', a: '3,45', signe: '+', b: '1,28', consigne: ['Calculez.'] },
          { type: 'calcul', a: '0,8', signe: '+', b: '0,35', consigne: ['Calculez. Attention : 0,8, ce sont 8 dixièmes.'] },
          { type: 'calcul', a: '12,7', signe: '+', b: '5,6', consigne: ['Calculez.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genJetons(), genCalcul(), genCalcul(), genMonnaie(), genQuiARaison(), genCarre()])
      },
      { phase: 'defi', generer: () => [genCalcul(true), genMonnaie()] }
    ]
  });
})(window.D6);
