// Onglet « Résultats » : un tableau par module (taux de réussite en couleur), la fiche d'un élève, les erreurs à
// retravailler en classe, et le classeur Excel.
'use strict';
(function (D6) {
  const { el, vider } = D6.outils;
  const E = D6.espace;
  const B = D6.bilans;

  // Une case colorée : le taux (et les étoiles en petit), ou « pas faite »
  function caseTaux(r) {
    if (!r) return el('td', { class: 'case-taux taux-vide', title: 'Pas faite' }, [el('span', { class: 'muet', 'aria-hidden': 'true', text: '·' }), el('span', { class: 'sr-only', text: 'pas faite' })]);
    return el('td', { class: 'case-taux taux-' + B.niveau(r.meilleur) }, [
      el('span', { class: 'taux-valeur', text: B.pourcent(r.meilleur) }),
      el('span', { class: 'taux-details' }, [E.etoiles(r.etoiles), r.nb > 1 ? ` ${r.nb} essais` : ''])
    ]);
  }
  const caseMoyenne = t => el('td', { class: 'case-taux case-moyenne taux-' + B.niveau(t), text: t === null ? '·' : B.pourcent(t) });

  function legende() {
    return el('p', { class: 'legende-taux' }, [
      'Réussite du premier coup, meilleur essai : ',
      el('span', { class: 'puce taux-haut', text: '80 % ou plus' }), ' ',
      el('span', { class: 'puce taux-moyen', text: 'de 50 à 79 %' }), ' ',
      el('span', { class: 'puce taux-bas', text: 'moins de 50 %' }), ' · : séance pas faite.'
    ]);
  }

  function ouvrir(conteneur) {
    let donnees = null, parEleve = null;
    let moduleChoisi = null;
    const zone = el('div');
    const message = el('p', { class: 'alerte', 'aria-live': 'polite' });
    vider(conteneur).appendChild(el('section', { class: 'ecran' }, [el('h1', { tabindex: '-1', text: 'Résultats' }), message, zone]));

    function filtres() {
      const nomClasse = id => (donnees.config.classes.find(c => c.id === id) || {}).nom || '';
      const eleves = E.trierEleves(donnees.eleves.filter(e => !E.filtre.classeId || e.classeId === E.filtre.classeId));
      return { eleves, nomFiltre: E.filtre.classeId ? nomClasse(E.filtre.classeId) : '' };
    }
    const resumeDe = (eleveId, seanceId) => B.resume((parEleve.get(eleveId) || new Map()).get(seanceId));

    function choixModule(groupes) {
      return el('div', { class: 'onglets choix-module', role: 'group', 'aria-label': 'Module affiché' }, groupes.map(g => {
        const b = E.bouton(`${g.numero}. ${g.module.titre}`, () => { moduleChoisi = g.module.id; tableau(); }, 'onglet', { 'aria-pressed': String(g.module.id === moduleChoisi) });
        return b;
      }));
    }

    function tableau() {
      const { eleves, nomFiltre } = filtres();
      const groupes = B.modules();
      if (!moduleChoisi) {
        // Par défaut : le dernier module où un élève a travaillé
        const recent = donnees.historique.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
        const trouve = recent && groupes.find(g => g.seances.some(s => s.seance.id === recent.seanceId));
        moduleChoisi = (trouve || groupes[0]).module.id;
      }
      const g = groupes.find(x => x.module.id === moduleChoisi) || groupes[0];

      const entete = el('tr', {}, [el('th', { scope: 'col', text: 'Élève' })]
        .concat(g.seances.map(s => el('th', { scope: 'col', class: 'th-seance', title: s.seance.titre }, [el('span', { class: 'code-seance', text: s.code }), ' ' + s.seance.titre])))
        .concat([el('th', { scope: 'col', class: 'th-moyenne', text: 'Module' })]));
      const lignes = eleves.map(e => {
        const resumes = g.seances.map(s => resumeDe(e.id, s.seance.id));
        return el('tr', {}, [el('th', { scope: 'row' }, [E.bouton(E.nomComplet(e), () => fiche(e.id), 'btn-lien'), el('span', { class: 'muet classe-ligne', text: ' ' + e.classe })])]
          .concat(resumes.map(caseTaux))
          .concat([caseMoyenne(B.moyenne(resumes.map(r => r && r.meilleur)))]));
      });
      const parSeance = g.seances.map(s => eleves.map(e => resumeDe(e.id, s.seance.id)).filter(Boolean));
      const piedClasse = el('tr', { class: 'ligne-classe-moyenne' }, [el('th', { scope: 'row', text: 'Moyenne' })]
        .concat(parSeance.map(rs => {
          const td = caseMoyenne(B.moyenne(rs.map(r => r.meilleur)));
          if (rs.length) td.appendChild(el('span', { class: 'taux-details', text: `${rs.length} ${rs.length > 1 ? 'élèves' : 'élève'}` }));
          return td;
        }))
        .concat([caseMoyenne(B.moyenne(parSeance.flat().map(r => r.meilleur)))]));

      vider(zone).append(
        el('div', { class: 'ligne-filtre' }, [el('label', { text: 'Classe : ' }), E.selectClasse(donnees.config.classes, tableau)]),
        choixModule(groupes),
        legende(),
        eleves.length
          ? el('div', { class: 'tableau-defile' }, el('table', { class: 'tableau-prof tableau-taux' }, [el('thead', {}, entete), el('tbody', {}, lignes), el('tfoot', {}, piedClasse)]))
          : el('p', { class: 'muet', text: 'Aucun élève pour le moment.' }),
        aRetravailler(eleves, g),
        el('h2', { text: 'Télécharger les résultats' }),
        el('p', { class: 'muet', text: `Un classeur Excel pour ${nomFiltre ? 'la classe ' + nomFiltre : 'toutes les classes'} (il s'ouvre aussi dans LibreOffice), avec cinq onglets : la synthèse par élève, le bilan par séance, chaque séance faite, chaque exercice, et les erreurs de chaque élève.` }),
        el('div', { class: 'actions actions-gauche' }, [
          E.bouton('Télécharger le classeur Excel', () => D6.exports.telecharger(D6.exports.nomFichier(nomFiltre), D6.exports.classeur(eleves, donnees.historique)), 'btn-primaire')
        ])
      );
    }

    // Les erreurs les plus répandues dans le module affiché, avec les élèves concernés
    function aRetravailler(eleves, g) {
      const ids = new Set(eleves.map(e => e.id)), seances = new Set(g.seances.map(s => s.seance.id));
      const top = B.erreursFrequentes(donnees.historique.filter(h => ids.has(h.eleveId) && seances.has(h.seanceId)), 6);
      const nom = id => { const e = eleves.find(x => x.id === id); return e ? E.nomComplet(e) : ''; };
      return el('div', { class: 'bloc-retravailler' }, [
        el('h2', { text: 'À retravailler en classe' }),
        top.length
          ? el('ul', { class: 'liste-retravailler' }, top.map(x => el('li', {}, [
            el('details', {}, [
              el('summary', {}, [el('span', { class: 'retravailler-erreur', text: D6.libelleErreur(x.type) }),
                el('span', { class: 'retravailler-nombre', text: `${x.eleves.size} ${x.eleves.size > 1 ? 'élèves' : 'élève'} · ${x.n} fois` })]),
              el('p', { class: 'muet', text: [...x.eleves].map(nom).filter(Boolean).sort((a, b) => a.localeCompare(b, 'fr')).join(', ') })
            ])
          ])))
          : el('p', { class: 'muet', text: 'Aucune erreur enregistrée dans ce module pour le moment.' })
      ]);
    }

    function chiffre(libelle, valeur) {
      return el('div', { class: 'chiffre' }, [el('span', { class: 'chiffre-libelle', text: libelle }), el('span', { class: 'chiffre-valeur', text: valeur })]);
    }

    function fiche(id) {
      const e = donnees.eleves.find(x => x.id === id);
      if (!e) { tableau(); return; }
      const essais = parEleve.get(id) || new Map();
      const groupes = B.modules();
      const resumes = groupes.flatMap(g => g.seances.map(s => ({ g, s, r: B.resume(essais.get(s.seance.id)) }))).filter(x => x.r);
      const toutes = [...essais.values()].flat();
      const duree = toutes.reduce((t, l) => t + (l.duree || 0), 0);
      const top = B.erreursFrequentes(toutes, 6);

      vider(zone).append(
        el('h2', { text: `${e.prenom} ${e.nom} · ${e.classe} · code ${e.code}` }),
        el('div', { class: 'chiffres' }, [
          chiffre('Séances faites', String(resumes.length)),
          chiffre('Réussite moyenne', B.pourcent(B.moyenne(resumes.map(x => x.r.meilleur))) || '·'),
          chiffre('Étoiles', String(resumes.reduce((t, x) => t + x.r.etoiles, 0))),
          chiffre('Temps de travail', `${B.minutes(duree)} min`)
        ]),
        resumes.length
          ? el('div', { class: 'tableau-defile' }, el('table', { class: 'tableau-prof tableau-taux' }, [
            el('thead', {}, el('tr', {}, ['Séance', 'Meilleur essai', 'Essais successifs', 'Durée', 'Dernière fois le'].map(t => el('th', { scope: 'col', text: t })))),
            el('tbody', {}, resumes.map(({ s, r }) => el('tr', {}, [
              el('th', { scope: 'row' }, [el('span', { class: 'code-seance', text: s.code }), ' ' + s.seance.titre]),
              caseTaux(r),
              el('td', {}, r.taux.map((t, i) => el('span', { class: 'puce taux-' + B.niveau(t), text: B.pourcent(t) || '·', title: `Essai ${i + 1}` }))),
              el('td', { text: `${B.minutes(r.duree)} min` }),
              el('td', { text: new Date(r.date).toLocaleDateString('fr-FR') })
            ])))
          ]))
          : el('p', { class: 'muet', text: 'Aucune séance terminée pour le moment.' }),
        el('h3', { text: 'Ses erreurs les plus fréquentes' }),
        top.length
          ? el('ul', { class: 'liste-retravailler' }, top.map(x => el('li', {}, [el('span', { class: 'retravailler-erreur', text: D6.libelleErreur(x.type) }), el('span', { class: 'retravailler-nombre', text: `${x.n} fois` })])))
          : el('p', { class: 'muet', text: 'Aucune erreur enregistrée.' }),
        el('div', { class: 'actions actions-gauche' }, [
          E.bouton('Retour au tableau', tableau, 'btn-primaire'),
          E.bouton('Supprimer cet élève', async () => {
            if (!window.confirm(`Supprimer ${e.prenom} ${e.nom} et tous ses résultats ? Cette action est définitive.`)) return;
            try { await E.api('POST', 'api/prof/eleves/supprimer', { id }); await charger(); } catch (err) { message.textContent = err.message; }
          }, 'btn-danger')
        ])
      );
      zone.scrollIntoView({ block: 'start' });
    }

    async function charger() {
      try {
        donnees = await E.api('GET', 'api/prof/resultats');
        parEleve = B.essais(donnees.historique);
        message.textContent = '';
        tableau();
      } catch (e) { message.textContent = e.message; }
    }

    charger();
    return { fermer: () => {} };
  }

  D6.resultatsProf = { ouvrir };
})(window.D6);
