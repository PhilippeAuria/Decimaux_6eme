// Activité « choix » : une question de réflexion (qui a raison ? vrai ou faux ?), avec une figure facultative.
// Exercice : { type: 'choix', figure: { options de D6.bande.figure }, regleDispo, consigne,
//              options: [{ texte, juste, erreur, message }], aide, explication }
// multiple: true : plusieurs réponses peuvent être justes, l'élève les coche toutes.
// figures: [{ options de D6.bande.figure, legende }] : plusieurs figures l'une sous l'autre.
// droite: { options de D6.droite.dessiner } : une droite graduée à la place de la figure.
// La règle (regleDispo) est un outil concret : l'élève peut mesurer avant de répondre.
'use strict';
(function (D6) {
  const { el, vider, texte } = D6.outils;

  D6.ajouterActivite('choix', {
    erreurs: { 'choix-faux': 'Se trompe dans une question de réflexion' },

    creer(zone, ex) {
      const multiple = ex.multiple === true;
      let choisis = [];
      let regle = false;
      const support = el('div', { class: 'support-bande' });

      function dessinerFigure() {
        if (!ex.figure) return;
        vider(support).appendChild(D6.bande.figure(Object.assign({}, ex.figure, { regle })));
      }

      (ex.figures || []).forEach(f => zone.appendChild(el('div', { class: 'support-bande figure-legendee' }, [
        f.legende ? el('p', { class: 'legende-figure' }, texte(f.legende)) : null, D6.bande.figure(f)
      ])));
      if (ex.droite) zone.appendChild(el('div', { class: 'support-bande' }, D6.droite.dessiner(ex.droite)));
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

      const groupe = el('div', {
        class: 'choix', role: multiple ? 'group' : 'radiogroup', 'aria-label': 'Réponses possibles'
      });
      const boutons = ex.options.map((opt, i) => {
        const b = el('button', { type: 'button', class: 'choix-option', role: multiple ? 'checkbox' : 'radio', 'aria-checked': 'false' }, texte(opt.texte));
        b.addEventListener('click', () => {
          if (b.disabled) return;
          if (multiple) choisis = choisis.includes(i) ? choisis.filter(j => j !== i) : choisis.concat([i]);
          else choisis = [i];
          boutons.forEach((x, j) => x.setAttribute('aria-checked', String(choisis.includes(j))));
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

      function verifierMultiple() {
        const faux = choisis.map(i => ex.options[i]).find(o => !o.juste);
        if (faux) {
          return { ok: false, erreur: faux.erreur || 'choix-faux', message: faux.message || 'Une des réponses cochées ne convient pas.' };
        }
        const oubli = ex.options.find((o, i) => o.juste && !choisis.includes(i));
        if (oubli) return { ok: false, erreur: ex.erreurOubli || 'choix-faux', message: ex.messageOubli || 'Il manque des réponses.' };
        return { ok: true };
      }

      return {
        verifier() {
          if (!choisis.length) return { vide: true, message: multiple ? 'Cochez les bonnes réponses.' : 'Choisissez une réponse.' };
          if (multiple) return verifierMultiple();
          const opt = ex.options[choisis[0]];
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
