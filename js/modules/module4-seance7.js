// Module 4, séance 7 : multiplier deux nombres décimaux. Le produit vu comme l'aire d'un rectangle tracé sur le
// grand carré (un petit carré, c'est 0,1 × 0,1 = 0,01), puis la règle : on multiplie sans les virgules et on compte
// les chiffres après la virgule.
// Ce fichier est chargé après module4-operations.js : il remplace la séance annoncée m4s7.
'use strict';
(function (D6) {
  const { choisir, hasard, melanger } = D6.outils;
  const vt = (v, den) => D6.decimaux.valeurTexte(0, v, den);
  const PERSONNES = [{ nom: 'Tom', il: 'il' }, { nom: 'Maëlle', il: 'elle' }, { nom: 'Rayan', il: 'il' }, { nom: 'Emma', il: 'elle' }];
  const sansDix = (min, max) => { let v; do { v = hasard(min, max); } while (v % 10 === 0); return v; };

  function genAire(compter) {
    const p = Math.random() < 0.3 ? sansDix(11, 19) : hasard(2, 9), q = hasard(2, 9);
    return { type: 'aire', a: vt(p, 10), b: vt(q, 10), compter, consigne: [`Tracez un rectangle de ${vt(p, 10)} sur ${vt(q, 10)} pour calculer ${vt(p, 10)} × ${vt(q, 10)}.`] };
  }
  function genCalcul(difficile) {
    let a, b;
    if (!difficile) { a = vt(sansDix(11, 99), 10); b = vt(hasard(2, 9), 10); }
    else if (Math.random() < 0.5) { a = vt(sansDix(101, 499), 100); b = vt(hasard(2, 9), 10); }
    else { a = vt(sansDix(11, 49), 10); b = vt(sansDix(11, 29), 10); }
    return { type: 'calcul', a, signe: '×', b, consigne: [difficile ? `Défi : calculez ${a} × ${b}.` : `Calculez ${a} × ${b}.`] };
  }
  // On donne le produit des entiers ; il reste à placer la virgule
  function genVirgule(difficile) {
    let n, m, da, db;
    do {
      da = difficile ? choisir([1, 2]) : 1; db = 1;
      n = sansDix(da === 2 ? 101 : 11, da === 2 ? 399 : 59); m = sansDix(11, 39);
    } while ((n * m) % 10 === 0);
    const P = n * m, a = vt(n, 10 ** da), b = vt(m, 10 ** db), t = da + db;
    const juste = vt(P, 10 ** t);
    const faux = [vt(P, 10 ** (t - 1)), t < 3 ? vt(P, 10 ** (t + 1)) : String(P)].filter(x => x !== juste);
    return {
      type: 'choix',
      consigne: [`On sait que ${n} × ${m} = ${P}. Combien vaut ${a} × ${b} ?`],
      options: melanger([{ texte: juste, juste: true }].concat(faux.map(f => ({
        texte: f, juste: false, erreur: 'virgule-produit',
        message: `Comptez les chiffres après la virgule dans ${a} et dans ${b}. Le produit doit en avoir autant en tout.`
      })))),
      explication: [`${a} a ${da} ${da > 1 ? 'chiffres' : 'chiffre'} après la virgule, ${b} en a ${db} : le produit en a ${t}. ${a} × ${b} = ${juste}.`]
    };
  }
  function genQuiARaison() {
    const p = choisir(PERSONNES);
    let k, l;
    do { k = hasard(2, 9); l = hasard(2, 9); } while (k * l < 10 || (k * l) % 10 === 0);
    const a = vt(k, 10), b = vt(l, 10), faux = vt(k * l, 10), juste = vt(k * l, 100);
    return {
      type: 'choix',
      consigne: [`${p.nom} a calculé : ${a} × ${b} = ${faux}. A-t-${p.il} raison ?`],
      options: [
        { texte: `Oui, ${p.il} a raison.`, juste: false, erreur: 'virgule-produit', message: `Tracez ${a} × ${b} sur le grand carré : combien de petits carrés ? Et que vaut un petit carré ?` },
        { texte: `Non, ${p.il} a tort.`, juste: true }
      ],
      explication: [`${k} × ${l} = ${k * l}, mais ce sont des centièmes : un dixième de dixième, c'est un centième. ${a} × ${b} = ${juste}. D'ailleurs ${faux} est plus grand que ${a} et que ${b}, alors qu'on prend seulement une partie de ${a}.`]
    };
  }
  function genPlusPetit() {
    const x = hasard(6, 40), petit = Math.random() < 0.6;
    const f = petit ? vt(hasard(1, 9), 10) : vt(sansDix(11, 29), 10);
    return {
      type: 'choix',
      consigne: [`Sans calculer : ${x} × ${f} est-il plus grand ou plus petit que ${x} ?`],
      options: [
        { texte: `Plus grand que ${x}`, juste: !petit, erreur: petit ? 'produit-agrandit' : undefined, message: petit ? `${f} est plus petit que 1 : on prend seulement une partie de ${x}.` : undefined },
        { texte: `Plus petit que ${x}`, juste: petit, erreur: petit ? undefined : 'produit-agrandit', message: petit ? undefined : `${f} est plus grand que 1 : on prend ${x} une fois, et encore un morceau de ${x}.` }
      ].map(o => (o.juste ? { texte: o.texte, juste: true } : o)),
      explication: [petit
        ? `${f} est plus petit que 1, donc ${x} × ${f} est plus petit que ${x} × 1 = ${x}. Multiplier ne donne pas toujours un résultat plus grand.`
        : `${f} est plus grand que 1, donc ${x} × ${f} est plus grand que ${x} × 1 = ${x}.`]
    };
  }
  function genProbleme() {
    const cas = choisir([
      { objet: 'Un jardin rectangulaire', fin: 'Quelle est son aire ?' },
      { objet: 'Un tapis', fin: 'Quelle est son aire ?' },
      { objet: 'Une affiche', fin: 'Quelle surface couvre-t-elle sur le mur ?' },
      { objet: 'Une plaque de verre', fin: 'Quelle est son aire ?' }
    ]);
    let a, b;
    do { a = sansDix(11, 49); b = hasard(2, 9); } while ((a * b) % 10 === 0);
    return { type: 'calcul', a: vt(a, 10), signe: '×', b: vt(b, 10), unite: 'm²', consigne: [`${cas.objet} mesure ${vt(a, 10)} m sur ${vt(b, 10)} m. ${cas.fin}`] };
  }

  D6.ajouterSeance('m4', {
    id: 'm4s7',
    titre: 'Multiplier deux décimaux',
    resume: 'Avec le grand carré.',
    etapes: [
      {
        phase: 'decouvrir', exercices: [
          {
            type: 'aire', a: '0,3', b: '0,4', compter: true,
            consigne: ['Le grand carré mesure 1 de côté : son aire est 1. Tracez un rectangle de largeur 0,3 et de hauteur 0,4. Combien de petits carrés contient-il ?'],
            apres: ['Un petit carré mesure 0,1 sur 0,1 : c\'est un centième du grand carré. 0,1 × 0,1 = 0,01. Le rectangle contient 12 petits carrés, donc 0,3 × 0,4 = 0,12.']
          },
          {
            type: 'aire', a: '0,6', b: '0,7', compter: true,
            consigne: ['Calculez 0,6 × 0,7 en traçant le rectangle.'],
            apres: ['6 × 7 = 42 petits carrés, c\'est 42 centièmes : 0,6 × 0,7 = 0,42.']
          },
          {
            type: 'aire', a: '1,2', b: '0,3', compter: true,
            consigne: ['Voici deux grands carrés côte à côte. Calculez 1,2 × 0,3 en traçant le rectangle.'],
            apres: ['12 × 3 = 36 petits carrés : 1,2 × 0,3 = 0,36. Le résultat est plus petit que 1,2 : on n\'en prend que 3 dixièmes.']
          },
          {
            type: 'aire', a: '0,5', b: '0,8',
            consigne: ['Calculez 0,5 × 0,8 avec le grand carré.'],
            apres: ['5 × 8 = 40 petits carrés : 40 centièmes, c\'est 4 dixièmes. 0,5 × 0,8 = 0,40 = 0,4.']
          },
          {
            type: 'choix',
            consigne: ['On sait que 24 × 13 = 312. Combien vaut 2,4 × 1,3 ?'],
            options: [
              { texte: '312', juste: false, erreur: 'virgule-produit', message: '2,4 est proche de 2 et 1,3 est proche de 1 : le produit est proche de 2 × 1.' },
              { texte: '31,2', juste: false, erreur: 'virgule-produit', message: '2,4 est proche de 2 et 1,3 est proche de 1 : le produit est proche de 2 × 1.' },
              { texte: '3,12', juste: true },
              { texte: '0,312', juste: false, erreur: 'virgule-produit', message: '2,4 × 1,3 est plus grand que 2,4 × 1 = 2,4.' }
            ],
            explication: ['2,4 × 1,3 est proche de 2 × 1 = 2, donc c\'est 3,12. 2,4, ce sont des dixièmes, 1,3 aussi : des dixièmes de dixièmes, ce sont des centièmes. 312 centièmes = 3,12.']
          },
          {
            type: 'retenir',
            consigne: ['Je retiens.'],
            lignes: [
              ['Sur le grand carré, un petit carré mesure 0,1 sur 0,1 : ', { g: '0,1 × 0,1 = 0,01' }, '. Un dixième de dixième, c\'est un centième.'],
              ['Pour calculer 2,4 × 1,3, on calcule 24 × 13 = 312 sans les virgules. 2,4 a 1 chiffre après la virgule, 1,3 aussi : le produit a ', { g: '1 + 1 = 2 chiffres après la virgule' }, '. 2,4 × 1,3 = 3,12.'],
              ['Si le résultat est trop court, on écrit des zéros devant : 0,2 × 0,3 = 0,06.'],
              ['Multiplier par un nombre plus petit que 1 donne un résultat ', { g: 'plus petit' }, ' : 0,3 × 0,4 = 0,12.']
            ]
          }
        ]
      },
      {
        phase: 'representer', exercices: [
          {
            type: 'choix',
            consigne: ['Tom a calculé : 0,3 × 0,4 = 1,2. A-t-il raison ?'],
            options: [
              { texte: 'Oui, il a raison.', juste: false, erreur: 'virgule-produit', message: 'Sur le grand carré, combien de petits carrés font 0,3 × 0,4 ? Et que vaut un petit carré ?' },
              { texte: 'Non, il a tort.', juste: true }
            ],
            explication: ['3 × 4 = 12, mais ce sont 12 petits carrés, donc 12 centièmes : 0,3 × 0,4 = 0,12. Tom a écrit 12 dixièmes. D\'ailleurs 1,2 est plus grand que 1, alors que le rectangle tient dans le grand carré.']
          },
          {
            type: 'choix',
            consigne: ['Sans calculer : 8 × 0,5 est-il plus grand ou plus petit que 8 ?'],
            options: [
              { texte: 'Plus grand que 8', juste: false, erreur: 'produit-agrandit', message: '0,5 est plus petit que 1 : on prend seulement une partie de 8.' },
              { texte: 'Plus petit que 8', juste: true }
            ],
            explication: ['0,5 est plus petit que 1, donc 8 × 0,5 est plus petit que 8 × 1 = 8. En fait, 8 × 0,5 = 4 : c\'est la moitié de 8.']
          },
          { type: 'aire', a: '0,7', b: '0,4', consigne: ['Calculez 0,7 × 0,4 avec le grand carré.'] }
        ]
      },
      {
        phase: 'ecrire', exercices: [
          { type: 'calcul', a: '1,5', signe: '×', b: '0,3', consigne: ['Calculez.'] },
          { type: 'calcul', a: '0,2', signe: '×', b: '0,4', consigne: ['Calculez. Combien de chiffres après la virgule ?'] },
          { type: 'calcul', a: '2,4', signe: '×', b: '1,3', consigne: ['Calculez.'] },
          { type: 'calcul', a: '0,25', signe: '×', b: '0,3', consigne: ['Calculez. Combien de chiffres après la virgule cette fois ?'] },
          { type: 'calcul', a: '1,2', signe: '×', b: '0,5', unite: 'm²', consigne: ['Un rectangle mesure 1,2 m sur 0,5 m. Quelle est son aire ?'] }
        ]
      },
      {
        phase: 'entrainer',
        generer: () => melanger([genAire(true), genAire(false), genCalcul(), genCalcul(), genVirgule(), genQuiARaison(), genPlusPetit(), genProbleme()])
      },
      { phase: 'defi', generer: () => [genCalcul(true), genVirgule(true), genProbleme()] }
    ]
  });
})(window.D6);
