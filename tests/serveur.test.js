// Tests du serveur du mode classe. Lancement : node --test tests/
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { creerServeur } = require('../serveur/serveur');

let horlogeMs = 1_000_000;
const avancer = minutes => { horlogeMs += minutes * 60000; };

async function demarrer() {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'decimaux6-'));
  const app = creerServeur({ dossierDonnees: dossier, horloge: () => horlogeMs });
  await new Promise(r => app.serveur.listen(0, '127.0.0.1', r));
  const base = 'http://127.0.0.1:' + app.serveur.address().port;
  const appel = async (methode, chemin, corps, entetes) => {
    const r = await fetch(base + chemin, {
      method: methode, headers: Object.assign({ 'Content-Type': 'application/json' }, entetes || {}),
      body: corps ? JSON.stringify(corps) : undefined
    });
    return { statut: r.status, donnees: await r.json().catch(() => null) };
  };
  return { app, dossier, base, appel, fermer: () => new Promise(r => app.serveur.close(r)) };
}

test('le professeur crée des classes, l\'élève s\'inscrit et reçoit un code', async () => {
  const s = await demarrer();
  try {
    const cfg = await s.appel('POST', '/api/prof/config', { classes: [{ nom: '6e2' }, { nom: '6ème B' }] });
    assert.strictEqual(cfg.statut, 200);
    const etat = await s.appel('GET', '/api/etat');
    assert.deepStrictEqual(etat.donnees.classes.map(c => c.nom), ['6e2', '6ème B']);
    const classeId = etat.donnees.classes[0].id;

    const ins = await s.appel('POST', '/api/eleves/inscription', { nom: 'Martin', prenom: 'Inès', classeId });
    assert.strictEqual(ins.statut, 200);
    assert.match(ins.donnees.eleve.code, /^[A-Z]{4}$/);
    assert.strictEqual(ins.donnees.eleve.classe, '6e2');

    const doublon = await s.appel('POST', '/api/eleves/inscription', { nom: 'MARTIN', prenom: 'ines', classeId });
    assert.ok(doublon.donnees.doublon, 'même élève sans accent ni majuscule : on demande « Est-ce vous ? »');

    const parCode = await s.appel('POST', '/api/eleves/connexion', { code: ins.donnees.eleve.code.toLowerCase() });
    assert.strictEqual(parCode.donnees.eleve.id, ins.donnees.eleve.id);

    const liste = await s.appel('GET', '/api/eleves?classe=' + classeId);
    assert.deepStrictEqual(liste.donnees.eleves.map(e => e.prenom), ['Inès']);
  } finally { await s.fermer(); }
});

test('refuse une inscription incomplète ou une classe masquée', async () => {
  const s = await demarrer();
  try {
    const cfg = await s.appel('POST', '/api/prof/config', { classes: [{ nom: '6e1', masquee: true }] });
    const classeId = cfg.donnees.config.classes[0].id;
    const r1 = await s.appel('POST', '/api/eleves/inscription', { nom: '', prenom: 'Noah', classeId });
    assert.strictEqual(r1.statut, 400);
    const r2 = await s.appel('POST', '/api/eleves/inscription', { nom: 'Petit', prenom: 'Noah', classeId });
    assert.strictEqual(r2.statut, 400);
    assert.match(r2.donnees.erreur, /classe/);
  } finally { await s.fermer(); }
});

test('une classe avec des élèves ne peut pas être supprimée', async () => {
  const s = await demarrer();
  try {
    const cfg = await s.appel('POST', '/api/prof/config', { classes: [{ nom: '6e3' }] });
    const classe = cfg.donnees.config.classes[0];
    await s.appel('POST', '/api/eleves/inscription', { nom: 'Lopez', prenom: 'Lina', classeId: classe.id });
    const r = await s.appel('POST', '/api/prof/config', { classes: [] });
    assert.strictEqual(r.statut, 400);
    const renomme = await s.appel('POST', '/api/prof/config', { classes: [{ id: classe.id, nom: '6e3 bis' }] });
    assert.strictEqual(renomme.donnees.config.classes[0].id, classe.id, 'renommer garde les élèves');
  } finally { await s.fermer(); }
});

test('suivi en direct, message du professeur et résultat enregistré', async () => {
  const s = await demarrer();
  try {
    const cfg = await s.appel('POST', '/api/prof/config', { classes: [{ nom: '6e2' }], seuils: { blocageMinutes: 4 } });
    assert.strictEqual(cfg.donnees.config.seuils.blocageMinutes, 4);
    assert.strictEqual(cfg.donnees.config.seuils.inactifMinutes, 5);
    const classeId = cfg.donnees.config.classes[0].id;
    const { eleve } = (await s.appel('POST', '/api/eleves/inscription', { nom: 'Durand', prenom: 'Kenzo', classeId })).donnees;

    await s.appel('POST', '/api/evenement', { eleveId: eleve.id, type: 'seance', seanceId: 'm1s1', seanceTitre: 'Partager' });
    await s.appel('POST', '/api/evenement', { eleveId: eleve.id, type: 'exercice', phase: 'decouvrir', exercice: 3, total: 19 });
    await s.appel('POST', '/api/evenement', { eleveId: eleve.id, type: 'essai', erreur: 'parts-inegales' });
    avancer(2);
    let vue = (await s.appel('GET', '/api/prof/etat')).donnees;
    const suivi = vue.direct.find(e => e.id === eleve.id);
    assert.strictEqual(suivi.exercice, 3);
    assert.strictEqual(suivi.essaisExercice, 1);
    assert.strictEqual(vue.erreursSeance['parts-inegales'], 1);
    assert.strictEqual(vue.maintenant - suivi.debutExercice, 2 * 60000);

    await s.appel('POST', '/api/prof/message', { eleveId: eleve.id, texte: 'Je viens vous voir' });
    const pres = (await s.appel('POST', '/api/presence', { eleveId: eleve.id })).donnees;
    assert.strictEqual(pres.messages[0].texte, 'Je viens vous voir');
    await s.appel('POST', '/api/messages/lu', { eleveId: eleve.id, messageId: pres.messages[0].id });
    assert.strictEqual((await s.appel('POST', '/api/presence', { eleveId: eleve.id })).donnees.messages.length, 0);
    vue = (await s.appel('GET', '/api/prof/etat')).donnees;
    assert.strictEqual(vue.direct.find(e => e.id === eleve.id).dernierMessage.lu, true);

    const bilan = { etoiles: 2, reussisPremierCoup: 10, nbExercices: 17, duree: 900, erreurs: { 'parts-inegales': 2 } };
    await s.appel('POST', '/api/resultats', { eleveId: eleve.id, seanceId: 'm1s1', seanceTitre: 'Partager', bilan });
    await s.appel('POST', '/api/resultats', { eleveId: eleve.id, seanceId: 'm1s1', seanceTitre: 'Partager', bilan: Object.assign({}, bilan, { etoiles: 3 }) });
    const res = (await s.appel('GET', '/api/prof/resultats')).donnees;
    assert.strictEqual(res.historique.length, 2);
    assert.strictEqual(res.historique[0].v, 1, 'chaque ligne porte une version');
    const r = res.eleves.find(e => e.id === eleve.id).resultats.m1s1;
    assert.deepStrictEqual([r.meilleur, r.dernier, r.essais], [3, 3, 2]);
  } finally { await s.fermer(); }
});

test('les routes professeur sont refusées depuis un autre poste ou un tunnel', async () => {
  const s = await demarrer();
  try {
    const r = await s.appel('GET', '/api/prof/etat', null, { 'X-Forwarded-For': '10.0.0.5' });
    assert.strictEqual(r.statut, 403);
  } finally { await s.fermer(); }
});

test('le serveur sert l\'appli mais pas ses données ni son code serveur', async () => {
  const s = await demarrer();
  try {
    assert.strictEqual((await fetch(s.base + '/')).status, 200);
    assert.strictEqual((await fetch(s.base + '/js/noyau/outils.js')).status, 200);
    assert.strictEqual((await fetch(s.base + '/serveur/serveur.js')).status, 404);
    assert.strictEqual((await fetch(s.base + '/donnees/eleves.json')).status, 404);
    assert.strictEqual((await fetch(s.base + '/..%2f..%2fwindows/win.ini')).status, 404);
  } finally { await s.fermer(); }
});

test('les erreurs s\'accumulent jusqu\'à un exercice réussi du premier coup', async () => {
  const s = await demarrer();
  try {
    const cfg = await s.appel('POST', '/api/prof/config', { classes: [{ nom: '6e7' }] });
    const { eleve } = (await s.appel('POST', '/api/eleves/inscription', { nom: 'Bon', prenom: 'Ryan', classeId: cfg.donnees.config.classes[0].id })).donnees;
    const evt = corps => s.appel('POST', '/api/evenement', Object.assign({ eleveId: eleve.id }, corps));
    const compte = async () => (await s.appel('GET', '/api/prof/etat')).donnees.direct.find(e => e.id === eleve.id).erreursSansReussite;
    await evt({ type: 'seance', seanceId: 'm1s1' });
    await evt({ type: 'exercice', exercice: 1, total: 5 });
    await evt({ type: 'essai', erreur: 'x' });
    await evt({ type: 'essai', erreur: 'x' });
    await evt({ type: 'reussite' });
    await evt({ type: 'exercice', exercice: 2, total: 5 });
    await evt({ type: 'essai', erreur: 'x' });
    assert.strictEqual(await compte(), 3, 'réussir après des erreurs ne remet pas le compteur à zéro');
    await evt({ type: 'reussite' });
    await evt({ type: 'exercice', exercice: 3, total: 5 });
    await evt({ type: 'reussite' });
    assert.strictEqual(await compte(), 0, 'un exercice réussi du premier coup remet le compteur à zéro');
  } finally { await s.fermer(); }
});

test('les données survivent à un redémarrage', async () => {
  const s = await demarrer();
  const cfg = await s.appel('POST', '/api/prof/config', { classes: [{ nom: '6e5' }] });
  await s.appel('POST', '/api/eleves/inscription', { nom: 'Roy', prenom: 'Jade', classeId: cfg.donnees.config.classes[0].id });
  await s.fermer();
  const app2 = creerServeur({ dossierDonnees: s.dossier });
  assert.strictEqual(app2.depot.tousLesEleves()[0].prenom, 'Jade');
  assert.strictEqual(app2.depot.config().classes[0].nom, '6e5');
});
