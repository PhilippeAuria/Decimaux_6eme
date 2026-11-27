// Module 3, séance 8 : arrondir un nombre décimal (chercher la graduation la plus proche).
// Ce fichier est chargé après module3-nombres-decimaux.js : il remplace la séance annoncée m3s8.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const AU = { 1: 'à l\'unité', 10: 'au dixième', 100: 'au centième' };
  const PERSONNES = [{ nom: 'Yanis', il: 'il' }, { nom: 'Emma', il: 'elle' }, { nom: 'Malik', il: 'il' }, { nom: 'Inès', il: 'elle' }];

  // Un nombre dont le dernier chiffre n'est pas 0, avec « decimales » chiffres après la virgule
  function nombre(decimales, e) {
    let s = '';
    for (let i = 0; i < decimales; i++) s += i === decimales - 1 ? hasard(1, 9) : hasard(0, 9);
    return `${e === undefined ? hasard(0, 15) : e},${s}`;
  }

  function genArrondir(difficile) {
    const precision = choisir([1, 10, 100]);
    const avecDroite = !difficile && Math.random() < 0.5;
    const rangs = String(precision).length;
    let n = nombre(avecDroite ? rangs : hasard(rangs, 3));
    // Défi : un 9 qui devient 10 en arrondissant (9,96 au dixième donne 10)
    if (difficile) {
      n = precision === 1 ? `${choisir([9, 19, 29])},${hasard(5, 9)}${hasard(1, 9)}`
        : precision === 10 ? `${hasard(1, 15)},9${hasard(5, 9)}`
          : `${hasard(1, 15)},${hasard(0, 9)}9${hasard(5, 9)}`;
    }
    return { type: 'arrondir', nombre: n, precision, droite: avecDroite, consigne: [`${difficile ? 'Défi : attention aux 9. ' : ''}Arrondissez ${n} ${AU[precision]}.`] };
  }
  function genContexte() {
    if (Math.random() < 0.5) {
      const n = nombre(2, hasard(1, 30));
      return { type: 'arrondir', nombre: n, precision: 1, unite: ' €', au: "à l'euro", consigne: [`Un livre coûte ${n} €. Quel est son prix arrondi à l'euro ?`] };
    }
    const n = `1,${hasard(2, 8)}${hasard(1, 9)}`;
    return { type: 'arrondir', nombre: n, precision: 10, unite: ' m', au: 'au dixième de mètre', droite: true, consigne: [`Sofia mesure ${n} m. Arrondissez sa taille au dixième de mètre.`] };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const e = hasard(1, 15), d = hasard(0, 8), c = choisir([1, 2, 3, 4, 6, 7, 8, 9]);
    const n = `${e},${d}${c}`;
    const bon = c > 5 ? `${e},${d + 1}` : `${e},${d}`.replace(/,0$/, '');
    const faux = Math.random() < 0.6;
    const coupe = `${e},${d}`.replace(/,0$/, '');
    const dit = faux ? (c > 5 ? coupe : `${e},${d + 1}`) : bon;
    return {
      type: 'choix',
      consigne: [`${p.nom} dit : « L'arrondi de ${n} au dixième est ${dit}. » A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: !faux, erreur: c > 5 ? 'arrondi-troncature' : 'arrondi', message: `Regardez le chiffre des centièmes de ${n} : est-il plus petit que 5 ?` },
        { texte: `Non, ${p.il} a tort.`, juste: faux, erreur: 'choix-faux', message: `Le chiffre des centièmes est ${c}. Le nombre est-il plus près de ${coupe} ou de ${e},${d + 1} ?` }
      ],
      explication: [`Le chiffre des centièmes est ${c} : ${c > 5 ? '5 ou plus, on arrondit au-dessus' : 'moins de 5, on arrondit au-dessous'}. L'arrondi de ${n} au dixième est ${bon}.`]
    };
  }
  // Cocher les nombres dont l'arrondi à l'unité est n
  function genCocherUnite() {
    const n = hasard(2, 15);
    const options = melanger([
      { texte: `${n - 1},${hasard(6, 9)}`, juste: true },
      { texte: `${n},${hasard(1, 4)}${hasard(1, 9)}`, juste: true },
      { texte: `${n - 1},5`, juste: true },
      { texte: `${n},0${hasard(1, 9)}`, juste: true },
      { texte: `${n},${hasard(5, 9)}`, juste: false, erreur: 'arrondi', message: 'Ce nombre a 5 dixièmes ou plus : on arrondit au-dessus.' },
      { texte: `${n - 1},${hasard(1, 4)}${hasard(1, 9)}`, juste: false, erreur: 'arrondi-troncature', message: `Ce nombre est plus près de ${n - 1} que de ${n}.` }
    ]);
    return {
      type: 'choix', multiple: true,
      consigne: [`Cochez tous les nombres dont l'arrondi à l'unité est ${n}.`],
      options,
      erreurOubli: 'arrondi', messageOubli: `Il en manque : pensez aux nombres un peu plus petits que ${n}, comme ${n - 1},8.`,
      aide: ['Pour chaque nombre, regardez le chiffre des dixièmes : 5 ou plus, on arrondit au-dessus.'],
      explication: [`Les nombres dont l'arrondi à l'unité est ${n} vont de ${n - 1},5 jusqu'à un peu moins de ${n},5 : ${options.filter(o => o.juste).map(o => o.texte).join(' ; ')}.`]
    };
  }
  // Défi : cocher les nombres dont l'arrondi au dixième est e,d
  function genCocherDixieme() {
    const e = hasard(1, 9), d = hasard(1, 8);
    const cible = `${e},${d}`;
    const options = melanger([
      { texte: `${e},${d - 1}${hasard(6, 9)}`, juste: true },
      { texte: `${e},${d}${hasard(1, 4)}`, juste: true },
      { texte: `${e},${d - 1}5`, juste: true },
      { texte: `${e},${d}0${hasard(1, 9)}`, juste: true },
      { texte: `${e},${d}${hasard(5, 9)}`, juste: false, erreur: 'arrondi', message: 'Ce nombre a 5 centièmes ou plus : son arrondi est au-dessus.' },
      { texte: `${e},${d - 1}${hasard(1, 4)}`, juste: false, erreur: 'arrondi-troncature', message: `Ce nombre est plus près de ${e},${d - 1} que de ${cible}.` },
      { texte: `${e},${d + 1}`, juste: false, erreur: 'arrondi-rang', message: `${e},${d + 1} est déjà un dixième, différent de ${cible}.` }
    ]);
    return {
      type: 'choix', multiple: true,
      consigne: [`Défi : cochez tous les nombres dont l'arrondi au dixième est ${cible}.`],
      options,
      erreurOubli: 'arrondi', messageOubli: `Il en manque : pensez aux nombres un peu plus petits que ${cible}.`,
      aide: ['Pour chaque nombre, regardez le chiffre des centièmes : 5 ou plus, on arrondit au-dessus.'],
      explication: [`Les bons nombres : ${options.filter(o => o.juste).map(o => o.texte).join(' ; ')}.`]
    };
  }

  D6.ajouterSeance('m3', {
    id: 'm3s8',
    titre: 'Arrondir',
    resume: 'Chercher la graduation la plus proche.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'arrondir', nombre: '3,7', precision: 1, droite: true,
            consigne: ['Arrondissez 3,7 à l\'unité : quel nombre entier est le plus proche ?']
          },
          {
            type: 'arrondir', nombre: '3,42', precision: 10, droite: true,
            consigne: ['Arrondissez 3,42 au dixième.']
          },
          {
            type: 'arrondir', nombre: '3,47', precision: 10, droite: true,
            consigne: ['Arrondissez maintenant 3,47 au dixième.'],
            apres: ['3,47 est plus près de 3,5 que de 3,4 : on arrondit au-dessus, car le chiffre des centièmes est 7.']
          },
          {
            type: 'arrondir', nombre: '2,35', precision: 10, droite: true,
            consigne: ['Arrondissez 2,35 au dixième. Attention, regardez bien où est le point.'],
            apres: ['2,35 est exactement au milieu entre 2,3 et 2,4. Dans ce cas, on arrondit au-dessus : 2,4.']
          },
          {
            type: 'arrondir', nombre: '0,682', precision: 100, droite: true,
            consigne: ['Arrondissez 0,682 au centième.']
          },
          {
            type: 'arrondir', nombre: '12,8', affiche: '12,80', au: "à l'euro", precision: 1, unite: ' €', droite: true,
            consigne: ['Un livre coûte 12,80 €. Quel est son prix arrondi à l\'euro ?'],
            apres: ['12,80 € fait presque 13 € : son prix arrondi à l\'euro est 13 €.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            droite: { max: 1, den: 10, debut: 3, etiquettes: true, decimales: true, points: [{ g: 7, texte: '3,7' }] },
            lignes: [
              ['', { g: 'Arrondir' }, ' un nombre, c\'est chercher le nombre le plus proche, au rang demandé : 3,7 est plus près de 4 que de 3, son arrondi à l\'unité est 4.'],
              ['On regarde le chiffre juste après le rang demandé : de 0 à 4, on arrondit ', { g: 'au-dessous' }, ' ; de 5 à 9, on arrondit ', { g: 'au-dessus' }, '.'],
              ['Arrondi de 3,47 au dixième : le chiffre des centièmes est 7, donc 3,5.'],
              ['Attention : arrondir, ce n\'est pas couper. 3,47 coupé au dixième donne 3,4, mais son arrondi est 3,5.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Yanis dit : « L\'arrondi de 4,68 au dixième est 4,6, car on garde le 6. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'arrondi-troncature', message: 'Regardez le chiffre des centièmes : 8.' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['4,68 est plus près de 4,7 que de 4,6 : le chiffre des centièmes est 8, on arrondit au-dessus. L\'arrondi est 4,7.']
          },
          {
            type: 'arrondir', nombre: '9,96', precision: 10, droite: true,
            consigne: ['Arrondissez 9,96 au dixième.'],
            apres: ['9,96 est plus près de 10 que de 9,9 : son arrondi au dixième est 10, qu\'on peut aussi écrire 10,0.']
          },
          genCocherUnite()
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'arrondir', nombre: '5,48', precision: 1, consigne: ['Arrondissez 5,48 à l\'unité.'] },
          { type: 'arrondir', nombre: '5,48', precision: 10, consigne: ['Arrondissez maintenant 5,48 au dixième.'] },
          { type: 'arrondir', nombre: '0,135', precision: 100, consigne: ['Arrondissez 0,135 au centième.'] },
          { type: 'arrondir', nombre: '17,951', precision: 10, consigne: ['Arrondissez 17,951 au dixième.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genArrondir(), genArrondir(), genArrondir(), genContexte(), genQuiARaison(), genCocherUnite()])
      },
      { phase: 'defi', generer: () => [genArrondir(true), genCocherDixieme()] }
    ]
  });
})(window.D6);
