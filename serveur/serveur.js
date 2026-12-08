// Serveur du mode classe : il tourne sur le PC du professeur, les élèves s'y connectent avec leur navigateur.
// Aucune dépendance : seulement Node.js. Lancement : node serveur/serveur.js
// Variables possibles : DECIMAUX6_PORT (3100 par défaut), DECIMAUX6_DONNEES (dossier des résultats).
'use strict';
const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { creerDepot, ErreurDonnees } = require('./donnees');
const { creerDirect } = require('./direct');

const RACINE = path.resolve(__dirname, '..');
const TAILLE_MAX_CORPS = 64 * 1024;
const DOSSIERS_INTERDITS = ['serveur', 'donnees', 'tests', 'installation', 'node'];
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.pdf': 'application/pdf'
};

function lireVersion() {
  try { return JSON.parse(fs.readFileSync(path.join(RACINE, 'version.json'), 'utf8')).version; } catch (e) { return 'inconnue'; }
}

function adressesReseau(port) {
  const liste = [];
  Object.values(os.networkInterfaces()).forEach(cartes => (cartes || []).forEach(c => {
    // 169.254.x.x : adresse automatique d'une carte sans réseau, que les élèves ne peuvent pas joindre
    if (c.family === 'IPv4' && !c.internal && !c.address.startsWith('169.254.')) liste.push(`http://${c.address}:${port}/`);
  }));
  return liste;
}

// Le professeur pilote depuis son propre PC : les routes professeur refusent les autres postes
// (et les connexions relayées par un tunnel, qui portent l'en-tête x-forwarded-for).
function estPosteProf(req) {
  const ip = req.socket.remoteAddress || '';
  return (ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1') && !req.headers['x-forwarded-for'];
}

function repondre(res, code, objet) {
  const corps = JSON.stringify(objet);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(corps);
}

function lireCorps(req) {
  return new Promise((resoudre, rejeter) => {
    let taille = 0;
    const morceaux = [];
    req.on('data', m => {
      taille += m.length;
      if (taille > TAILLE_MAX_CORPS) { rejeter(new ErreurDonnees('Requête trop grosse.')); req.destroy(); return; }
      morceaux.push(m);
    });
    req.on('end', () => {
      if (!morceaux.length) { resoudre({}); return; }
      try { resoudre(JSON.parse(Buffer.concat(morceaux).toString('utf8'))); } catch (e) { rejeter(new ErreurDonnees('Requête illisible.')); }
    });
    req.on('error', rejeter);
  });
}

function servirFichier(req, res) {
  let relatif;
  try { relatif = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); res.end(); return; }
  if (relatif.endsWith('/')) relatif += 'index.html';
  const morceaux = relatif.split('/').filter(Boolean);
  const interdit = morceaux.some(m => m.startsWith('.')) || DOSSIERS_INTERDITS.includes(morceaux[0]);
  const chemin = path.resolve(RACINE, ...morceaux);
  if (interdit || !chemin.startsWith(RACINE + path.sep)) { res.writeHead(404); res.end('Introuvable'); return; }
  fs.readFile(chemin, (err, contenu) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Introuvable'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(chemin).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.end(contenu);
  });
}

function creerRoutes(depot, direct, infos) {
  const eleveConnu = id => { const e = depot.eleve(id); if (!e) throw new ErreurDonnees('Élève inconnu : reconnectez-vous.'); return e; };
  return {
    // Élèves
    'GET /api/etat': () => ({ modeClasse: true, version: infos.version, classes: depot.classesVisibles() }),
    'GET /api/eleves': (c, url) => ({ eleves: depot.elevesDeClasse(url.searchParams.get('classe')) }),
    'POST /api/eleves/inscription': c => depot.inscrire(c),
    'POST /api/eleves/connexion': c => {
      const e = c.code ? depot.eleveParCode(c.code) : depot.eleve(c.id);
      if (!e) throw new ErreurDonnees(c.code ? 'Ce code n\'existe pas. Vérifiez-le.' : 'Élève inconnu.');
      return { eleve: e };
    },
    'POST /api/presence': c => { eleveConnu(c.eleveId); return { messages: direct.presence(c.eleveId, c.actif === true) }; },
    'POST /api/evenement': c => { eleveConnu(c.eleveId); return { ok: direct.evenement(c.eleveId, c) }; },
    'POST /api/messages/lu': c => { eleveConnu(c.eleveId); direct.marquerLu(c.eleveId, c.messageId); return { ok: true }; },
    'POST /api/resultats': c => ({ resultat: depot.enregistrerResultat(eleveConnu(c.eleveId).id, c.seanceId, c.seanceTitre, c.bilan || {}, { envoiId: c.envoiId, fini: c.fini }) }),
    // Professeur (seulement depuis son PC)
    'GET /api/prof/etat': () => Object.assign({ adresses: infos.adresses(), version: infos.version, config: depot.config(), eleves: depot.tousLesEleves() }, direct.vue()),
    'POST /api/prof/config': c => ({ config: depot.modifierConfig(c) }),
    'POST /api/prof/message': c => {
      eleveConnu(c.eleveId);
      const m = direct.envoyerMessage(c.eleveId, c.texte);
      if (!m) throw new ErreurDonnees('Le message est vide.');
      return { message: m };
    },
    'GET /api/prof/resultats': () => ({ config: depot.config(), eleves: depot.tousLesEleves(), historique: depot.historique() }),
    'POST /api/prof/eleves/supprimer': c => { depot.supprimerEleve(c.id); return { ok: true }; }
  };
}

function creerServeur({ dossierDonnees, horloge } = {}) {
  const depot = creerDepot(dossierDonnees || process.env.DECIMAUX6_DONNEES || path.join(RACINE, 'donnees'));
  const direct = creerDirect(horloge);
  let port = 0;
  const infos = { version: lireVersion(), adresses: () => adressesReseau(port) };
  const routes = creerRoutes(depot, direct, infos);

  const serveur = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    if (!url.pathname.startsWith('/api/')) { servirFichier(req, res); return; }
    const route = routes[req.method + ' ' + url.pathname];
    if (!route) { repondre(res, 404, { erreur: 'Adresse inconnue.' }); return; }
    if (url.pathname.startsWith('/api/prof/') && !estPosteProf(req)) {
      repondre(res, 403, { erreur: 'L\'espace professeur ne s\'ouvre que sur le PC du professeur.' });
      return;
    }
    try {
      const corps = req.method === 'POST' ? await lireCorps(req) : {};
      repondre(res, 200, route(corps, url));
    } catch (e) {
      if (e instanceof ErreurDonnees) { repondre(res, 400, { erreur: e.message }); return; }
      console.error(new Date().toISOString(), req.method, url.pathname, e);
      repondre(res, 500, { erreur: 'Erreur du serveur. Les détails sont dans la fenêtre noire.' });
    }
  });
  serveur.on('listening', () => { port = serveur.address().port; });
  return { serveur, depot, direct };
}

if (require.main === module) {
  const portVoulu = Number(process.env.DECIMAUX6_PORT) || 3100;
  let app;
  try { app = creerServeur(); } catch (e) { console.error('\n' + e.message + '\n'); process.exit(1); }
  app.serveur.on('error', e => {
    console.error(e.code === 'EADDRINUSE'
      ? `\nLe port ${portVoulu} est déjà utilisé : Comprendre les décimaux est peut-être déjà lancé. Fermez l'autre fenêtre noire.\n`
      : '\nImpossible de démarrer : ' + e.message + '\n');
    process.exit(1);
  });
  app.serveur.listen(portVoulu, () => {
    console.log('\n  Comprendre les décimaux · mode classe (version ' + lireVersion() + ')');
    console.log('  NE FERMEZ PAS CETTE FENÊTRE pendant la séance.\n');
    console.log('  Professeur (sur ce PC) : http://localhost:' + portVoulu + '/prof.html');
    console.log('  Adresse(s) pour les élèves :');
    adressesReseau(portVoulu).forEach(a => console.log('    ' + a));
    console.log('\n  Résultats enregistrés dans : ' + app.depot.dossier + '\n');
  });
}

module.exports = { creerServeur };
