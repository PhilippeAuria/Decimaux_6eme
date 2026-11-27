// Activité « jetons » : un tableau de numération où l'on pose des jetons. 10 jetons d'une colonne s'échangent
// contre 1 jeton de la colonne de gauche, et 1 jeton se casse en 10 jetons de la colonne de droite.
// Exercice : { type: 'jetons', colonnes: ['U', 'd', 'c'], depart: { U: 2, d: 13 } (jetons au départ),
//              cible: '3,35' (nombre à obtenir), ecrire (vrai : écrire le nombre à la fin), consigne, apres }
// Variante : etat: { U: 0, d: 23, c: 4 } (nombre exact de jetons attendu dans chaque colonne, sans exiger les échanges)
//            et question: { avant, apres, reponse } (une phrase à compléter avec un nombre).
// Opération : operation: { a: '2,7', signe: '+' ou '-', b: '1,5' } : les jetons de a sont posés ; un bouton ajoute
//            (ou enlève) d'un coup les jetons de b ; l'élève fait les échanges puis écrit le résultat.
//            Avec signe: '×' et b: '10', le bouton remplace chaque jeton par 10 jetons de sa colonne.
'use strict';
(function (D6) {
  const { el, vider, pluriel } = D6.outils;
  const TITRES = { M: 'milliers', C: 'centaines', D: 'dizaines', U: 'unités', d: 'dixièmes', c: 'centièmes', m: 'millièmes' };
  const RANG = { M: 3, C: 2, D: 1, U: 0, d: -1, c: -2, m: -3 };
  const ORDRE = ['M', 'C', 'D', 'U', 'd', 'c', 'm'];

  // Nombre écrit « 3,35 » en jetons par colonne (rang : chiffre)
  function chiffresDe(nombre) {
    const [e, d = ''] = nombre.split(',');
    const r = {};
    [...e].reverse().forEach((ch, i) => { r[i] = Number(ch); });
    [...d].forEach((ch, i) => { r[-(i + 1)] = Number(ch); });
    return r;
  }

  D6.ajouterActivite('jetons', {
    erreurs: {
      'chiffre-nombre': 'Confond le chiffre des dixièmes et le nombre de dixièmes',
      'echange': 'Ne fait pas les échanges entre unités, dixièmes et centièmes',
      'position-chiffre': 'Se trompe dans la position des chiffres',
      'virgule': 'Place mal la virgule'
    },

    creer(zone, ex) {
      const colonnes = ex.colonnes.slice().sort((a, b) => ORDRE.indexOf(a) - ORDRE.indexOf(b));
      const n = {};
      const op = ex.operation || null;
      const enMilliemes = t => { const f = D6.decimaux.fraction(t); return f[0] * (1000 / f[1]); };
      const fois = op && op.signe === '×';
      const symbole = op ? { '+': '+', '-': '−', '×': '×' }[op.signe] : '';
      const resultat = !op ? null : D6.decimaux.valeurTexte(0, fois ? enMilliemes(op.a) * Number(op.b) : enMilliemes(op.a) + (op.signe === '-' ? -1 : 1) * enMilliemes(op.b), 1000);
      const texteCible = op ? resultat : ex.cible;
      const departOp = op ? chiffresDe(op.a) : null;
      const deB = op && !fois ? chiffresDe(op.b) : {};
      colonnes.forEach(c => { n[c] = op ? (departOp[RANG[c]] || 0) : (ex.depart && ex.depart[c]) || 0; });
      const cible = chiffresDe(texteCible);
      let fini = false, fait = !op;

      const table = el('div', { class: 'tableau-jetons' });
      let boutonOp = null;
      const infoOp = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      if (op) {
        const morceaux = colonnes.filter(c => deB[RANG[c]]).map(c => `${deB[RANG[c]]} ${pluriel(deB[RANG[c]], TITRES[c].replace(/s$/, ''), TITRES[c])}`);
        zone.appendChild(el('p', { class: 'calcul-operation' }, [`Calcul : ${op.a} ${symbole} ${op.b}`]));
        boutonOp = el('button', { type: 'button', class: 'btn', text: fois ? `Multiplier par ${op.b} : chaque jeton devient ${op.b} jetons` : `${op.signe === '-' ? 'Enlever' : 'Ajouter'} les jetons de ${op.b} (${morceaux.join(', ')})` });
        boutonOp.addEventListener('click', () => {
          if (fini || fait) return;
          if (op.signe === '-') {
            const manque = colonnes.find(c => n[c] < (deB[RANG[c]] || 0));
            if (manque) { infoOp.textContent = `Il n'y a pas assez de jetons dans la colonne des ${TITRES[manque]} : cassez un jeton de la colonne de gauche en 10.`; return; }
            colonnes.forEach(c => { n[c] -= deB[RANG[c]] || 0; });
          } else if (fois) colonnes.forEach(c => { n[c] *= Number(op.b); });
          else colonnes.forEach(c => { n[c] += deB[RANG[c]] || 0; });
          fait = true;
          infoOp.textContent = '';
          dessiner();
        });
        zone.appendChild(el('div', { class: 'ligne-manip' }, [boutonOp]));
        zone.appendChild(infoOp);
      }
      zone.appendChild(table);
      const info = el('p', { class: 'lecture-nombre', 'aria-live': 'polite' });
      zone.appendChild(info);

      // Valeur en millièmes (exacte, entière)
      const valeur = etat => colonnes.reduce((s, c) => s + etat[c] * 10 ** (RANG[c] + 3), 0);
      const reduit = () => colonnes.every((c, i) => n[c] < 10 || i === 0);

      function dessiner() {
        vider(table);
        colonnes.forEach((c, i) => {
          const gauche = colonnes[i - 1], droite = colonnes[i + 1];
          const jetons = el('div', { class: 'jetons' });
          for (let k = 0; k < Math.min(n[c], 30); k++) jetons.appendChild(el('span', { class: 'jeton rang-' + TITRES[c], 'aria-hidden': 'true' }));
          if (n[c] > 30) jetons.appendChild(el('span', { class: 'muet', text: `+ ${n[c] - 30}` }));
          const bouton = (texte, possible, faire, classe) => {
            const b = el('button', { type: 'button', class: 'btn btn-mini ' + (classe || ''), text: texte });
            b.disabled = fini || !possible;
            b.addEventListener('click', () => { if (!fini && possible) { faire(); dessiner(); } });
            return b;
          };
          const outils = el('div', { class: 'outils-jetons' }, [
            op ? null : bouton('Ajouter', n[c] < 40, () => { n[c] += 1; }),
            op ? null : bouton('Enlever', n[c] > 0, () => { n[c] -= 1; }),
            gauche ? bouton('10 contre 1 à gauche', n[c] >= 10, () => { n[c] -= 10; n[gauche] += 1; }, 'btn-echange') : null,
            droite ? bouton('1 contre 10 à droite', n[c] >= 1, () => { n[c] -= 1; n[droite] += 10; }, 'btn-echange') : null
          ]);
          const colonne = el('div', { class: 'colonne-jetons' + ('dcm'.includes(c) ? ' col-decimale' : '') }, [
            el('p', { class: 'titre-colonne rang-' + TITRES[c], text: TITRES[c] }),
            el('p', { class: 'nombre-jetons', text: `${n[c]} ${pluriel(n[c], 'jeton')}` }),
            jetons, outils
          ]);
          table.appendChild(colonne);
          if (c === 'U' && droite) table.appendChild(el('div', { class: 'virgule-jetons', text: ',', 'aria-hidden': 'true' }));
        });
        if (boutonOp) boutonOp.disabled = fini || fait;
        // En mode opération, on ne lit pas le tableau à la place de l'élève : c'est lui qui écrit le résultat
        if (op && !fini) { info.textContent = fait && !reduit() ? 'Certaines colonnes ont 10 jetons ou plus : il faut échanger.' : ''; return; }
        info.textContent = ex.etat || reduit() ? `Le tableau représente : ${D6.decimaux.decimal(valeur(n), 1000).replace(/,?0+$/, '') || '0'}` : 'Certaines colonnes ont 10 jetons ou plus : il faut échanger.';
      }
      dessiner();

      let question = null;
      if (ex.question) {
        const eQ = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'réponse' });
        zone.appendChild(el('p', { class: 'phrase-trous' }, [ex.question.avant, eQ, ex.question.apres]));
        const reserveQ = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
        zone.appendChild(reserveQ);
        const r = ex.question.reponse;
        const valeurs = D6.outils.melanger([...new Set([r, r % 10, Math.floor(r / 10), r * 10, r + 1].filter(v => v >= 0))]);
        question = { eQ, place: D6.placement({ reserve: reserveQ, emplacements: [eQ], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) }) };
      }
      let saisie = null;
      if (ex.ecrire || op) {
        zone.appendChild(el('p', { class: 'consigne-reserve', text: op ? 'Écrivez le résultat avec les étiquettes :' : 'Écrivez le nombre avec les étiquettes :' }));
        saisie = D6.decimaux.saisie(zone, texteCible, op ? { avant: `${op.a} ${symbole} ${op.b} = ` } : {});
      }
      const valeurCible = valeur(Object.fromEntries(colonnes.map(c => [c, cible[RANG[c]] || 0])));

      return {
        verifier() {
          if (ex.etat) {
            const faux = colonnes.find(c => n[c] !== (ex.etat[c] || 0));
            if (valeur(n) !== valeurCible) return { ok: false, erreur: 'position-chiffre', message: 'En cassant des jetons, la valeur ne change pas. Vous avez ajouté ou enlevé des jetons : recommencez avec les boutons d\'échange.' };
            if (faux) return { vide: true, message: `Continuez : regardez la colonne des ${TITRES[faux]}, ce n'est pas encore ce qui est demandé.` };
            if (question) {
              const v = question.place.valeur(question.eQ);
              if (v === null) return { vide: true, message: 'Complétez la phrase.' };
              if (Number(v) !== ex.question.reponse) return { ok: false, erreur: 'chiffre-nombre', message: 'Comptez les jetons de la colonne.' };
            }
            return { ok: true };
          }
          if (!fait) return { vide: true, message: `Cliquez d'abord sur « ${boutonOp.textContent} ».` };
          if (op && valeur(n) !== valeurCible) return { ok: false, erreur: 'position-chiffre', message: 'Les échanges ne changent pas la valeur : recommencez l\'exercice.' };
          if (valeur(n) !== valeurCible) {
            return { ok: false, erreur: 'position-chiffre', message: `Les jetons ne représentent pas ${ex.cible}. Vérifiez chaque colonne.` };
          }
          if (!reduit()) return { ok: false, erreur: 'echange', message: 'Une colonne a 10 jetons ou plus : échangez 10 jetons contre 1 jeton de la colonne de gauche.' };
          return saisie ? saisie.verifier() : { ok: true };
        },
        aide() {
          if (fois && op.b !== '10') return [`Chaque jeton est devenu ${op.b} jetons de sa colonne. Commencez par la colonne de droite : échangez 10 jetons contre 1 jeton de la colonne de gauche, autant de fois que possible.`];
          if (fois) return ['Chaque jeton est devenu 10 jetons de sa colonne. Dans chaque colonne, échangez 10 jetons contre 1 jeton de la colonne de gauche : à la fin, chaque jeton a avancé d\'une colonne.'];
          if (op && op.signe === '-') return ['Quand une colonne n\'a pas assez de jetons, cassez 1 jeton de la colonne de gauche en 10 jetons. Après avoir enlevé, lisez le tableau.'];
          if (op) return ['Après avoir ajouté, une colonne a peut-être 10 jetons ou plus : échangez 10 jetons contre 1 jeton de la colonne de gauche. C\'est la retenue.'];
          return ['Dans chaque colonne, il faut au plus 9 jetons. 10 jetons d\'une colonne valent 1 jeton de la colonne de gauche, et 1 jeton vaut 10 jetons de la colonne de droite.'];
        },
        reussite() { fini = true; if (saisie) saisie.bloquer(); if (question) question.place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          fait = true;
          colonnes.forEach(c => { n[c] = ex.etat ? (ex.etat[c] || 0) : (cible[RANG[c]] || 0); });
          fini = true;
          if (saisie) saisie.solution();
          if (question) { question.place.poser(question.eQ, ex.question.reponse); question.place.bloquer(); }
          dessiner();
          if (op) return [`Après les échanges : ${colonnes.map(c => `${n[c]} en ${TITRES[c]}`).join(', ')}. ${op.a} ${symbole} ${op.b} = ${resultat}. `].concat(ex.apres || []);
          return ['Il fallait ', colonnes.map(c => `${n[c]} en ${TITRES[c]}`).join(', '), ` : ${ex.cible}. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
