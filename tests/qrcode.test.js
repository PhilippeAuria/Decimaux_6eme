// Tests du générateur de QR code. Lancement : node --test tests/
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const qr = require('../js/prof/qrcode.js');

test('correction d\'erreurs : exemple de référence « HELLO WORLD » 1-M', () => {
  const donnees = [32, 91, 11, 120, 209, 114, 220, 77, 67, 64, 236, 17, 236, 17, 236, 17];
  const corr = qr._interne.reste(donnees, qr._interne.diviseur(10));
  assert.deepStrictEqual(corr, [196, 35, 39, 119, 235, 215, 231, 226, 93, 23]);
});

test('une adresse de classe tient dans un QR code de version 3 (29 x 29)', () => {
  const m = qr.matrice('http://192.168.100.137:3100/');
  assert.strictEqual(m.length, 29);
  // Les trois motifs de repérage sont présents (coins noirs, anneau blanc)
  [[0, 0], [22, 0], [0, 22]].forEach(([x, y]) => {
    assert.strictEqual(m[y][x], true);
    assert.strictEqual(m[y + 1][x + 1], false);
    assert.strictEqual(m[y + 3][x + 3], true);
  });
  assert.strictEqual(m[29 - 8][8], true, 'module noir obligatoire');
});

test('les versions plus grandes ont la bonne taille', () => {
  assert.strictEqual(qr.matrice('x'.repeat(100)).length, 4 * 6 + 17);
  assert.strictEqual(qr.matrice('x'.repeat(150)).length, 4 * 8 + 17, 'version 8, avec les informations de version');
});
