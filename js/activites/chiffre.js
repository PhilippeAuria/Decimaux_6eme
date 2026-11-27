// Activité « chiffre » : le rôle de chaque chiffre d'un nombre décimal.
// Exercice : { type: 'chiffre', mode: 'cliquer' ou 'nombreDe', nombre: '23,47', rang: 'd' (U, D, C, d, c, m),
//              contexte (facultatif, pour nombreDe : phrase de la question), unite (facultatif), consigne, apres }
//   cliquer : cliquer sur le chiffre des dixièmes (le 4 dans 23,47)
//   nombreDe : écrire le nombre de dixièmes en tout (234 dans 23,47)
'use strict';
(function (D6) {
  const { el, vider, melanger } = D6.outils;
  const RANG = { C: 2, D: 1, U: 0, d: -1, c: -2, m: -3 };
  const NOMS = { C: 'centaines', D: 'dizaines', U: 'unités', d: 'dixièmes', c: 'centièmes', m: 'millièmes' };
  const SING = { C: 'centaine', D: 'dizaine', U: 'unité', d: 'dixième', c: 'centième', m: 'millième' };

  // Chiffres du nombre avec leur rang : [{ ch: '2', rang: 1 }, ...]
  function chiffresAvecRang(nombre) {
    const [e, d = ''] = nombre.split(',');
    return [...e].map((ch, i) => ({ ch, rang: e.length - 1 - i })).concat([...d].map((ch, i) => ({ ch, rang: -(i + 1) })));
  }

  D6.ajouterActivite('chiffre', {
    erreurs: {
      'chiffre-rang': 'Se trompe dans le rang d\'un chiffre',
      'chiffre-nombre': 'Confond le chiffre des dixièmes et le nombre de dixièmes'
    },

    creer(zone, ex) {
      const r = RANG[ex.rang];
      const ch = chiffresAvecRang(ex.nombre);
      let choisi = null;
      let accolade = false;
      let fini = false;

      const affiche = el('div', { class: 'grand-nombre', role: ex.mode === 'cliquer' ? 'group' : null, 'aria-label': `Le nombre ${ex.nombre}` });
      zone.appendChild(affiche);
      function dessiner() {
        vider(affiche);
        ch.forEach((c, i) => {
          if (c.rang === -1) affiche.appendChild(el('span', { class: 'gn-virgule', text: ',' }));
          const dedans = accolade && c.rang >= r;
          const classe = 'gn-chiffre' + (choisi === i ? ' choisi' : '') + (dedans ? ' dans-accolade' : '') + (fini && c.rang === r && ex.mode === 'cliquer' ? ' juste' : '');
          if (ex.mode === 'cliquer') {
            const b = el('button', { type: 'button', class: classe, text: c.ch, 'aria-pressed': String(choisi === i), 'aria-label': `chiffre ${c.ch}, position ${i + 1}` });
            b.disabled = fini;
            b.addEventListener('click', () => { if (!fini) { choisi = i; dessiner(); } });
            affiche.appendChild(b);
          } else {
            affiche.appendChild(el('span', { class: classe, text: c.ch }));
          }
        });
        if (accolade) affiche.appendChild(el('p', { class: 'gn-legende', text: `Les chiffres surlignés forment le nombre de ${NOMS[ex.rang]}.` }));
      }
      dessiner();

      // Nombre de … en tout : les chiffres jusqu'au rang demandé
      const nombreDe = Number(ch.filter(c => c.rang >= r).map(c => c.ch).join('')) || 0;
      const chiffreDe = (ch.find(c => c.rang === r) || { ch: '0' }).ch;
      let place = null, eRep = null;
      if (ex.mode === 'nombreDe') {
        eRep = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'réponse' });
        zone.appendChild(el('p', { class: 'phrase-trous' }, [ex.contexte || `Dans ${ex.nombre}, il y a en tout `, eRep, ` ${ex.unite || NOMS[ex.rang]}.`]));
        const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
        zone.appendChild(reserve);
        const entier = Number(ex.nombre.split(',')[0]);
        const valeurs = melanger([...new Set([nombreDe, Number(chiffreDe), entier, Number(ex.nombre.replace(',', '')), nombreDe + 1].filter(v => v >= 0))]);
        place = D6.placement({ reserve, emplacements: [eRep], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      }

      return {
        verifier() {
          if (ex.mode === 'cliquer') {
            if (choisi === null) return { vide: true, message: 'Cliquez sur un chiffre.' };
            if (ch[choisi].rang === r) return { ok: true };
            return { ok: false, erreur: 'chiffre-rang', message: `Ce chiffre est celui des ${NOMS[Object.keys(RANG).find(k => RANG[k] === ch[choisi].rang)]}. Repérez d'abord la virgule.` };
          }
          const v = place.valeur(eRep);
          if (v === null) return { vide: true, message: 'Placez un nombre dans la case.' };
          if (Number(v) === nombreDe) return { ok: true };
          if (v === chiffreDe) return { ok: false, erreur: 'chiffre-nombre', message: `${chiffreDe} est seulement le chiffre des ${NOMS[ex.rang]}. Mais les unités aussi contiennent des ${NOMS[ex.rang]} : comptez-les tous.` };
          return { ok: false, erreur: 'chiffre-nombre', message: `Le nombre de ${NOMS[ex.rang]}, ce sont tous les chiffres jusqu'à celui des ${NOMS[ex.rang]}.` };
        },
        aide() {
          if (ex.mode === 'cliquer') return ['Après la virgule : dixièmes, puis centièmes, puis millièmes. Avant la virgule : unités, puis dizaines, puis centaines.'];
          accolade = true;
          dessiner();
          return [`1 unité, c'est ${10 ** -Math.min(r, 0)} ${NOMS[ex.rang]}. J'ai surligné les chiffres qui comptent.`];
        },
        reussite() {
          fini = true; if (place) place.bloquer(); accolade = ex.mode === 'nombreDe'; dessiner();
          return ex.apres || (ex.mode === 'cliquer'
            ? [`Le chiffre des ${NOMS[ex.rang]} est ${chiffreDe}.`]
            : [`Le chiffre des ${NOMS[ex.rang]} est ${chiffreDe}, mais le nombre de ${NOMS[ex.rang]} est ${nombreDe}.`]);
        },
        solution() {
          fini = true;
          if (ex.mode === 'cliquer') choisi = ch.findIndex(c => c.rang === r);
          else { place.poser(eRep, nombreDe); place.bloquer(); accolade = true; }
          dessiner();
          return (ex.mode === 'cliquer'
            ? [`Le chiffre des ${NOMS[ex.rang]} est ${chiffreDe}. `]
            : [`Dans ${ex.nombre}, il y a ${nombreDe} ${nombreDe > 1 ? NOMS[ex.rang] : SING[ex.rang]} en tout : on lit tous les chiffres jusqu'à celui des ${NOMS[ex.rang]}. `]).concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
