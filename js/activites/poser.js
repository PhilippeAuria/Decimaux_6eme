// Activité « poser » : une addition (ou une soustraction) posée en colonnes.
// Avec aligner: vrai, le second nombre est d'abord mal placé (calé à droite) : l'élève le décale jusqu'à ce que
// les virgules soient l'une sous l'autre. Puis il écrit le résultat chiffre par chiffre, et les retenues s'il veut.
// Exercice : { type: 'poser', a: '3,4', signe: '+' ou '-', b: '1,25', aligner, consigne, apres }
'use strict';
(function (D6) {
  const { el, vider } = D6.outils;
  const TITRES = { 3: 'milliers', 2: 'centaines', 1: 'dizaines', 0: 'unités', '-1': 'dixièmes', '-2': 'centièmes', '-3': 'millièmes' };
  const COURT = { 3: 'M', 2: 'C', 1: 'D', 0: 'U', '-1': 'd', '-2': 'c', '-3': 'm' };

  D6.ajouterActivite('poser', {
    erreurs: {
      'alignement': 'N\'aligne pas les virgules (additionne les dixièmes avec les centièmes)',
      'retenue': 'Oublie un échange (une retenue) dans une addition ou une soustraction',
      'calcul-pose': 'Se trompe dans une opération posée'
    },

    creer(zone, ex) {
      const c = D6.calculs.analyse(ex.a, ex.signe, ex.b);
      const [pa, pb] = c.parts;
      const chiffre = (p, r) => (r >= 0 ? p.e[p.e.length - 1 - r] : p.d[-r - 1]) || null;
      // Décalage du second nombre, en rangs (0 = virgules alignées)
      let s0 = ex.aligner ? pb.d.length - pa.d.length : 0;
      if (ex.aligner && s0 === 0) s0 = 1;
      let s = s0, bouge = false, zeros = false, fini = false;
      const sMin = Math.min(s0, 0) - 1, sMax = Math.max(s0, 0) + 1;
      const haut = c.ne;                                   // rang le plus à gauche du résultat (retenue finale)
      const rMax = Math.max(haut, pa.e.length - 1, pb.e.length - 1 + (ex.aligner ? sMax : 0));
      const rMin = Math.min(-c.nd, -pa.d.length, -pb.d.length + (ex.aligner ? sMin : 0));
      const rangs = [];
      for (let r = rMax; r >= rMin; r--) rangs.push(r);
      const utile = r => r <= haut && r >= -c.nd;

      const casesResultat = {}, casesRetenue = {};
      rangs.filter(utile).forEach(r => {
        casesResultat[r] = el('button', { type: 'button', class: 'emplacement emplacement-chiffre', 'aria-label': `Résultat, ${TITRES[r]}` });
        if (r > -c.nd) casesRetenue[r] = el('button', { type: 'button', class: 'emplacement emplacement-retenue', 'aria-label': `Retenue, ${TITRES[r]}` });
      });

      const table = el('table', { class: 'operation-posee' });
      zone.appendChild(table);
      let gauche = null, droite = null;
      if (ex.aligner) {
        gauche = el('button', { type: 'button', class: 'btn', text: '← Décaler le second nombre' });
        droite = el('button', { type: 'button', class: 'btn', text: 'Décaler le second nombre →' });
        gauche.addEventListener('click', () => { if (!fini && s < sMax) { s += 1; bouge = true; dessiner(); } });
        droite.addEventListener('click', () => { if (!fini && s > sMin) { s -= 1; bouge = true; dessiner(); } });
        zone.appendChild(el('div', { class: 'ligne-manip' }, [gauche, droite]));
      }
      const reserve = el('div', { class: 'reserve', 'aria-label': 'Chiffres' });
      zone.appendChild(el('p', { class: 'consigne-reserve', text: c.moins ? 'Écrivez le résultat sous le trait, un chiffre par colonne. Les petites cases du haut servent à noter ce que vous cassez.' : 'Écrivez le résultat sous le trait, un chiffre par colonne. Les petites cases du haut servent aux retenues.' }));
      zone.appendChild(reserve);
      const place = D6.placement({ reserve, emplacements: Object.values(casesResultat).concat(Object.values(casesRetenue)), infini: true, etiquettes: '0123456789'.split('').map(v => ({ valeur: v, contenu: () => v })) });

      // Une ligne du tableau : cellule du signe, puis une cellule par rang, la virgule après les unités
      function ligne(classe, signe, contenu, virgule) {
        const tr = el('tr', { class: classe }, [el('td', { class: 'pose-signe', text: signe })]);
        rangs.forEach(r => {
          tr.appendChild(el('td', { class: 'pose-chiffre' + (utile(r) ? ' rang-' + TITRES[r] : '') }, contenu(r)));
          if (r === 0) tr.appendChild(el('td', { class: 'pose-virgule', text: virgule ? ',' : '' }));
        });
        return tr;
      }
      const cellule = (texte, gris) => el('span', { class: gris ? 'chiffre-ajoute' : '', text: texte });

      function dessiner() {
        const aligne = s === 0;
        const entete = ligne('pose-entete', '', r => (utile(r) ? el('span', { class: 'titre-colonne rang-' + TITRES[r], text: COURT[r] }) : null), false);
        const lRet = ligne('pose-retenues', '', r => casesRetenue[r] || null, false);
        const lA = ligne('pose-nombre', '', r => {
          const ch = chiffre(pa, r);
          if (ch !== null) return cellule(ch);
          return zeros && r < 0 && r >= -c.nd ? cellule('0', true) : null;
        }, pa.d.length > 0 || (zeros && c.nd > 0));
        const lB = ligne('pose-nombre', c.signe, r => {
          const ch = chiffre(pb, r - s);
          // Virgule du second nombre quand elle n'est pas dans la colonne des virgules : collée à son chiffre des unités
          if (ch !== null) return cellule(ch + (!aligne && r - s === 0 && pb.d.length ? ',' : ''));
          return zeros && aligne && r < 0 && r >= -c.nd ? cellule('0', true) : null;
        }, aligne && (pb.d.length > 0 || (zeros && c.nd > 0)));
        const lR = ligne('pose-resultat', '', r => casesResultat[r] || null, c.nd > 0);
        vider(table).appendChild(el('tbody', {}, [entete, lRet, lA, lB, lR]));
        if (gauche) { gauche.disabled = fini || s >= sMax; droite.disabled = fini || s <= sMin; }
      }
      dessiner();

      const attendus = String(c.R).padStart(c.ne + c.nd + 1, '0').split('').reverse();   // attendus[i] : rang i - nd
      const chiffreAttendu = r => attendus[r + c.nd];

      function lire() {
        const valeurs = rangs.filter(utile).map(r => place.valeur(casesResultat[r]));
        const debut = valeurs.findIndex(v => v !== null);
        if (debut < 0) return null;
        const unites = rangs.filter(utile).indexOf(0);
        if (debut > unites || valeurs.slice(debut).some(v => v === null)) return undefined;
        return Number(valeurs.slice(debut).join(''));
      }

      return {
        verifier() {
          if (ex.aligner && s !== 0) {
            if (!bouge) return { vide: true, message: 'Décalez d\'abord le second nombre : les virgules doivent être l\'une sous l\'autre.' };
            return { ok: false, erreur: 'alignement', message: 'Les virgules ne sont pas l\'une sous l\'autre : les unités vont sous les unités, les dixièmes sous les dixièmes.' };
          }
          const v = lire();
          if (v === null || v === undefined) return { vide: true, message: 'Complétez le résultat : un chiffre dans chaque colonne, des unités jusqu\'à la droite.' };
          if (v === c.R) return { ok: true };
          if (v === c.sansEchange()) return { ok: false, erreur: 'retenue', message: c.moins ? D6.calculs.MESSAGE_RETENUE.moins : D6.calculs.MESSAGE_RETENUE.plus };
          const faux = rangs.filter(utile).reverse().find(r => place.valeur(casesResultat[r]) !== chiffreAttendu(r) && !(r > 0 && place.valeur(casesResultat[r]) === null && chiffreAttendu(r) === '0'));
          return { ok: false, erreur: 'calcul-pose', message: faux === undefined ? 'Vérifiez chaque colonne, sans oublier les retenues.' : `Vérifiez la colonne des ${TITRES[faux]}, sans oublier la retenue.` };
        },
        aide() {
          zeros = true;
          dessiner();
          return [`${c.nd ? 'J\'ai complété avec des zéros gris : les deux nombres ont maintenant autant de chiffres après la virgule. ' : ''}Calculez colonne par colonne en commençant par la droite. ${c.moins ? 'Quand le chiffre du haut est trop petit, on casse 1 de la colonne de gauche en 10.' : 'Quand une colonne fait 10 ou plus, écrivez la retenue 1 en haut de la colonne de gauche.'}`];
        },
        reussite() { fini = true; place.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          s = 0; zeros = true; fini = true;
          const premier = rangs.filter(utile).find(r => r <= 0 || chiffreAttendu(r) !== '0');
          rangs.filter(utile).forEach(r => { if (r <= premier) place.poser(casesResultat[r], chiffreAttendu(r)); });
          c.retenues.forEach((x, i) => { const r = i - c.nd; if (x && casesRetenue[r] && !c.moins) place.poser(casesRetenue[r], '1'); });
          place.bloquer();
          dessiner();
          const d = c.detail().join(' ; ');
          return [`Virgule sous virgule. ${d[0].toUpperCase()}${d.slice(1)}. ${ex.a} ${c.signe} ${ex.b} = ${c.attendu}. `].concat(ex.apres || []);
        }
      };
    }
  });
})(window.D6);
