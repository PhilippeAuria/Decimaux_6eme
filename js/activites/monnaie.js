// Activité « monnaie » : payer un prix exact avec des pièces de 10 centimes et de 1 centime,
// puis écrire le prix en centièmes d'euro.
// Exercice : { type: 'monnaie', prix (en centimes, moins de 100), objet ('un bonbon'), consigne, apres }
'use strict';
(function (D6) {
  const { el, vider, pluriel, melanger } = D6.outils;
  const VALEURS = [10, 1];

  D6.ajouterActivite('monnaie', {
    erreurs: {
      'paiement-faux': 'Se trompe en composant une somme d\'argent',
      'centieme-dixieme': 'Confond dixième et centième',
      'inversion': 'Inverse le numérateur et le dénominateur'
    },

    creer(zone, ex) {
      const prix = ex.prix;
      const nb = { 10: 0, 1: 0 };
      let fini = false;
      const total = () => nb[10] * 10 + nb[1];

      const paye = el('div', { class: 'tirelire porte-monnaie' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const boutons = VALEURS.map(v => {
        const ajouter = el('button', { type: 'button', class: 'btn', text: `Poser une pièce de ${v} c` });
        const enlever = el('button', { type: 'button', class: 'btn btn-discret', text: `Reprendre une pièce de ${v} c` });
        ajouter.addEventListener('click', () => { if (!fini && total() + v <= 120) { nb[v] += 1; dessiner(); } });
        enlever.addEventListener('click', () => { if (!fini && nb[v] > 0) { nb[v] -= 1; dessiner(); } });
        zone.appendChild(el('div', { class: 'ligne-manip' }, [D6.dessinPiece(v), ajouter, enlever]));
        return { ajouter, enlever, v };
      });
      zone.appendChild(paye);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info]));

      function dessiner() {
        vider(paye);
        VALEURS.forEach(v => { for (let i = 0; i < nb[v]; i++) paye.appendChild(D6.dessinPiece(v)); });
        if (!total()) paye.appendChild(el('p', { class: 'muet', text: 'Posez les pièces ici.' }));
        info.textContent = `Vous avez posé ${total()} ${pluriel(total(), 'centime')}.`;
        boutons.forEach(b => { b.ajouter.disabled = fini; b.enlever.disabled = fini || !nb[b.v]; });
      }
      dessiner();

      const eNum = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'numérateur' });
      const eDen = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'dénominateur' });
      zone.appendChild(el('p', { class: 'phrase-trous' }, [`${prix} centimes, c'est `,
        el('span', { class: 'frac frac-trous' }, [el('span', { class: 'frac-num' }, eNum), el('span', { class: 'frac-den' }, eDen)]), ' d\'euro.']));
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(reserve);
      const valeurs = melanger([...new Set([prix, 100, 10, Math.floor(prix / 10), prix % 10 || 5].filter(v => v > 0))]);
      const place = D6.placement({ reserve, emplacements: [eNum, eDen], infini: true, etiquettes: valeurs.map(v => ({ valeur: String(v), contenu: () => String(v) })) });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      return {
        verifier() {
          if (!total()) return { vide: true, message: 'Posez des pièces pour payer.' };
          if (total() !== prix) return { ok: false, erreur: 'paiement-faux', message: `Vous avez posé ${total()} centimes. Il faut payer exactement ${prix} centimes.` };
          if (val(eNum) === null || val(eDen) === null) return { vide: true, message: 'Complétez la fraction.' };
          if (val(eNum) === prix && val(eDen) === 100) return { ok: true };
          if (val(eNum) === 100 && val(eDen) === prix) return { ok: false, erreur: 'inversion', message: 'Les deux nombres sont bons, mais ils ne sont pas à la bonne place.' };
          if (val(eDen) === 10) return { ok: false, erreur: 'centieme-dixieme', message: '1 euro, c\'est 100 centimes : un centime est un centième d\'euro.' };
          return { ok: false, erreur: 'paiement-faux', message: `1 euro, c'est 100 centimes. Combien de centimes coûte ${ex.objet || 'l\'objet'} ?` };
        },
        aide() { return [`Avec des pièces de 10 centimes, on va plus vite : ${prix} centimes, c'est ${Math.floor(prix / 10)} pièces de 10 et ${prix % 10} ${pluriel(prix % 10, 'pièce')} de 1.`]; },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          nb[10] = Math.floor(prix / 10); nb[1] = prix % 10;
          place.poser(eNum, prix); place.poser(eDen, 100); place.bloquer();
          fini = true;
          dessiner();
          return [`${Math.floor(prix / 10)} pièces de 10 centimes et ${prix % 10} de 1 centime font ${prix} centimes. 1 euro, c'est 100 centimes : ${prix} centimes, c'est `, { f: [prix, 100] }, ' d\'euro. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
