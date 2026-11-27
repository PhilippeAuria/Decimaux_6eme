// Module 5, séance 2 : problèmes d'addition et de soustraction. Courses à trois articles, randonnée en trois étapes,
// temps de course, contenances, et surtout les énoncés piégés (« de plus » qui se résout par une soustraction).
// Ce fichier est chargé après module5-modeles.js : il remplace la séance annoncée m5s2.
'use strict';
(function (D6) {
  const { choisir, melanger } = D6.outils;
  const { ecrire, partieTout, comparaison, sansCalcul, PRENOMS, il, de, que, sansDix } = D6.modelesBarres;
  const FIN = ' Placez les nombres sur le schéma, puis calculez.';
  const deux = () => melanger(PRENOMS).slice(0, 2);

  function genAchats3() {
    const p = choisir(PRENOMS), parts = [sansDix(105, 695), sansDix(105, 695), sansDix(105, 695)];
    const [o1, o2, o3] = melanger(['du pain', 'du fromage', 'des fruits', 'du jus', 'des yaourts', 'du riz']).slice(0, 3);
    return partieTout({ parts, euros: true, unite: '€', inconnu: 't', nom: 'courses',
      consigne: [`${p} achète ${o1} à ${ecrire(parts[0], 100, true)} €, ${o2} à ${ecrire(parts[1], 100, true)} € et ${o3} à ${ecrire(parts[2], 100, true)} €. Combien paie-t-${il(p)} en tout ?${FIN}`] });
  }
  function genRandonnee() {
    const parts = [sansDix(15, 60), sansDix(15, 60), sansDix(15, 60)], T = parts[0] + parts[1] + parts[2];
    if (T % 10 === 0) return genRandonnee();
    return partieTout({ parts, unite: 'km', inconnu: 2, nom: 'étapes',
      consigne: [`Une randonnée de ${ecrire(T, 10)} km se fait en trois étapes. La première mesure ${ecrire(parts[0], 10)} km, la deuxième ${ecrire(parts[1], 10)} km. Combien mesure la troisième ?${FIN}`] });
  }
  function genCourseDeMoins() {
    const [lent, rapide] = deux(), g = sansDix(85, 139), d = sansDix(2, 19);
    return comparaison({ x: g - d, d, unite: 's', inconnu: 'x', petit: rapide, grand: lent,
      consigne: [`${lent} court le 50 m en ${ecrire(g, 10)} s. ${rapide} met ${ecrire(d, 10)} s de moins. En combien de temps ${rapide} court-${il(rapide)} le 50 m ?${FIN}`] });
  }
  function genPiegePlus() {
    const [riche, autre] = deux(), x = sansDix(205, 995), d = sansDix(105, 495);
    return comparaison({ x, d, euros: true, unite: '€', inconnu: 'x', piege: true, petit: autre, grand: riche,
      consigne: [`${riche} a ${ecrire(d, 100, true)} € de plus ${que(autre)}. ${riche} a ${ecrire(x + d, 100, true)} €. Combien a ${autre} ?${FIN}`] });
  }
  function genPiegeMoins() {
    const [p1, p2] = deux(), x = sansDix(21, 49), d = sansDix(8, 29);
    return comparaison({ x, d, unite: 'kg', inconnu: 'g', piege: true, petit: p1, grand: p2,
      consigne: [`Le sac ${de(p1)} pèse ${ecrire(d, 10)} kg de moins que celui ${de(p2)}. Le sac ${de(p1)} pèse ${ecrire(x, 10)} kg. Combien pèse le sac ${de(p2)} ?${FIN}`] });
  }
  function genCombienDePlus() {
    const g = choisir([150, 200, 125, 175]), petit = choisir([['canette', 33], ['verre', 25], ['gobelet', 20], ['petite bouteille', 50]]);
    return comparaison({ x: petit[1], d: g - petit[1], den: 100, unite: 'L', inconnu: 'd', petit: petit[0], grand: 'bouteille',
      consigne: [`Une grande bouteille contient ${ecrire(g, 100)} L, ${petit[0] === 'verre' || petit[0] === 'gobelet' ? 'un' : 'une'} ${petit[0]} ${ecrire(petit[1], 100)} L. Combien de litres de plus contient la grande bouteille ?${FIN}`] });
  }
  function genQuelleBarre() {
    const [p1, p2] = deux(), d = ecrire(sansDix(11, 49), 10), moins = Math.random() < 0.5;
    const grand = moins ? p2 : p1;
    return {
      type: 'choix',
      consigne: [moins ? `Le sac ${de(p1)} pèse ${d} kg de moins que celui ${de(p2)}. Sur le schéma, quelle barre est la plus longue ?` : `${p1} a couru ${d} km de plus ${que(p2)}. Sur le schéma, quelle barre est la plus longue ?`],
      options: [p1, p2].map(p => (p === grand ? { texte: `Celle ${de(p)}`, juste: true }
        : { texte: `Celle ${de(p)}`, juste: false, erreur: 'modele-barres', message: moins ? `Le sac ${de(p1)} pèse moins : sa barre est la plus courte.` : `${p1} a couru plus : sa barre est la plus longue.` })),
      explication: [moins ? `« ${d} kg de moins » : le sac ${de(p1)} est le plus léger. La barre la plus longue est celle ${de(p2)}.` : `« ${d} km de plus » : ${p1} a couru la plus grande distance. Sa barre est la plus longue.`]
    };
  }

  D6.ajouterSeance('m5', {
    id: 'm5s2',
    titre: 'Problèmes d\'addition et de soustraction',
    resume: 'Courses, mesures et durées.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          partieTout({ parts: [135, 480, 362], euros: true, unite: '€', inconnu: 't', nom: 'courses',
            consigne: ['Emma achète du pain à 1,35 €, du fromage à 4,80 € et des fruits à 3,62 €. Combien paie-t-elle en tout ?', ' La barre a maintenant trois parties.'],
            explication: ['On cherche le tout : on réunit les trois parties.'],
            apres: ['Vérifiez avec une estimation : 1 + 5 + 4 = 10. 9,77 € est bien proche de 10 €.'] }),
          partieTout({ parts: [42, 38, 45], unite: 'km', inconnu: 2, nom: 'étapes',
            consigne: ['Une randonnée de 12,5 km se fait en trois étapes. La première mesure 4,2 km, la deuxième 3,8 km. Combien mesure la troisième ?' + FIN],
            explication: ['On connaît le tout et deux parties : on enlève les deux parties connues.'],
            apres: ['On peut aussi additionner les deux étapes connues (4,2 + 3,8 = 8), puis faire 12,5 − 8 = 4,5.'] }),
          comparaison({ x: 87, d: 6, unite: 's', inconnu: 'x', petit: 'Lina', grand: 'Hugo',
            consigne: ['Hugo court le 50 m en 9,3 s. Lina met 0,6 s de moins. En combien de temps Lina court-elle le 50 m ?', ' Lina met moins de temps : sa barre est la plus courte.'],
            explication: ['La barre de Lina, c\'est celle de Hugo sans les 0,6 s.'],
            apres: ['Lina court plus vite : elle met moins de temps.'] }),
          comparaison({ x: 890, d: 350, euros: true, unite: '€', inconnu: 'x', piege: true, petit: 'Hugo', grand: 'Lina',
            consigne: ['Lina a 3,50 € de plus que Hugo. Lina a 12,40 €. Combien a Hugo ?', ' Attention : lisez bien qui a le plus.'],
            explication: ['Lina a le plus : sa barre est la plus longue. On cherche la barre de Hugo, la plus courte : on enlève l\'écart.'],
            apres: ['Le mot « plus » est dans l\'énoncé, et pourtant c\'est une soustraction. Le schéma ne se trompe pas.'] }),
          comparaison({ x: 33, d: 117, den: 100, unite: 'L', inconnu: 'd', petit: 'canette', grand: 'bouteille',
            consigne: ['Une bouteille contient 1,5 L, une canette 0,33 L. Combien de litres de plus contient la bouteille ?' + FIN],
            explication: ['On cherche l\'écart entre les deux barres.'],
            apres: ['1,5 − 0,33 : écrivez 1,50 − 0,33 pour aligner les centièmes.'] }),
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Quand il y a plusieurs parties : pour le tout, on ', { g: 'additionne toutes les parties' }, ' ; pour une partie, on enlève du tout toutes les parties connues.'],
              ['Attention aux mots de l\'énoncé : « de plus » ne veut ', { g: 'pas toujours dire addition' }, '. « Lina a 3,50 € de plus que Hugo » : on cherche Hugo, la petite barre, donc on soustrait.'],
              ['Le schéma montre ce que l\'on cherche : la grande barre (on ajoute), la petite barre ou l\'écart (on soustrait).'],
              ['On vérifie le résultat avec une estimation.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Le chat pèse 1,8 kg de moins que le chien. Sur le schéma, quelle barre est la plus longue ?'],
            options: [
              { texte: 'Celle du chat', juste: false, erreur: 'modele-barres', message: 'Le chat pèse moins que le chien : sa barre est la plus courte.' },
              { texte: 'Celle du chien', juste: true }
            ],
            explication: ['« 1,8 kg de moins » : le chat est le plus léger. La barre la plus longue est celle du chien.']
          },
          sansCalcul(comparaison({ x: 34, d: 18, unite: 'kg', inconnu: 'g', piege: true, petit: 'chat', grand: 'chien',
            consigne: ['Le chat pèse 1,8 kg de moins que le chien. Le chat pèse 3,4 kg. Combien pèse le chien ?' + FIN] })),
          {
            type: 'choix',
            consigne: ['Le chat pèse 1,8 kg de moins que le chien. Le chat pèse 3,4 kg. Quel calcul donne le poids du chien ?'],
            options: [
              { texte: '3,4 − 1,8', juste: false, erreur: 'mot-inducteur', message: 'Ne vous fiez pas au mot « moins ». Le chien est plus lourd que le chat : son poids est plus grand que 3,4 kg.' },
              { texte: '3,4 + 1,8', juste: true }
            ],
            explication: ['Le chien est plus lourd : sa barre est celle du chat et encore 1,8 kg. 3,4 + 1,8 = 5,2 kg.']
          }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          partieTout({ parts: [1250, 385, 365], euros: true, unite: '€', inconnu: 2, nom: 'argent',
            consigne: ['Nathan a 20 €. Il achète un livre à 12,50 € et un stylo à 3,85 €. Combien d\'argent lui reste-t-il ?'] }),
          comparaison({ x: 39, d: 16, unite: 'kg', inconnu: 'g', piege: true, petit: 'Jade', grand: 'Malik',
            consigne: ['Le sac de Jade pèse 1,6 kg de moins que celui de Malik. Le sac de Jade pèse 3,9 kg. Combien pèse le sac de Malik ?'] }),
          comparaison({ x: 88, d: 6, unite: 's', inconnu: 'd', petit: 'Rayan', grand: 'Emma',
            consigne: ['Emma court le 50 m en 9,4 s, Rayan en 8,8 s. Combien de secondes de moins met Rayan ?'] })
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genAchats3(), genRandonnee(), genCourseDeMoins(), genPiegePlus(), genPiegeMoins(), genCombienDePlus(), genQuelleBarre()])
      },
      { phase: 'defi', generer: () => [genPiegePlus(), genPiegeMoins(), choisir([genRandonnee, genAchats3])()] }
    ]
  });
})(window.D6);
