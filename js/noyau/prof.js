// Espace professeur : résultats des élèves de ce poste, erreurs fréquentes, export pour un tableur.
// Le code d'accès évite seulement qu'un élève y entre par hasard : ce n'est pas une protection forte.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  const { el, vider } = D6.outils;
  const S = D6.stockage;
  let principal = null;
  let retourEleve = null;
  let classeFiltre = '';

  function bouton(t, action, classe) {
    const b = el('button', { type: 'button', class: 'btn ' + (classe || ''), text: t });
    b.addEventListener('click', action);
    return b;
  }

  function ecran(titre, enfants) {
    vider(principal);
    const h1 = el('h1', { tabindex: '-1', text: titre });
    principal.appendChild(el('section', { class: 'ecran ecran-prof' }, [h1].concat(enfants)));
    h1.focus();
  }

  function ouvrir(conteneur, retour) {
    principal = conteneur;
    retourEleve = retour;
    const champ = el('input', { id: 'champ-code', type: 'password', autocomplete: 'off' });
    const erreur = el('p', { class: 'alerte', 'aria-live': 'polite' });
    const formulaire = el('form', { class: 'formulaire', novalidate: true }, [
      el('label', { for: 'champ-code', text: 'Code professeur' }), champ, erreur,
      el('div', { class: 'actions' }, [el('button', { type: 'submit', class: 'btn btn-primaire', text: 'Entrer' }), bouton('Retour', retourEleve)])
    ]);
    formulaire.addEventListener('submit', ev => {
      ev.preventDefault();
      if (champ.value.trim() === S.reglages().codeProf) tableau();
      else erreur.textContent = 'Ce code n\'est pas le bon.';
    });
    ecran('Espace professeur', [formulaire]);
    champ.focus();
  }

  function elevesFiltres() {
    return S.listeEleves().filter(e => !classeFiltre || e.classe === classeFiltre);
  }

  // Erreurs cumulées d'une liste d'élèves, de la plus fréquente à la moins fréquente
  function erreursCumulees(eleves, idSeance) {
    const total = {};
    eleves.forEach(e => Object.keys(e.resultats).forEach(id => {
      if (idSeance && id !== idSeance) return;
      const err = e.resultats[id].erreurs || {};
      Object.keys(err).forEach(t => { total[t] = (total[t] || 0) + err[t]; });
    }));
    return Object.keys(total).map(t => ({ type: t, nombre: total[t] })).sort((a, b) => b.nombre - a.nombre);
  }

  function listeErreurs(liste) {
    if (!liste.length) return el('p', { class: 'muet', text: 'Aucune erreur enregistrée pour le moment.' });
    return el('ul', { class: 'liste-erreurs' }, liste.slice(0, 8).map(x =>
      el('li', {}, [el('span', { text: D6.libelleErreur(x.type) }), el('strong', { text: ' ' + x.nombre })])));
  }

  function tableau() {
    const seances = D6.seancesDisponibles();
    const tous = S.listeEleves();
    const classes = [...new Set(tous.map(e => e.classe))].sort((a, b) => a.localeCompare(b, 'fr'));
    const filtre = el('select', { id: 'filtre-classe' }, [el('option', { value: '', text: 'Toutes les classes' })]
      .concat(classes.map(c => el('option', { value: c, text: c, selected: c === classeFiltre }))));
    filtre.addEventListener('change', () => { classeFiltre = filtre.value; tableau(); });

    const eleves = elevesFiltres();
    const entete = el('tr', {}, [el('th', { scope: 'col', text: 'Élève' }), el('th', { scope: 'col', text: 'Classe' })]
      .concat(seances.map(x => el('th', { scope: 'col', text: x.seance.titre }))));
    const lignes = eleves.map(e => el('tr', {}, [
      el('th', { scope: 'row' }, bouton(e.prenom, () => detail(e.id), 'btn-lien')),
      el('td', { text: e.classe })
    ].concat(seances.map(x => {
      const r = e.resultats[x.seance.id];
      return el('td', {}, r ? [D6.app.etoilesEl(r.meilleur), el('span', { class: 'muet', text: ` ${r.essais} essai${r.essais > 1 ? 's' : ''}` })]
        : el('span', { class: 'muet', text: 'pas faite' }));
    }))));

    ecran('Espace professeur', [
      el('p', { class: 'intro', text: 'Résultats des élèves qui ont travaillé sur ce poste. Cliquez sur un prénom pour voir le détail.' }),
      el('div', { class: 'ligne-manip' }, [el('label', { for: 'filtre-classe', text: 'Classe : ' }), filtre]),
      eleves.length
        ? el('div', { class: 'tableau-defile' }, el('table', { class: 'tableau-prof' }, [el('thead', {}, entete), el('tbody', {}, lignes)]))
        : el('p', { class: 'muet', text: 'Aucun élève pour le moment.' }),
      el('h2', { text: 'Erreurs les plus fréquentes' }),
      listeErreurs(erreursCumulees(eleves)),
      el('h2', { text: 'Mode classe' }),
      el('p', { text: 'En salle informatique, installez le mode classe sur votre PC (Windows) : les résultats de tous les élèves arrivent chez vous, avec un suivi en direct. Rien à installer sur les postes des élèves.' }),
      el('p', {}, el('a', { class: 'btn btn-primaire', href: 'installation/Installer Decimaux 6eme.bat', download: 'Installer Decimaux 6eme.bat', text: 'Télécharger l\'installateur du mode classe' })),
      el('p', {}, el('a', { href: 'installation/fiche-installation.html', target: '_blank', rel: 'noopener', text: 'Lire la fiche d\'installation' })),
      el('h2', { text: 'Outils' }),
      el('div', { class: 'actions actions-gauche' }, [
        bouton('Exporter la synthèse (CSV)', () => D6.exports.telecharger(D6.exports.nomFichier('synthese', classeFiltre), D6.exports.synthese(eleves))),
        bouton('Exporter le détail (CSV)', () => D6.exports.telecharger(D6.exports.nomFichier('detail', classeFiltre),
          D6.exports.detail(eleves, D6.exports.historiqueDepuisResultats(eleves)))),
        bouton('Changer le code professeur', changerCode),
        bouton('Effacer toutes les données de ce poste', effacerTout, 'btn-danger'),
        bouton('Quitter l\'espace professeur', retourEleve, 'btn-primaire')
      ])
    ]);
  }

  function detail(id) {
    const e = S.eleve(id);
    if (!e) { tableau(); return; }
    const blocs = D6.seancesDisponibles().map(x => {
      const r = e.resultats[x.seance.id];
      if (!r) return el('div', { class: 'bloc-detail' }, [el('h3', { text: x.seance.titre }), el('p', { class: 'muet', text: 'Pas encore faite.' })]);
      return el('div', { class: 'bloc-detail' }, [
        el('h3', { text: x.seance.titre }),
        el('p', {}, ['Meilleur résultat : ', D6.app.etoilesEl(r.meilleur), ` · dernier : ${r.dernier} ★ · ${r.essais} essai${r.essais > 1 ? 's' : ''}`]),
        el('p', { text: `Dernière fois : réussi du premier coup ${r.reussisPremierCoup} exercice${r.reussisPremierCoup > 1 ? 's' : ''} sur ${r.nbExercices}, en ${Math.round(r.duree / 60)} min, le ${new Date(r.date).toLocaleDateString('fr-FR')}.` }),
        listeErreurs(erreursCumulees([e], x.seance.id))
      ]);
    });
    ecran(`${e.prenom} (${e.classe})`, blocs.concat([
      el('div', { class: 'actions actions-gauche' }, [
        bouton('Retour au tableau', tableau, 'btn-primaire'),
        bouton('Supprimer cet élève', () => {
          if (window.confirm(`Supprimer ${e.prenom} et tous ses résultats ? Cette action est définitive.`)) { S.supprimerEleve(id); tableau(); }
        }, 'btn-danger')
      ])
    ]));
  }

  function changerCode() {
    const nouveau = window.prompt('Nouveau code professeur (4 caractères au moins) :');
    if (nouveau === null) return;
    if (nouveau.trim().length < 4) { window.alert('Le code doit avoir au moins 4 caractères.'); return; }
    S.modifierReglages({ codeProf: nouveau.trim() });
    window.alert('Le code professeur a été changé.');
  }

  function effacerTout() {
    if (!window.confirm('Effacer tous les élèves et tous les résultats de ce poste ? Cette action est définitive.')) return;
    S.toutEffacer();
    tableau();
  }

  D6.prof = { ouvrir };
})(window.D6);
