// Activité « assembler » : des morceaux tous égaux (par exemple des tiers de ruban) sont rangés bout à bout
// sur des rubans entiers, puis l'élève dit combien de rubans entiers il remplit et combien de morceaux restent.
// Exercice : { type: 'assembler', parts (morceaux dans une unité), morceaux, unites (unités vides affichées),
//              objet ('ruban' par défaut), nomUnite ('ruban'), nomUnites ('rubans'), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel, melanger, enLettres, nomFraction } = D6.outils;
  const HAUTEURS = { ruban: 44, bande: 64, chocolat: 84 }; // les mêmes que dans bande.js

  D6.ajouterActivite('assembler', {
    erreurs: {
      'partie-entiere': 'Se trompe dans le nombre d\'unités entières',
      'reste-faux': 'Se trompe dans ce qui reste après les unités entières'
    },

    creer(zone, ex) {
      const n = ex.parts;
      const objet = ex.objet || 'ruban';
      const nomUnite = ex.nomUnite || 'ruban';
      const nomUnites = ex.nomUnites || nomUnite + 's';
      const unites = ex.unites || Math.ceil(ex.morceaux / n) + 1;
      const entieres = Math.floor(ex.morceaux / n);
      const reste = ex.morceaux % n;
      let poses = 0;
      let fini = false;

      const support = el('div', { class: 'support-bande assemblage' });
      const tas = el('div', { class: 'tas-morceaux', 'aria-label': 'Morceaux à ranger' });
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const reprendre = el('button', { type: 'button', class: 'btn btn-discret', text: 'Reprendre un morceau' });
      reprendre.addEventListener('click', () => { if (!fini && poses > 0) { poses -= 1; dessiner(); } });

      zone.appendChild(el('p', { class: 'consigne-reserve', text: `Cliquez sur un morceau pour le poser au bout des autres :` }));
      zone.appendChild(tas);
      zone.appendChild(support);
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info, reprendre]));

      // Un morceau a la même taille qu'une part de la figure (largeur utile 572 sur 600, voir bande.js)
      const LARGEUR_MORCEAU = () => 572 / n;
      function dessinMorceau() {
        const w = LARGEUR_MORCEAU();
        const h = HAUTEURS[objet] || 64;
        return svg('svg', { viewBox: `0 0 ${w + 8} ${h + 20}`, class: 'bande obj-' + objet, 'aria-hidden': 'true' },
          svg('rect', { x: 4, y: 10, width: w, height: h, rx: 4, class: 'part coloriee' }));
      }

      function poser() { if (!fini && poses < ex.morceaux) { poses += 1; dessiner(); } }

      function dessiner() {
        vider(tas);
        for (let i = poses; i < ex.morceaux; i++) {
          const b = el('button', { type: 'button', class: 'morceau', 'aria-label': `Poser un morceau : ${nomFraction(1, n)} de ${nomUnite}` }, dessinMorceau());
          b.style.width = `${(LARGEUR_MORCEAU() + 8) / 6}%`;
          b.disabled = fini;
          b.addEventListener('click', poser);
          tas.appendChild(b);
        }
        if (poses === ex.morceaux) tas.appendChild(el('p', { class: 'muet', text: 'Tous les morceaux sont rangés.' }));
        vider(support).appendChild(D6.bande.figure({
          parts: n, unites, objet, colories: Array.from({ length: poses }, (_, i) => i),
          surClicPart: null
        }));
        info.textContent = `${poses} ${pluriel(poses, 'morceau posé', 'morceaux posés')} sur ${ex.morceaux}`;
        reprendre.disabled = fini || poses === 0;
      }
      dessiner();

      // Phrase à compléter
      const eEntieres = el('button', { type: 'button', class: 'emplacement', 'aria-label': `nombre de ${nomUnites} entiers` });
      const eReste = el('button', { type: 'button', class: 'emplacement', 'aria-label': 'nombre de morceaux qui restent' });
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Nombres à placer' });
      zone.appendChild(el('p', { class: 'phrase-trous' }, [
        'On remplit ', eEntieres, ` ${nomUnites} entiers et il reste `, eReste, ' morceau(x).'
      ]));
      zone.appendChild(reserve);
      const valeurs = new Set([entieres, reste, entieres + 1, ex.morceaux, n].filter(v => v >= 0));
      const place = D6.placement({
        reserve, emplacements: [eEntieres, eReste], infini: true,
        etiquettes: melanger([...valeurs]).map(v => ({ valeur: String(v), contenu: () => String(v) }))
      });
      const val = e => { const v = place.valeur(e); return v === null ? null : Number(v); };

      function finir() { fini = true; place.bloquer(); dessiner(); }

      return {
        verifier() {
          if (poses < ex.morceaux) return { vide: true, message: `Rangez d'abord tous les morceaux sur les ${nomUnites}.` };
          if (val(eEntieres) === null || val(eReste) === null) return { vide: true, message: 'Complétez les deux cases de la phrase.' };
          if (val(eEntieres) !== entieres) {
            return { ok: false, erreur: 'partie-entiere', message: `Comptez les ${nomUnites} qui sont remplis jusqu'au bout.` };
          }
          if (val(eReste) !== reste) {
            return { ok: false, erreur: 'reste-faux', message: `Comptez les morceaux posés sur le ${nomUnite} qui n'est pas complet.` };
          }
          return { ok: true };
        },
        aide() {
          return [`Il faut ${enLettres(n)} morceaux pour remplir un ${nomUnite} entier. `,
            `Regardez combien de ${nomUnites} sont complets, puis ce qu'il y a sur le suivant.`];
        },
        reussite() { finir(); return ex.apres || null; },
        solution() {
          poses = ex.morceaux;
          place.poser(eEntieres, entieres);
          place.poser(eReste, reste);
          finir();
          return [`Avec ${enLettres(ex.morceaux)} morceaux, on remplit ${enLettres(entieres)} ${pluriel(entieres, nomUnite + ' entier', nomUnites + ' entiers')}`,
            reste ? ` et il reste ${enLettres(reste)} ${pluriel(reste, 'morceau', 'morceaux')}. ` : '. '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
