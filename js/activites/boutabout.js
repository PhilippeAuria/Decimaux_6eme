// Activité « boutabout » : des bandes de même longueur (un nombre à un chiffre après la virgule) mises bout à bout
// sur une droite graduée en dixièmes. L'élève ajoute les bandes une par une, puis écrit le produit.
// Exercice : { type: 'boutabout', a: '0,4', n: 3, dixiemes (vrai : écrire d'abord le nombre de dixièmes), consigne, apres }
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel } = D6.outils;

  D6.ajouterActivite('boutabout', {
    erreurs: {},

    creer(zone, ex) {
      const n = ex.n;
      const k = D6.decimaux.fraction(ex.a)[0] * (10 / D6.decimaux.fraction(ex.a)[1]);   // longueur d'une bande, en dixièmes
      const total = n * k;
      const resultat = D6.decimaux.valeurTexte(0, total, 10);
      const max = Math.floor(total / 10) + 1;
      let pose = 0, fini = false;

      const figure = el('div', { class: 'figure-boutabout' });
      zone.appendChild(figure);
      const ajouter = el('button', { type: 'button', class: 'btn', text: `Ajouter une bande de ${ex.a}` });
      const enlever = el('button', { type: 'button', class: 'btn', text: 'Enlever une bande' });
      ajouter.addEventListener('click', () => { if (!fini && pose < 30 && (pose + 1) * k <= max * 10) { pose += 1; dessiner(); } });
      enlever.addEventListener('click', () => { if (!fini && pose > 0) { pose -= 1; dessiner(); } });
      zone.appendChild(el('div', { class: 'ligne-manip' }, [ajouter, enlever]));
      const compte = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      zone.appendChild(compte);

      function dessiner() {
        const dessin = D6.droite.dessiner({ max, den: 10 });
        const u = (D6.droite.LARGEUR - 2 * D6.droite.MARGE) / (max * 10);
        const x = g => D6.droite.MARGE + g * u;
        for (let i = 0; i < pose; i++) {
          dessin.appendChild(svg('rect', { x: x(i * k), y: D6.droite.Y - 34, width: k * u, height: 24, rx: 4, class: 'bout' + (i % 2 ? ' bout-impair' : '') }));
          if (k * u >= 34) dessin.appendChild(svg('text', { x: x(i * k + k / 2), y: D6.droite.Y - 17, class: 'texte-bout', 'text-anchor': 'middle' }, ex.a));
        }
        dessin.setAttribute('aria-label', `Droite graduée en dixièmes de 0 à ${max}, avec ${pose} ${pluriel(pose, 'bande')} de ${ex.a} bout à bout depuis 0.`);
        vider(figure).appendChild(dessin);
        compte.textContent = `${pose} ${pluriel(pose, 'bande')} de ${ex.a}`;
        ajouter.disabled = fini || (pose + 1) * k > max * 10;
        enlever.disabled = fini || pose === 0;
      }
      dessiner();

      let sDix = null;
      if (ex.dixiemes) {
        zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Comptez les dixièmes, puis écrivez le résultat avec les étiquettes :' }));
        sDix = D6.decimaux.saisie(zone, String(total), { avant: `${n} × ${k} ${pluriel(k, 'dixième')} = `, apres: ' dixièmes' });
      } else zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Écrivez le résultat avec les étiquettes :' }));
      const sRes = D6.decimaux.saisie(zone, resultat, { avant: `${ex.a} × ${n} = ` });
      const u = Math.floor(total / 10), d = total % 10;
      const morceaux = [u ? `${u} ${pluriel(u, 'unité')}` : '', d ? `${d} ${pluriel(d, 'dixième')}` : ''].filter(Boolean).join(' et ');
      const explication = `${n} × ${k} ${pluriel(k, 'dixième')} = ${total} dixièmes${u ? `, c'est ${morceaux}` : ''}.`;

      return {
        verifier() {
          if (pose === 0) return { vide: true, message: `Ajoutez les bandes de ${ex.a}, bout à bout.` };
          if (pose < n) return { vide: true, message: `Il faut ${n} bandes : continuez.` };
          if (pose > n) return { vide: true, message: `Il y a ${pose} bandes, il en faut ${n} : enlevez-en.` };
          if (sDix) {
            const r = sDix.verifier();
            if (r.vide) return r;
            if (!r.ok) return { ok: false, erreur: 'produit-decimal', message: `Une bande mesure ${k} ${pluriel(k, 'dixième')}. Combien de dixièmes font ${n} bandes ? Vous pouvez compter les petites graduations.` };
          }
          const r = sRes.verifier();
          if (r.ok || r.vide) return r;
          return { ok: false, erreur: 'produit-decimal', message: `Regardez sur la droite où s'arrête la dernière bande. ${total} dixièmes, combien cela fait-il d'unités et de dixièmes ?` };
        },
        aide() {
          return [`Chaque bande mesure ${ex.a}, c'est-à-dire ${k} ${pluriel(k, 'dixième')}. Comptez les dixièmes de toutes les bandes : 10 dixièmes font 1 unité.`];
        },
        reussite() { fini = true; if (sDix) sDix.bloquer(); sRes.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          pose = n; fini = true;
          if (sDix) sDix.solution();
          sRes.solution();
          dessiner();
          return [`${n} bandes de ${ex.a} bout à bout. ${explication} ${ex.a} × ${n} = ${resultat}. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
