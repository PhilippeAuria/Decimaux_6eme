// Catalogue de l'appli : modules, types d'activités et libellés d'erreurs.
// Pour enrichir l'appli, on ajoute un fichier dans js/modules ou js/activites qui appelle
// D6.ajouterModule(...) ou D6.ajouterActivite(...), puis une ligne <script> dans index.html.
'use strict';
window.D6 = window.D6 || {};

(function (D6) {
  // Les cinq temps d'une séance (méthode de Singapour : concret, imagé, abstrait)
  const PHASES = Object.freeze([
    { id: 'decouvrir', nom: 'Je manipule' },
    { id: 'representer', nom: 'Je représente' },
    { id: 'ecrire', nom: 'J\'écris' },
    { id: 'entrainer', nom: 'Je m\'entraîne' },
    { id: 'defi', nom: 'Défi' }
  ]);

  const modules = [];
  const activites = {};
  const erreurs = {};

  function exiger(condition, message) { if (!condition) throw new Error('Catalogue : ' + message); }

  function ajouterModule(m) {
    exiger(m && m.id && m.titre && Array.isArray(m.seances), 'module incomplet');
    exiger(!modules.some(x => x.id === m.id), 'module en double ' + m.id);
    m.seances.forEach(s => {
      exiger(s.id && s.titre, 'séance incomplète dans ' + m.id);
      exiger(s.bientot || Array.isArray(s.etapes), 'séance sans étapes : ' + s.id);
    });
    modules.push(m);
    modules.sort((a, b) => a.ordre - b.ordre);
  }

  // Une séance écrite dans son propre fichier remplace la séance annoncée (bientot) du même identifiant.
  // Le fichier de la séance est chargé après celui de son module.
  function ajouterSeance(moduleId, s) {
    const m = modules.find(x => x.id === moduleId);
    exiger(m, 'module inconnu ' + moduleId);
    exiger(s && s.id && s.titre && Array.isArray(s.etapes), 'séance incomplète : ' + (s && s.id));
    const i = m.seances.findIndex(x => x.id === s.id);
    exiger(i < 0 || m.seances[i].bientot, 'séance en double : ' + s.id);
    m.seances = i < 0 ? m.seances.concat([s]) : m.seances.map((x, j) => (j === i ? s : x));
  }

  function ajouterActivite(nom, definition) {
    exiger(typeof definition.creer === 'function', 'activité sans fonction creer : ' + nom);
    exiger(!activites[nom], 'activité en double : ' + nom);
    activites[nom] = definition;
    ajouterErreurs(definition.erreurs || {});
  }

  // Libellés lisibles par le professeur pour chaque type d'erreur
  function ajouterErreurs(libelles) { Object.assign(erreurs, libelles); }
  function libelleErreur(type) { return erreurs[type] || type; }

  function trouverModule(id) { return modules.find(m => m.id === id) || null; }

  function trouverSeance(id) {
    for (const m of modules) {
      const s = m.seances.find(x => x.id === id);
      if (s) return { module: m, seance: s };
    }
    return null;
  }

  function seancesDisponibles() {
    return modules.flatMap(m => m.seances.filter(s => !s.bientot).map(s => ({ module: m, seance: s })));
  }

  function phase(id) { return PHASES.find(p => p.id === id); }

  D6.PHASES = PHASES;
  D6.modules = modules;
  D6.activites = activites;
  D6.ajouterModule = ajouterModule;
  D6.ajouterActivite = ajouterActivite;
  D6.ajouterSeance = ajouterSeance;
  D6.ajouterErreurs = ajouterErreurs;
  D6.libelleErreur = libelleErreur;
  D6.trouverModule = trouverModule;
  D6.trouverSeance = trouverSeance;
  D6.seancesDisponibles = seancesDisponibles;
  D6.phase = phase;
})(window.D6);
