// Étiquettes à placer dans des emplacements : à la souris (glisser-déposer), au doigt ou au clavier.
// Deux façons de faire, au choix de l'élève : glisser l'étiquette, ou cliquer l'étiquette puis l'emplacement.
// Pour corriger : poser une autre étiquette par-dessus, ou faire glisser l'étiquette hors de sa case (elle revient dans la réserve).
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { el } = D6.outils;
  const SEUIL_GLISSER = 6; // pixels avant de considérer que l'élève fait glisser

  // options : { reserve, emplacements, etiquettes: [{ valeur, contenu: () => Node }], infini, surChange }
  function placement(options) {
    const { reserve, emplacements, infini } = options;
    const contenus = {};
    let choisie = null;
    let bloque = false;
    let ignorerClic = false;

    function changer() { if (options.surChange) options.surChange(); }

    function choisir(etq) {
      if (choisie) choisie.classList.remove('choisie');
      choisie = etq && etq !== choisie ? etq : null;
      if (choisie) choisie.classList.add('choisie');
      emplacements.concat([reserve]).forEach(e => e.classList.toggle('attente', !!choisie));
    }

    function creerEtiquette(valeur) {
      const etq = el('button', { type: 'button', class: 'etiquette', 'data-valeur': valeur }, contenus[valeur]());
      etq.addEventListener('click', ev => {
        ev.stopPropagation();
        if (bloque) return;
        if (ignorerClic) { ignorerClic = false; return; }
        if (choisie && choisie !== etq && etq.parentNode !== reserve) { deplacer(choisie, etq.parentNode); return; }
        choisir(etq);
      });
      etq.addEventListener('pointerdown', ev => commencerGlisser(ev, etq));
      return etq;
    }

    function dansReserve(etq) { return etq.parentNode === reserve; }

    function deplacer(etq, cible) {
      choisir(null);
      if (cible === reserve) {
        if (dansReserve(etq)) return;
        if (infini) etq.remove(); else reserve.appendChild(etq);
        changer();
        return;
      }
      const noeud = infini && dansReserve(etq) ? creerEtiquette(etq.dataset.valeur) : etq;
      const present = cible.querySelector('.etiquette');
      if (present && present !== noeud) {
        if (infini) present.remove(); else reserve.appendChild(present);
      }
      cible.appendChild(noeud);
      changer();
    }

    function cibleSous(x, y) {
      const sous = document.elementsFromPoint(x, y);
      for (const n of sous) {
        const empl = emplacements.find(e => e === n || e.contains(n));
        if (empl) return empl;
        if (n === reserve || reserve.contains(n)) return reserve;
      }
      return null;
    }

    function commencerGlisser(ev, etq) {
      if (bloque || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      const depart = { x: ev.clientX, y: ev.clientY };
      let fantome = null;

      function bouger(e) {
        if (!fantome) {
          if (Math.hypot(e.clientX - depart.x, e.clientY - depart.y) < SEUIL_GLISSER) return;
          fantome = etq.cloneNode(true);
          fantome.classList.add('fantome');
          document.body.appendChild(fantome);
          etq.classList.add('glisse');
        }
        fantome.style.left = (e.clientX - fantome.offsetWidth / 2) + 'px';
        fantome.style.top = (e.clientY - fantome.offsetHeight / 2) + 'px';
        e.preventDefault();
      }

      function finir(e) {
        document.removeEventListener('pointermove', bouger);
        document.removeEventListener('pointerup', finir);
        document.removeEventListener('pointercancel', finir);
        if (!fantome) return;
        fantome.remove();
        etq.classList.remove('glisse');
        ignorerClic = true;
        setTimeout(() => { ignorerClic = false; }, 0);
        const cible = e.type === 'pointerup' ? cibleSous(e.clientX, e.clientY) : null;
        if (cible) deplacer(etq, cible);
        // Une étiquette placée, lâchée hors de toute case : elle retourne dans la réserve (pour corriger une erreur)
        else if (e.type === 'pointerup' && !dansReserve(etq)) deplacer(etq, reserve);
      }

      document.addEventListener('pointermove', bouger, { passive: false });
      document.addEventListener('pointerup', finir);
      document.addEventListener('pointercancel', finir);
    }

    emplacements.concat([reserve]).forEach(cible => {
      cible.addEventListener('click', () => { if (!bloque && choisie) deplacer(choisie, cible); });
    });

    options.etiquettes.forEach(e => {
      contenus[e.valeur] = e.contenu;
      reserve.appendChild(creerEtiquette(e.valeur));
    });

    return {
      valeur(empl) {
        const etq = empl.querySelector('.etiquette');
        return etq ? etq.dataset.valeur : null;
      },
      // Pose une valeur dans un emplacement (pour montrer la solution)
      poser(empl, valeur) {
        const source = [...reserve.querySelectorAll('.etiquette')].find(x => x.dataset.valeur === String(valeur)) ||
          emplacements.map(e => e.querySelector('.etiquette')).find(x => x && x.dataset.valeur === String(valeur));
        if (source) deplacer(source, empl);
      },
      bloquer() { bloque = true; choisir(null); reserve.classList.add('bloque'); }
    };
  }

  D6.placement = placement;
})(window.D6);
