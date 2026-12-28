// npm run lock
// Encrypts everything in the "private" folder into public/private.json. Only the
// encrypted file is ever published; the "private" folder stays on your computer.
import { webcrypto as crypto } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { marked } from 'marked';
import sharp from 'sharp';

const ITERATIONS = 600_000;
const fail = (msg) => { console.error(msg); process.exit(1); };

await mkdir('private', { recursive: true });
const all = (await readdir('private')).filter((f) => !f.startsWith('.')).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
const notes = all.filter((f) => /\.(md|txt)$/i.test(f));
const isPhoto = (f) => /\.(jpe?g|png|webp)$/i.test(f);
const other = all.filter((f) => !notes.includes(f) && !isPhoto(f));
if (!notes.length) fail('Put at least one .md or .txt file in the "private" folder first. Its name becomes the heading.');
if (other.length) fail(`Only .md, .txt, .jpg, .png and .webp files can be locked. Please move these out of "private":\n  ${other.join('\n  ')}`);

// Reads a line without showing it.
const ask = (question) => new Promise((done) => {
  let typed = '';
  const { stdin, stdout } = process;
  const read = (chunk) => {
    for (const ch of chunk.toString()) {
      if (ch === '\r' || ch === '\n') {
        stdin.off('data', read).setRawMode(false).pause();
        stdout.write('\n');
        return done(typed);
      }
      if (ch === '\u0003') { stdin.setRawMode(false); stdout.write('\n'); process.exit(1); }
      if (ch === '\u007f') typed = typed.slice(0, -1);
      else if (ch >= ' ') typed += ch;
    }
  };
  stdin.setEncoding('utf8').setRawMode(true).on('data', read).resume();
  stdout.write(question);
});
if (!process.stdin.isTTY) fail('Run this in the Terminal, so you can type the password without it showing.');
const password = await ask('Choose a password (it will not show as you type): ');
if (password.length < 14) fail('Use at least 14 characters. Four or five random words work well.');
if ((await ask('Type it again: ')) !== password) fail("The two didn't match. Nothing was changed.");

const pictures = {};
for (const f of all.filter(isPhoto)) {
  const jpg = await sharp(path.join('private', f)).rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 80 }).toBuffer();
  pictures[f] = `data:image/jpeg;base64,${jpg.toString('base64')}`;
}
const used = new Set();
const sections = [];
for (const f of notes) {
  let html = await marked.parse(await readFile(path.join('private', f), 'utf8'));
  html = html.replace(/(<img[^>]*src=")(?:\.\/)?([^"]+)"/g, (whole, start, src) => {
    const name = decodeURIComponent(src);
    if (!pictures[name]) return whole;
    used.add(name);
    return `${start}${pictures[name]}"`;
  });
  sections.push({ title: path.parse(f).name.replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' '), html });
}
const loose = Object.keys(pictures).filter((n) => !used.has(n));
if (loose.length) sections.push({ title: 'Photos', html: loose.map((n) => `<p><img src="${pictures[n]}" alt=""></p>`).join('') });

const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(sections)));
const b64 = (x) => Buffer.from(x).toString('base64');
await writeFile('public/private.json', JSON.stringify({ iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), data: b64(data) }));
console.log(`Locked ${notes.length} note${notes.length === 1 ? '' : 's'} and ${Object.keys(pictures).length} photos.\nKeep the password safe: there is no way to get it back.`);
