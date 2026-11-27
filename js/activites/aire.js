// Activité « aire » : le produit de deux nombres décimaux vu comme l'aire d'un rectangle tracé sur le grand carré.
// Le grand carré mesure 1 de côté ; un petit carré mesure 0,1 de côté, c'est un centième du grand carré.
// L'élève trace le rectangle (clic sur la case du coin, ou boutons), puis compte les petits carrés et écrit le produit.
// Exercice : { type: 'aire', a: '0,3' (largeur), b: '0,4' (hauteur), compter (vrai : écrire d'abord le nombre de
//   petits carrés), consigne, apres }. a et b ont un chiffre après la virgule ; a < 3, b < 1.
'use strict';
(function (D6) {
  const { el, svg, vider, pluriel } = D6.outils;
  const C = 24, ML = 30, MH = 12, MB = 26;
  const dix = k => D6.decimaux.valeurTexte(0, k, 10);
  const dixiemes = t => { const [n, d] = D6.decimaux.fraction(t); return n * (10 / d); };

  D6.ajouterActivite('aire', {
    erreurs: {},

    creer(zone, ex) {
      const p = dixiemes(ex.a), q = dixiemes(ex.b), N = p * q;
      const resultat = D6.decimaux.valeurTexte(0, N, 100);
      const nx = Math.max(1, Math.ceil(p / 10)), ny = Math.max(1, Math.ceil(q / 10));
      const cols = 10 * nx, lignes = 10 * ny;
      let L = 0, H = 0, fini = false;

      const support = el('div', { class: 'support-aire' + (nx > 1 ? ' support-aire-large' : '') });
      zone.appendChild(support);
      const info = el('p', { class: 'info-manip', 'aria-live': 'polite' });
      const bouton = (texte, action) => {
        const b = el('button', { type: 'button', class: 'btn btn-discret', text: texte });
        b.addEventListener('click', () => { if (!fini) { action(); dessiner(); } });
        return b;
      };
      const boutons = [
        bouton('Plus large', () => { L = Math.min(cols, L + 1); if (!H) H = 1; }),
        bouton('Moins large', () => { L = Math.max(0, L - 1); }),
        bouton('Plus haut', () => { H = Math.min(lignes, H + 1); if (!L) L = 1; }),
        bouton('Moins haut', () => { H = Math.max(0, H - 1); })
      ];
      zone.appendChild(el('div', { class: 'ligne-manip' }, boutons));
      zone.appendChild(el('div', { class: 'ligne-manip' }, [info]));

      function dessiner() {
        const largeur = ML + cols * C + 12, hauteur = MH + lignes * C + MB;
        const y = r => MH + (lignes - 1 - r) * C;
        const racine = svg('svg', { viewBox: `0 0 ${largeur} ${hauteur}`, class: 'figure-aire' + (fini ? '' : ' peignable'), role: 'img',
          'aria-label': `${nx > 1 ? `${nx} grands carrés côte à côte` : 'Un grand carré'} de côté 1, partagé en petits carrés de côté 0,1. Rectangle tracé : ${dix(L)} sur ${dix(H)}.` });
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < lignes; r++) {
            racine.appendChild(svg('rect', { x: ML + c * C, y: y(r), width: C, height: C, class: 'case' + (c < L && r < H ? ' coloriee' : ''), 'data-c': c, 'data-r': r }));
          }
        }
        for (let c = 1; c < cols; c++) racine.appendChild(svg('line', { x1: ML + c * C, x2: ML + c * C, y1: MH, y2: MH + lignes * C, class: c % 10 ? 'trait-fin' : 'trait-unite' }));
        for (let r = 1; r < lignes; r++) racine.appendChild(svg('line', { x1: ML, x2: ML + cols * C, y1: MH + r * C, y2: MH + r * C, class: r % 10 ? 'trait-fin' : 'trait-unite' }));
        racine.appendChild(svg('rect', { x: ML, y: MH, width: cols * C, height: lignes * C, class: 'contour' }));
        if (L && H) racine.appendChild(svg('rect', { x: ML, y: MH + (lignes - H) * C, width: L * C, height: H * C, class: 'rect-produit' }));
        for (let k = 0; k <= nx; k++) racine.appendChild(svg('text', { x: ML + k * 10 * C, y: MH + lignes * C + 19, class: 'texte-axe', 'text-anchor': 'middle' }, String(k)));
        for (let k = 1; k <= ny; k++) racine.appendChild(svg('text', { x: ML - 8, y: MH + (lignes - k * 10) * C + 6, class: 'texte-axe', 'text-anchor': 'end' }, String(k)));
        vider(support).appendChild(racine);
        info.textContent = L && H ? `Rectangle de largeur ${dix(L)} et de hauteur ${dix(H)}` : 'Aucun rectangle tracé';
        boutons.forEach(b => { b.disabled = fini; });
      }
      support.addEventListener('click', ev => {
        const n = ev.target;
        if (fini || !n.dataset || n.dataset.c === undefined) return;
        L = Number(n.dataset.c) + 1; H = Number(n.dataset.r) + 1;
        dessiner();
      });
      dessiner();

      let sNb = null;
      if (ex.compter) {
        zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Comptez les petits carrés du rectangle, puis écrivez le produit :' }));
        sNb = D6.decimaux.saisie(zone, String(N), { avant: `${p} × ${q} = `, apres: ' petits carrés' });
      } else zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Écrivez le produit avec les étiquettes :' }));
      const sRes = D6.decimaux.saisie(zone, resultat, { avant: `${ex.a} × ${ex.b} = ` });
      const explication = `Le rectangle a ${p} colonnes et ${q} ${pluriel(q, 'ligne')} de petits carrés : ${p} × ${q} = ${N} petits carrés. Un petit carré est un centième du grand carré, donc ${ex.a} × ${ex.b} = ${N} centièmes = ${resultat}.`;

      return {
        verifier() {
          if (!L || !H) return { vide: true, message: `Tracez le rectangle : cliquez sur la case qui fait le coin en haut à droite, ou utilisez les boutons.` };
          const bon = (L === p && H === q) || (L === q && H === p && q <= cols && p <= lignes);
          if (!bon) return { vide: true, message: `Votre rectangle mesure ${dix(L)} sur ${dix(H)}. Il doit mesurer ${ex.a} sur ${ex.b} : un petit carré mesure 0,1 de côté.` };
          if (sNb) {
            const r = sNb.verifier();
            if (r.vide) return r;
            if (!r.ok) return { ok: false, erreur: 'compte-carres', message: `Comptez les petits carrés coloriés : ${p} colonnes de ${q} petits carrés.` };
          }
          const r = sRes.verifier();
          if (r.ok || r.vide) return r;
          return { ok: false, erreur: 'virgule-produit', message: `${N} petits carrés, ce sont ${N} centièmes du grand carré. Comment s'écrivent ${N} centièmes avec une virgule ?` };
        },
        aide() {
          return [`Le grand carré mesure 1 de côté et son aire est 1. Il est partagé en 100 petits carrés : chacun mesure 0,1 de côté et représente un centième. L'aire du rectangle, c'est ${ex.a} × ${ex.b}.`];
        },
        reussite() { fini = true; if (sNb) sNb.bloquer(); sRes.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          L = p; H = q; fini = true;
          if (sNb) sNb.solution();
          sRes.solution();
          dessiner();
          return [explication + ' '].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
