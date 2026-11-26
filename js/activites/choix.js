// Activité « choix » : une question de réflexion (qui a raison ? vrai ou faux ?), avec une figure facultative.
// Exercice : { type: 'choix', figure: { options de D6.bande.dessiner }, regleDispo, consigne,
//              options: [{ texte, juste, erreur, message }], aide, explication }
// La règle (regleDispo) est un outil concret : l'élève peut mesurer avant de répondre.
'use strict';
(function (D6) {
  const { el, vider, texte } = D6.outils;

  D6.ajouterActivite('choix', {
    erreurs: { 'choix-faux': 'Se trompe dans une question de réflexion' },

    creer(zone, ex) {
      let choisi = null;
      let regle = false;
      const support = el('div', { class: 'support-bande' });

      function dessinerFigure() {
        if (!ex.figure) return;
        vider(support).appendChild(D6.bande.dessiner(Object.assign({}, ex.figure, { regle })));
      }

      if (ex.figure) {
        zone.appendChild(support);
        dessinerFigure();
        if (ex.regleDispo) {
          const bouton = el('button', { type: 'button', class: 'btn btn-discret', 'aria-pressed': 'false', text: 'Prendre la règle' });
          bouton.addEventListener('click', () => {
            regle = !regle;
            bouton.setAttribute('aria-pressed', String(regle));
            bouton.textContent = regle ? 'Ranger la règle' : 'Prendre la règle';
            dessinerFigure();
          });
          zone.appendChild(el('div', { class: 'ligne-manip' }, [bouton]));
        }
      }

      const groupe = el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Réponses possibles' });
      const boutons = ex.options.map((opt, i) => {
        const b = el('button', { type: 'button', class: 'choix-option', role: 'radio', 'aria-checked': 'false' }, texte(opt.texte));
        b.addEventListener('click', () => {
          if (b.disabled) return;
          choisi = i;
          boutons.forEach((x, j) => x.setAttribute('aria-checked', String(j === i)));
        });
        return b;
      });
      boutons.forEach(b => groupe.appendChild(b));
      zone.appendChild(groupe);

      function bloquer(marquer) {
        boutons.forEach((b, j) => {
          b.disabled = true;
          if (marquer && ex.options[j].juste) b.classList.add('juste');
        });
      }

      return {
        verifier() {
          if (choisi === null) return { vide: true, message: 'Choisissez une réponse.' };
          const opt = ex.options[choisi];
          if (opt.juste) return { ok: true };
          return { ok: false, erreur: opt.erreur || 'choix-faux', message: opt.message || 'Ce n\'est pas la bonne réponse. Regardez encore la figure.' };
        },
        aide() {
          if (ex.regleDispo && !regle) { regle = true; dessinerFigure(); }
          return ex.aide || null;
        },
        reussite() { bloquer(true); return ex.explication || null; },
        solution() { bloquer(true); if (ex.regleDispo) { regle = true; dessinerFigure(); } return ex.explication || null; }
      };
    }
  });
})(window.D6);
