// Module 5, séance 3 : problèmes de multiplication. Des parts égales (prix, contenances, recettes) et « n fois plus »,
// à distinguer de « n de plus ».
// Ce fichier est chargé après module5-modeles.js : il remplace la séance annoncée m5s3.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const { ecrire, partsEgales, foisPlus, sansCalcul, PRENOMS, de, sansDix } = D6.modelesBarres;
  const FIN = ' Placez les nombres sur le schéma, puis calculez.';
  const OBJETS = [['Un cahier', 'cahiers'], ['Un croissant', 'croissants'], ['Un ticket de bus', 'tickets de bus'], ['Une gomme', 'gommes'], ['Un paquet de gâteaux', 'paquets de gâteaux'], ['Une bouteille d\'eau', 'bouteilles d\'eau']];
  const RECETTES = [
    { ingredient: 'farine', unite: 'kg', min: 11, max: 35, pour: 'un gâteau', pluriel: 'gâteaux' },
    { ingredient: 'lait', unite: 'L', min: 4, max: 9, pour: 'une crêpe', pluriel: 'crêpes' },
    { ingredient: 'sucre', unite: 'kg', min: 3, max: 9, pour: 'une part de flan', pluriel: 'parts de flan' },
    { ingredient: 'jus d\'orange', unite: 'L', min: 15, max: 35, pour: 'un verre de cocktail', pluriel: 'verres de cocktail' }
  ];

  function genPrix() {
    const o = choisir(OBJETS), n = hasard(3, 6), p = sansDix(105, 395);
    return partsEgales({ p, n, nom: 'prix',
      consigne: [`${o[0]} coûte ${ecrire(p, 100, true)} €. Combien coûtent ${n} ${o[1]} ?${FIN}`] });
  }
  function genRecette() {
    const r = choisir(RECETTES), n = hasard(3, 6), p = sansDix(r.min, r.max);
    return partsEgales({ p, n, euros: false, unite: r.unite, nom: r.ingredient.split(' ')[0],
      consigne: [`Pour ${r.pour}, il faut ${ecrire(p, 100)} ${r.unite} de ${r.ingredient}. Combien en faut-il pour ${n} ${r.pluriel} ?${FIN}`] });
  }
  function genFoisPlus() {
    const n = hasard(3, 6);
    if (Math.random() < 0.5) {
      const x = sansDix(105, 245), [petit, grand] = choisir([['stylo', 'livre'], ['gomme', 'trousse'], ['crayon', 'cartable']]);
      return foisPlus({ x, n, euros: true, unite: '€', petit, grand,
        consigne: [`Un${petit === 'gomme' ? 'e' : ''} ${petit} coûte ${ecrire(x, 100, true)} €. ${grand === 'trousse' ? 'La' : 'Le'} ${grand} coûte ${n} fois plus. Combien coûte ${grand === 'trousse' ? 'la' : 'le'} ${grand} ?${FIN}`] });
    }
    const [petit, grand, min, max] = choisir([['chaton', 'chat', 3, 9], ['chiot', 'chien', 11, 49], ['lapereau', 'lapin', 2, 6]]);
    const x = min < 10 ? D6.outils.hasard(min, max) : sansDix(min, max);
    return foisPlus({ x, n, den: 10, unite: 'kg', petit, grand,
      consigne: [`Un ${petit} pèse ${ecrire(x, 10)} kg. Le ${grand} adulte pèse ${n} fois plus. Combien pèse le ${grand} adulte ?${FIN}`] });
  }
  // « n fois plus » ou « n € de plus » : quel calcul ?
  function genFoisOuPlus() {
    const p = choisir(PRENOMS), a = sansDix(105, 395), n = hasard(2, 5), fois = Math.random() < 0.5;
    const ea = ecrire(a, 100, true);
    return {
      type: 'choix',
      consigne: [`${p} a ${ea} €. Son frère a ${fois ? `${n} fois plus` : `${n} € de plus`}. Quel calcul donne l'argent de son frère ?`],
      options: melanger([
        { texte: `${ea} × ${n}`, juste: fois, erreur: 'choix-operation', message: `« ${n} € de plus », c'est ${n} € en plus, pas ${n} fois la somme.` },
        { texte: `${ea} + ${n}`, juste: !fois, erreur: 'choix-operation', message: `« ${n} fois plus », c'est ${n} fois la somme ${de(p)} : la barre du frère est faite de ${n} barres comme la sienne.` }
      ].map(o => (o.juste ? { texte: o.texte, juste: true } : o))),
      explication: [fois ? `« ${n} fois plus » : on multiplie. ${ea} × ${n} = ${ecrire(a * n, 100, true)} €.` : `« ${n} € de plus » : on ajoute ${n} €. ${ea} + ${n} = ${ecrire(a + 100 * n, 100, true)} €.`]
    };
  }

  D6.ajouterSeance('m5', {
    id: 'm5s3',
    titre: 'Problèmes de multiplication',
    resume: 'Prix, recettes et quantités.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          partsEgales({ p: 125, n: 6, euros: false, unite: 'L', nom: 'jus',
            consigne: ['Une bouteille contient 1,25 L de jus. Combien de litres de jus y a-t-il dans 6 bouteilles ?', ' La barre est faite de 6 parts égales, une par bouteille. Placez 1,25 dans la première part.'],
            explication: ['6 parts égales de 1,25 L : on prend 6 fois 1,25.'],
            apres: ['Estimation : 1 × 6 = 6. 7,5 L est un peu plus, normal puisque 1,25 est plus grand que 1.'] }),
          partsEgales({ p: 15, n: 4, euros: false, unite: 'kg', nom: 'farine',
            consigne: ['Pour un gâteau, il faut 0,15 kg de farine. Combien en faut-il pour 4 gâteaux ?' + FIN],
            explication: ['4 gâteaux, c\'est 4 fois la farine d\'un gâteau.'],
            apres: ['0,15 × 4 = 0,60 = 0,6 kg : 15 centièmes × 4 = 60 centièmes.'] }),
          foisPlus({ x: 135, n: 5, euros: true, unite: '€', petit: 'stylo', grand: 'livre',
            consigne: ['Un stylo coûte 1,35 €. Le livre coûte 5 fois plus. Combien coûte le livre ?', ' La barre du livre est faite de 5 barres comme celle du stylo.'],
            explication: ['« 5 fois plus » : le prix du livre, c\'est 5 fois le prix du stylo.'],
            apres: ['« 5 fois plus » se résout par une multiplication.'] }),
          {
            type: 'choix',
            consigne: ['Un cahier coûte 2,40 €. Une trousse coûte 3 € de plus. Quel calcul donne le prix de la trousse ?'],
            options: [
              { texte: '2,40 × 3', juste: false, erreur: 'choix-operation', message: '« 3 € de plus », c\'est 3 € en plus, pas 3 fois le prix du cahier.' },
              { texte: '2,40 + 3', juste: true }
            ],
            explication: ['« 3 € de plus » : on ajoute 3 €. La trousse coûte 2,40 + 3 = 5,40 €. Si elle coûtait « 3 fois plus », ce serait 2,40 × 3 = 7,20 €.']
          },
          foisPlus({ x: 12, n: 6, den: 10, unite: 'kg', petit: 'chiot', grand: 'chien',
            consigne: ['Un chiot pèse 1,2 kg. Le chien adulte pèse 6 fois plus. Combien pèse le chien adulte ?' + FIN],
            explication: ['6 barres comme celle du chiot : on multiplie par 6.'],
            apres: ['12 dixièmes × 6 = 72 dixièmes = 7,2 kg.'] }),
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Quand le tout est fait de ', { g: 'parts égales' }, ', on multiplie la valeur d\'une part par le nombre de parts : 6 bouteilles de 1,25 L, c\'est 1,25 × 6 = 7,5 L.'],
              ['« ', { g: '5 fois plus' }, ' » : la grande barre est faite de 5 petites barres. On multiplie.'],
              ['« 3 € de plus » : la grande barre dépasse de 3 €. On ajoute. Ce n\'est pas la même chose que « 3 fois plus ».']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          sansCalcul(foisPlus({ x: 9, n: 4, den: 10, unite: 'kg', petit: 'lapereau', grand: 'lapin',
            consigne: ['Un lapereau pèse 0,9 kg. Le lapin adulte pèse 4 fois plus. Combien pèse le lapin adulte ?' + FIN] })),
          genFoisOuPlus(),
          sansCalcul(partsEgales({ p: 6, n: 5, euros: false, unite: 'L', nom: 'lait',
            consigne: ['Pour une crêpe, il faut 0,06 L de lait. Combien en faut-il pour 5 crêpes ?' + FIN] }))
        ]
      },
      {
        phase: 'ecrire', exercices: [
          partsEgales({ p: 165, n: 4, nom: 'prix', consigne: ['Un ticket de bus coûte 1,65 €. Combien coûtent 4 tickets ?'] }),
          foisPlus({ x: 215, n: 3, euros: true, unite: '€', petit: 'gomme', grand: 'trousse', consigne: ['Une gomme coûte 2,15 €. La trousse coûte 3 fois plus. Combien coûte la trousse ?'] }),
          partsEgales({ p: 25, n: 6, euros: false, unite: 'L', nom: 'jus', consigne: ['Pour un verre de cocktail, il faut 0,25 L de jus d\'orange. Combien en faut-il pour 6 verres ?'] })
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genPrix(), genRecette(), genFoisPlus(), genFoisOuPlus(), genPrix(), genFoisOuPlus()])
      },
      { phase: 'defi', generer: () => [genFoisPlus(), genRecette(), genFoisOuPlus()] }
    ]
  });
})(window.D6);
