// Activité « barres » : le modèle en barres (méthode de Singapour). L'élève place les nombres de l'énoncé et le « ? »
// sur le schéma, puis (facultatif) choisit le calcul et écrit le résultat.
// Exercice : {
//   type: 'barres',
//   lignes: [{ nom: 'Tom', segments: [{ v: 17, cle: 'a' }, { v: 8, cle: 'b' }, { v: 5 } (segment vide, en pointillés),
//     { v: 8, plein: true } (segment colorié, sans case)] }],
//   accolades: [{ ligne: 0, de: 0, a: 1, cle: 't' }]   (sous la ligne, des segments de à a compris),
//   valeurs: { a: '1,7', b: '?', t: '2,5' },   (ce qu'il faut placer dans chaque case ; plusieurs cases peuvent avoir la même clé)
//   intrus: ['4,2'],                             (étiquettes en plus)
//   echangeables: [['a', 'b']],                  (des cases que l'on peut remplir dans n'importe quel ordre)
//   Une option de calcul peut avoir sa propre erreur (option.erreur), sinon 'choix-operation'.
//   calcul: { options: [{ texte: '2,5 − 1,7', juste: true }, { texte: '2,5 + 1,7', message }], resultat: '0,8', unite: 'm' },
//   consigne, explication (dans la correction), apres
// }
// v sert seulement au dessin : les longueurs des segments sont proportionnelles à v.
'use strict';
(function (D6) {
  const { el, melanger } = D6.outils;

  D6.ajouterActivite('barres', {
    erreurs: {
      'modele-barres': 'Représente mal un problème avec le modèle en barres',
      'choix-operation': 'Choisit la mauvaise opération pour résoudre un problème',
      'mot-inducteur': 'Choisit l\'opération d\'après un mot de l\'énoncé (« plus » donc addition, « moins » donc soustraction)'
    },

    creer(zone, ex) {
      const total = l => l.segments.reduce((s, g) => s + g.v, 0);
      const max = Math.max(...ex.lignes.map(total));
      const cases = [];   // { trou, cle }
      const trou = cle => {
        const t = el('button', { type: 'button', class: 'emplacement emplacement-barre', 'aria-label': 'Nombre à placer sur le schéma' });
        cases.push({ trou: t, cle });
        return t;
      };
      const grandir = (n, v) => { n.style.flexGrow = String(v); return n; };
      const espace = v => grandir(el('div', { class: 'espace-barre' }), v);

      const figure = el('div', { class: 'figure-barres' });
      ex.lignes.forEach((ligne, i) => {
        const barre = el('div', { class: 'barre-modele' });
        ligne.segments.forEach((g, k) => {
          const seg = el('div', { class: 'seg' + (g.cle === undefined && !g.plein ? ' seg-vide' : k % 2 ? ' seg-impair' : '') }, g.cle === undefined ? [] : [trou(g.cle)]);
          barre.appendChild(grandir(seg, g.v));
        });
        if (total(ligne) < max) barre.appendChild(espace(max - total(ligne)));
        figure.appendChild(el('div', { class: 'ligne-barre' }, [el('div', { class: 'nom-barre', text: ligne.nom || '' }), barre]));
        (ex.accolades || []).filter(a => a.ligne === i).forEach(a => {
          const rangee = el('div', { class: 'rangee-accolade' });
          const avant = ligne.segments.slice(0, a.de).reduce((s, g) => s + g.v, 0);
          const dedans = ligne.segments.slice(a.de, a.a + 1).reduce((s, g) => s + g.v, 0);
          if (avant) rangee.appendChild(espace(avant));
          rangee.appendChild(grandir(el('div', { class: 'accolade' }, [trou(a.cle)]), dedans));
          if (max - avant - dedans > 0) rangee.appendChild(espace(max - avant - dedans));
          figure.appendChild(el('div', { class: 'ligne-barre' }, [el('div', { class: 'nom-barre' }), rangee]));
        });
      });
      zone.appendChild(figure);

      const valeurs = [...new Set(Object.values(ex.valeurs).concat(ex.intrus || []))];
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer sur le schéma' });
      zone.appendChild(reserve);
      const place = D6.placement({ reserve, emplacements: cases.map(c => c.trou), infini: true, etiquettes: melanger(valeurs).map(v => ({ valeur: v, contenu: () => v })) });

      // Le calcul, puis le résultat
      let pCalcul = null, tCalcul = null, sRes = null, juste = null;
      if (ex.calcul) {
        juste = ex.calcul.options.find(o => o.juste);
        zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Quel calcul donne le nombre « ? » ?' }));
        tCalcul = el('button', { type: 'button', class: 'emplacement emplacement-large', 'aria-label': 'Calcul à choisir' });
        zone.appendChild(el('p', { class: 'phrase-trous phrase-grande' }, ['Le calcul : ', tCalcul]));
        const rCalcul = el('div', { class: 'reserve', 'aria-label': 'Calculs' });
        zone.appendChild(rCalcul);
        pCalcul = D6.placement({ reserve: rCalcul, emplacements: [tCalcul], infini: true, etiquettes: melanger(ex.calcul.options).map(o => ({ valeur: o.texte, contenu: () => o.texte })) });
        zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Écrivez le résultat :' }));
        sRes = D6.decimaux.saisie(zone, ex.calcul.resultat, { avant: `${juste.texte} = `, apres: ex.calcul.unite ? ` ${ex.calcul.unite}` : '' });
      }

      function verifierSchema() {
        if (cases.some(c => place.valeur(c.trou) === null)) return { vide: true, message: 'Placez un nombre (ou le « ? ») dans chaque case du schéma.' };
        // Les parties d'une même barre peuvent être placées dans n'importe quel ordre
        const justes = new Set();
        (ex.echangeables || []).forEach(groupe => {
          const cs = cases.filter(c => groupe.includes(c.cle));
          const mis = cs.map(c => place.valeur(c.trou)).sort().join('|'), voulu = cs.map(c => ex.valeurs[c.cle]).sort().join('|');
          if (mis === voulu) cs.forEach(c => justes.add(c));
        });
        const fausse = cases.find(c => !justes.has(c) && place.valeur(c.trou) !== ex.valeurs[c.cle]);
        if (!fausse) return null;
        const v = place.valeur(fausse.trou);
        if (v === '?' || ex.valeurs[fausse.cle] === '?') return { ok: false, erreur: 'modele-barres', message: 'Le « ? » marque ce que l\'on cherche. Relisez la question : que demande-t-on ?' };
        const estTout = (ex.accolades || []).some(a => a.cle === fausse.cle);
        const vientDuTout = (ex.accolades || []).some(a => ex.valeurs[a.cle] === v);
        if (!estTout && vientDuTout) return { ok: false, erreur: 'modele-barres', message: `${v}, c'est le total : sa place est sous l'accolade, qui entoure toute la barre.` };
        return { ok: false, erreur: 'modele-barres', message: estTout ? `L'accolade représente toute la barre qu'elle entoure. Quel nombre de l'énoncé correspond à ce total ?` : `${v} n'est pas à sa place. Relisez l'énoncé : à quoi correspond cette partie de la barre ?` };
      }

      return {
        verifier() {
          const r = verifierSchema();
          if (r) return r;
          if (!ex.calcul) return { ok: true };
          const c = pCalcul.valeur(tCalcul);
          if (c === null) return { vide: true, message: 'Le schéma est juste. Choisissez maintenant le calcul.' };
          if (c !== juste.texte) {
            const o = ex.calcul.options.find(x => x.texte === c);
            return { ok: false, erreur: o.erreur || 'choix-operation', message: o.message || 'Regardez le schéma : cherche-t-on le tout, ou une partie ?' };
          }
          return sRes.verifier();
        },
        aide() {
          return ['Une barre entière, c\'est un tout. Quand on la coupe, chaque morceau est une partie. L\'accolade sous une barre donne la longueur de tout ce qu\'elle entoure. Placez d\'abord les nombres que vous connaissez, puis le « ? ».'];
        },
        reussite() { place.bloquer(); if (pCalcul) { pCalcul.bloquer(); sRes.bloquer(); } return ex.apres || null; },
        solution() {
          cases.forEach(c => place.poser(c.trou, ex.valeurs[c.cle]));
          place.bloquer();
          const texte = [].concat(ex.explication || []);
          if (ex.calcul) {
            pCalcul.poser(tCalcul, juste.texte); pCalcul.bloquer(); sRes.solution();
            texte.push(`${juste.texte} = ${ex.calcul.resultat}${ex.calcul.unite ? ` ${ex.calcul.unite}` : ''}.`);
          }
          return [texte.join(' ') + ' '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
