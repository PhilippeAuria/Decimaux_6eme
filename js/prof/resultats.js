// Onglet « Résultats » : bilan de toutes les séances, détail d'un élève, exports CSV.
'use strict';
(function (D6) {
  const { el, vider } = D6.outils;
  const E = D6.espace;

  function ouvrir(conteneur) {
    let donnees = null;
    const zone = el('div');
    const message = el('p', { class: 'alerte', 'aria-live': 'polite' });
    vider(conteneur).appendChild(el('section', { class: 'ecran' }, [el('h1', { tabindex: '-1', text: 'Résultats' }), message, zone]));

    function filtres() {
      const nomClasse = id => (donnees.config.classes.find(c => c.id === id) || {}).nom || '';
      const eleves = E.trierEleves(donnees.eleves.filter(e => !E.filtre.classeId || e.classeId === E.filtre.classeId));
      return { eleves, nomFiltre: E.filtre.classeId ? nomClasse(E.filtre.classeId) : '' };
    }

    function tableau() {
      const { eleves, nomFiltre } = filtres();
      const seances = D6.seancesDisponibles();
      const entete = el('tr', {}, [el('th', { scope: 'col', text: 'Élève' }), el('th', { scope: 'col', text: 'Classe' }), el('th', { scope: 'col', text: 'Code' })]
        .concat(seances.map(x => el('th', { scope: 'col', text: x.seance.titre }))));
      const lignes = eleves.map(e => el('tr', {}, [
        el('th', { scope: 'row' }, E.bouton(E.nomComplet(e), () => detail(e.id), 'btn-lien')),
        el('td', { text: e.classe }),
        el('td', { text: e.code })
      ].concat(seances.map(x => {
        const r = e.resultats[x.seance.id];
        return el('td', {}, r ? [E.etoiles(r.meilleur), el('span', { class: 'muet', text: ` ${r.essais} essai${r.essais > 1 ? 's' : ''}` })]
          : el('span', { class: 'muet', text: 'pas faite' }));
      }))));
      vider(zone).append(
        el('div', { class: 'ligne-filtre' }, [el('label', { text: 'Classe : ' }), E.selectClasse(donnees.config.classes, tableau)]),
        eleves.length
          ? el('div', { class: 'tableau-defile' }, el('table', { class: 'tableau-prof' }, [el('thead', {}, entete), el('tbody', {}, lignes)]))
          : el('p', { class: 'muet', text: 'Aucun élève pour le moment.' }),
        el('h2', { text: 'Exporter pour un tableur' }),
        el('p', { class: 'muet', text: `Un seul fichier pour ${nomFiltre ? 'la classe ' + nomFiltre : 'toutes les classes'}. Il s'ouvre dans Excel ou LibreOffice.` }),
        el('div', { class: 'actions actions-gauche' }, [
          E.bouton('Synthèse : une ligne par élève', () => D6.exports.telecharger(D6.exports.nomFichier('synthese', nomFiltre), D6.exports.synthese(eleves)), 'btn-primaire'),
          E.bouton('Détail : une ligne par séance faite', () => D6.exports.telecharger(D6.exports.nomFichier('detail', nomFiltre), D6.exports.detail(eleves, donnees.historique)))
        ])
      );
    }

    function detail(id) {
      const e = donnees.eleves.find(x => x.id === id);
      if (!e) { tableau(); return; }
      const lignes = donnees.historique.filter(h => h.eleveId === id).sort((a, b) => String(b.date).localeCompare(String(a.date)));
      vider(zone).append(
        el('h2', { text: `${e.prenom} ${e.nom} · ${e.classe} · code ${e.code}` }),
        lignes.length
          ? el('div', { class: 'tableau-defile' }, el('table', { class: 'tableau-prof' }, [
            el('thead', {}, el('tr', {}, ['Date', 'Séance', 'Étoiles', 'Réussis du premier coup', 'Durée', 'Erreurs principales'].map(t => el('th', { scope: 'col', text: t })))),
            el('tbody', {}, lignes.map(h => el('tr', {}, [
              el('td', { text: new Date(h.date).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) }),
              el('td', { text: h.seanceTitre }),
              el('td', {}, E.etoiles(h.etoiles)),
              el('td', { text: `${h.reussisPremierCoup} sur ${h.nbExercices}` }),
              el('td', { text: Math.max(1, Math.round(h.duree / 60)) + ' min' }),
              el('td', { text: D6.exports.erreursEnClair(h.erreurs) || 'aucune' })
            ])))
          ]))
          : el('p', { class: 'muet', text: 'Aucune séance terminée pour le moment.' }),
        el('div', { class: 'actions actions-gauche' }, [
          E.bouton('Retour au tableau', tableau, 'btn-primaire'),
          E.bouton('Supprimer cet élève', async () => {
            if (!window.confirm(`Supprimer ${e.prenom} ${e.nom} et tous ses résultats ? Cette action est définitive.`)) return;
            try { await E.api('POST', 'api/prof/eleves/supprimer', { id }); await charger(); } catch (err) { message.textContent = err.message; }
          }, 'btn-danger')
        ])
      );
    }

    async function charger() {
      try {
        donnees = await E.api('GET', 'api/prof/resultats');
        message.textContent = '';
        tableau();
      } catch (e) { message.textContent = e.message; }
    }

    charger();
    return { fermer: () => {} };
  }

  D6.resultatsProf = { ouvrir };
})(window.D6);
