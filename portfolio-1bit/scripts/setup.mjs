import { randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const password = randomBytes(15).toString('base64url');
const secret = randomBytes(48).toString('hex');
try {
  writeFileSync('.env', `ADMIN_PASSWORD=${password}\nSESSION_SECRET=${secret}\n`, { flag: 'wx', mode: 0o600 });
  console.log('Se creó .env. Usa ADMIN_PASSWORD para ingresar a /admin.');
} catch (error) {
  if (error?.code !== 'EEXIST') throw error;
  console.log('Ya existe .env. Se conservaron los valores actuales.');
}
