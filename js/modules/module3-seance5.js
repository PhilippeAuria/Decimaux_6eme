// Module 3, séance 5 : placer des nombres décimaux sur une droite graduée (et zoomer avec la loupe).
// Ce fichier est chargé après module3-nombres-decimaux.js : il remplace la séance annoncée m3s5.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const vt = (debut, g, den) => D6.decimaux.valeurTexte(debut, g, den);
  const PERSONNES = [{ nom: 'Yanis', il: 'il' }, { nom: 'Emma', il: 'elle' }, { nom: 'Tom', il: 'il' }, { nom: 'Sofia', il: 'elle' }];

  // Générateurs pour l'entraînement et le défi
  function genPlacer() {
    const debut = hasard(0, 8), max = choisir([1, 2]);
    let g; do { g = hasard(1, 10 * max - 1); } while (g % 10 === 0);
    const nombre = vt(debut, g, 10);
    return { type: 'placer', decimal: true, debut, max, den: 10, cibles: [[g, 10]], consigne: [`Placez ${nombre} sur la droite graduée.`] };
  }
  function genLire() {
    const debut = hasard(0, 8), max = choisir([1, 2]);
    let g; do { g = hasard(1, 10 * max - 1); } while (g % 10 === 0);
    return { type: 'lire', decimal: true, debut, max, den: 10, g, consigne: ['Quel nombre correspond au point A ?'] };
  }
  function genLoupe() {
    const cible = hasard(1, 9) * 100 + hasard(1, 9) * 10 + hasard(1, 9);
    return Math.random() < 0.5
      ? { type: 'loupe', decimal: true, mode: 'placer', cible, consigne: [`Avec la loupe, placez ${vt(0, cible, 1000)} sur la droite.`] }
      : { type: 'loupe', decimal: true, mode: 'lire', cible, consigne: ['Regardez le point A à la loupe, jusqu\'aux millièmes, et écrivez le nombre.'] };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    const debut = hasard(1, 8), d = hasard(2, 9);
    const faux = Math.random() < 0.6;
    const dit = faux ? `${debut},0${d}` : `${debut},${d}`;
    return {
      type: 'choix',
      droite: { max: 1, den: 10, debut, points: [{ g: d, texte: 'A' }] },
      consigne: [`${p.nom} dit : « Le point A correspond à ${dit}. » A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: !faux, erreur: 'position-chiffre', message: 'Entre deux nombres entiers, la droite est graduée en dixièmes ou en centièmes ?' },
        { texte: `Non, ${p.il} a tort.`, juste: faux, erreur: 'choix-faux', message: 'Comptez les graduations à partir du nombre entier.' }
      ],
      explication: faux
        ? [`Chaque unité est partagée en 10 : une graduation vaut 0,1. Le point A est à ${d} dixièmes après ${debut} : ${debut},${d}. ${dit} serait presque sur ${debut}.`]
        : [`Une graduation vaut 0,1 et le point A est à ${d} graduations de ${debut} : c'est bien ${debut},${d}.`]
    };
  }

  // Défi : une droite graduée en cinquièmes ou en quarts (une graduation vaut 0,2 ou 0,25)
  function genPasSimple() {
    const den = choisir([2, 4, 5]);
    const debut = hasard(0, 5);
    let g; do { g = hasard(1, 2 * den - 1); } while (g % den === 0);
    return {
      type: 'lire', decimal: true, debut, max: 2, den, g,
      consigne: ['Défi : attention, cette droite n\'est pas graduée en dixièmes. Quel nombre correspond au point A ?']
    };
  }

  D6.ajouterSeance('m3', {
    id: 'm3s5',
    titre: 'Placer sur une droite graduée',
    resume: 'Zoomer avec la loupe.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'placer', decimal: true, debut: 2, max: 1, den: 10, cibles: [[7, 10]],
            consigne: ['Cette droite va de 2 à 3. Placez 2,7.'],
            apres: ['De 2 à 3, l\'unité est partagée en 10 : une graduation vaut 0,1. 2,7, c\'est 7 graduations après 2.']
          },
          {
            type: 'lire', decimal: true, debut: 0, max: 2, den: 10, g: 13,
            consigne: ['Quel nombre correspond au point A ? Écrivez-le avec les étiquettes.'],
            apres: ['1 unité et 3 dixièmes : 1,3.']
          },
          {
            type: 'placer', decimal: true, debut: 0, max: 2, den: 10, cibles: [[4, 10], [11, 10], [19, 10]],
            consigne: ['Placez ces trois nombres sur la droite graduée.'],
            apres: ['0,4 est avant 1, 1,1 juste après 1, et 1,9 juste avant 2.']
          },
          {
            type: 'loupe', decimal: true, mode: 'placer', cible: 347,
            consigne: ['Placez 0,347 sur la droite. Cliquez sur un espace pour le regarder à la loupe, deux fois, jusqu\'à voir les millièmes.'],
            apres: ['0,347 est entre 0,3 et 0,4, puis entre 0,34 et 0,35.']
          },
          {
            type: 'loupe', decimal: true, mode: 'lire', cible: 582,
            consigne: ['Regardez le point A à la loupe, jusqu\'aux millièmes, et écrivez le nombre.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            droite: { max: 1, den: 10, debut: 2, etiquettes: true, decimales: true, points: [{ g: 7, texte: '2,7' }] },
            lignes: [
              ['Entre deux nombres entiers, la droite est souvent graduée en ', { g: 'dixièmes' }, ' : chaque graduation vaut 0,1.'],
              ['Pour placer 2,7, on part de 2 et on avance de 7 graduations.'],
              ['Pour être plus précis, on regarde à la loupe : entre 0,3 et 0,4, il y a les centièmes 0,31 ; 0,32... puis entre 0,34 et 0,35, les millièmes.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            droite: { max: 1, den: 10, debut: 4, points: [{ g: 6, texte: 'A' }] },
            consigne: ['Yanis dit : « Le point A correspond à 4,06. » A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'position-chiffre', message: 'Entre 4 et 5, la droite est graduée en dixièmes ou en centièmes ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['Chaque graduation vaut 0,1 : le point A est à 6 dixièmes après 4, c\'est 4,6. 4,06 serait presque sur 4.']
          },
          { type: 'lire', decimal: true, debut: 7, max: 1, den: 10, g: 4, consigne: ['Quel nombre correspond au point A ?'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'placer', decimal: true, debut: 5, max: 1, den: 10, cibles: [[3, 10]], consigne: ['Placez 5,3 sur la droite graduée.'] },
          { type: 'placer', decimal: true, debut: 0, max: 1, den: 10, cibles: [[8, 10]], consigne: ['Placez 0,8 sur la droite graduée.'] },
          { type: 'lire', decimal: true, debut: 12, max: 2, den: 10, g: 15, consigne: ['Quel nombre correspond au point A ?'] },
          { type: 'loupe', decimal: true, mode: 'placer', cible: 63, consigne: ['Avec la loupe, placez 0,063 sur la droite.'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genPlacer(), genPlacer(), genLire(), genLire(), genLoupe(), genQuiARaison()])
      },
      { phase: 'defi', generer: () => [genPasSimple(), genLoupe()] }
    ]
  });
})(window.D6);
