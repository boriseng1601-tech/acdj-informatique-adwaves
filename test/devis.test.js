const assert = require('node:assert/strict');
const { test } = require('node:test');
const handler = require('../api/devis');

const sender = 'ACDJ Informatique <devis@notifications.adwaves.pro>';

for (const [scenario, configured, expected] of [
  ['expéditeur par défaut', undefined, sender],
  ['ancienne configuration Vercel', 'ACDJ Informatique <devis@adwaves.pro>', sender],
  ['ancienne adresse seule', 'devis@adwaves.pro', sender],
  ['expéditeur personnalisé', 'Test <devis@example.com>', 'Test <devis@example.com>'],
]) {
  test(scenario, async (t) => {
    const env = process.env;
    process.env = { RESEND_API_KEY: 'test' };
    t.after(() => { process.env = env; });
    if (configured) process.env.RESEND_FROM_EMAIL = configured;

    const send = t.mock.method(globalThis, 'fetch', async () => ({ ok: true }));
    const res = { setHeader() {}, end() {} };
    await handler({
      method: 'POST',
      headers: { accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        nom: 'Exemple', email: 'client@example.org', message: 'Demande de réparation',
      }).toString(),
    }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(send.mock.callCount(), 1);
    const [url, options] = send.mock.calls[0].arguments;
    assert.equal(url, 'https://api.resend.com/emails');
    const mail = JSON.parse(options.body);
    assert.equal(mail.from, expected);
    assert.deepEqual(mail.to, ['contact@acdj-informatique.com']);
    assert.equal(mail.reply_to, 'client@example.org');
    assert.deepEqual(mail.tags, [{ name: 'source', value: 'formulaire_devis' }]);
  });
}
