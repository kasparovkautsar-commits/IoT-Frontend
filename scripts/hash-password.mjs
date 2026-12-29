// Prints the AUTH_* values for the dashboard login. The password is never echoed or stored.
//
//   npm run auth:hash
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

import { hashSync } from 'bcryptjs';

const MIN_LENGTH = 12;
// bcrypt ignores everything after 72 bytes.
const MAX_BYTES = 72;

const mutedOutput = new Writable({ write: (_chunk, _encoding, done) => done() });
const readline = createInterface({
  input: process.stdin,
  output: mutedOutput,
  terminal: process.stdin.isTTY,
});

process.stdout.write(`Password baru (minimal ${MIN_LENGTH} karakter, tidak ditampilkan): `);

readline.once('line', (password) => {
  readline.close();
  process.stdout.write('\n');

  if (password.length < MIN_LENGTH || Buffer.byteLength(password) > MAX_BYTES) {
    console.error(`Password harus ${MIN_LENGTH} sampai ${MAX_BYTES} karakter.`);
    process.exit(1);
  }

  // Base64 because .env files expand the "$" in bcrypt hashes.
  const hash = Buffer.from(hashSync(password, 12)).toString('base64');

  console.log(`AUTH_PASSWORD_HASH_B64=${hash}`);
  console.log(`AUTH_SESSION_SECRET=${randomBytes(48).toString('base64url')}`);
});
