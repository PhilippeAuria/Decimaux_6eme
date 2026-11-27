// Activité « glisse » : le glisse-nombre. Les colonnes (centaines... millièmes) et la virgule restent fixes ;
// la bande des chiffres glisse d'un rang vers la droite (on divise par 10) ou vers la gauche (on multiplie par 10).
// Exercice : { type: 'glisse', chiffres: '235', depart: 0, but: -2, question: [segments avant le nombre], consigne, apres }
//   depart et but : rang du dernier chiffre (0 : unités, -1 : dixièmes, -2 : centièmes, 1 : dizaines...).
'use strict';
(function (D6) {
  const { el, pluriel } = D6.outils;
  const COLONNES = [['C', 'centaines', 2], ['D', 'dizaines', 1], ['U', 'unités', 0], ['d', 'dixièmes', -1], ['c', 'centièmes', -2], ['m', 'millièmes', -3]];
  const L = 64;   // largeur d'une colonne, en pixels (voir app.css)

  // Écriture du nombre : chiffres dont le dernier est au rang p
  function ecrire(chiffres, p) {
    const n = Number(chiffres);
    if (p >= 0) return String(n * 10 ** p);
    return D6.decimaux.decimal(n, 10 ** -p);
  }

  D6.ajouterActivite('glisse', {
    erreurs: { 'glisse-sens': 'Fait glisser les chiffres dans le mauvais sens ou du mauvais nombre de rangs' },

    creer(zone, ex) {
      const s = String(ex.chiffres);
      let p = ex.depart || 0;
      let fini = false;

      const grille = el('div', { class: 'glisse-nombre' });
      COLONNES.forEach(([, nom]) => grille.appendChild(el('div', { class: 'glisse-titre', text: nom })));
      const rail = el('div', { class: 'glisse-rail' });
      const cases = COLONNES.map(([c]) => rail.appendChild(el('div', { class: 'glisse-case' + (c === 'U' ? ' glisse-unites' : '') })));
      const bande = el('div', { class: 'glisse-bande', 'aria-hidden': 'true' }, [...s].map(ch => el('span', { class: 'glisse-chiffre', text: ch })));
      rail.appendChild(bande);
      rail.appendChild(el('span', { class: 'glisse-virgule', text: ',', 'aria-hidden': 'true' }));
      grille.appendChild(rail);
      zone.appendChild(el('div', { class: 'glisse-cadre' }, grille));

      const gauche = el('button', { type: 'button', class: 'btn', text: 'Glisser vers la gauche (× 10)' });
      const droite = el('button', { type: 'button', class: 'btn', text: 'Glisser vers la droite (: 10)' });
      const lecture = el('p', { class: 'lecture-nombre', 'aria-live': 'polite' });
      gauche.addEventListener('click', () => bouger(1));
      droite.addEventListener('click', () => bouger(-1));
      zone.appendChild(el('div', { class: 'ligne-manip' }, [gauche, droite]));
      zone.appendChild(lecture);

      const premierRang = () => p + s.length - 1;           // rang du premier chiffre
      const colonneDe = rang => COLONNES.findIndex(c => c[2] === rang);
      function bouger(sens) {
        if (fini) return;
        const nouveau = p + sens;
        if (colonneDe(nouveau + s.length - 1) < 0 || colonneDe(nouveau) < 0) return;
        p = nouveau;
        dessiner();
      }
      // Zéros des cases vides qui comptent : entre la virgule et les chiffres (0,01), ou après les chiffres (270)
      function zeros() {
        const haut = premierRang(), bas = p;
        COLONNES.forEach(([, , rang], i) => {
          const utile = (haut < 0 && rang <= 0 && rang > haut) || (bas > 0 && rang >= 0 && rang < bas);
          cases[i].textContent = utile ? '0' : '';
          cases[i].classList.toggle('glisse-zero', utile);
        });
      }
      function dessiner() {
        zeros();
        bande.style.left = (colonneDe(premierRang()) * L) + 'px';
        gauche.disabled = fini || colonneDe(premierRang() + 1) < 0;
        droite.disabled = fini || colonneDe(p - 1) < 0;
        lecture.textContent = `Le nombre est maintenant : ${ecrire(s, p)}`;
      }
      dessiner();

      const attendu = ecrire(s, ex.but);
      let saisie = null;
      if (ex.question) {
        zone.appendChild(el('p', { class: 'consigne-reserve', text: 'Écrivez le nombre obtenu avec les étiquettes :' }));
        saisie = D6.decimaux.saisie(zone, attendu, { avant: D6.outils.texte(ex.question), apres: ex.questionFin || '' });
      }

      return {
        verifier() {
          if (p === (ex.depart || 0)) return { vide: true, message: 'Faites glisser la bande des chiffres.' };
          if (p !== ex.but) {
            const ecart = p - ex.but;
            return {
              ok: false, erreur: 'glisse-sens',
              message: ecart > 0 ? `Les chiffres sont trop à gauche, de ${ecart} ${pluriel(ecart, 'rang')}. Diviser par 10, c'est glisser d'un rang vers la droite.`
                : `Les chiffres sont trop à droite, de ${-ecart} ${pluriel(-ecart, 'rang')}. Multiplier par 10, c'est glisser d'un rang vers la gauche.`
            };
          }
          return saisie ? saisie.verifier() : { ok: true };
        },
        aide() {
          return ['Chaque glissement d\'un rang vers la droite divise par 10 : les unités deviennent des dixièmes, les dixièmes des centièmes.'];
        },
        reussite() { fini = true; if (saisie) saisie.bloquer(); dessiner(); return ex.apres || null; },
        solution() {
          p = ex.but;
          fini = true;
          if (saisie) saisie.solution();
          dessiner();
          return ['Le dernier chiffre arrive au rang des ', COLONNES[colonneDe(ex.but)][1], ` : le nombre s'écrit ${attendu}. `].concat(ex.apres || []);
        }
      };
    }
  });
  D6.glisseEcrire = ecrire;
})(window.D6);
