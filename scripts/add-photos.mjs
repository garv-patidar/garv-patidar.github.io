// npm run add:photos -- my-robot photos ~/Desktop/robot-photos     (finished photos)
// npm run add:photos -- my-robot making ~/Desktop/robot-photos     (making photos)
// npm run add:photos -- my-blog-post ~/Desktop/some-photos         (blog post)
// Copies photos into the website: turns iPhone HEIC into JPG, shrinks them,
// and removes hidden data such as the GPS location. Your originals are not touched.
import { execFileSync } from 'node:child_process';
import { access, mkdir, mkdtemp, readdir, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

const [slug, ...inputs] = process.argv.slice(2);
const folder = ['photos', 'making', 'more'].includes(inputs[0]) ? inputs.shift() : '';
const exists = (p) => access(p).then(() => true, () => false);
const fail = (msg) => { console.error(msg); process.exit(1); };
if (!slug || !inputs.length) fail('Use it like this:\n  npm run add:photos -- my-robot making ~/Desktop/robot-photos');

let target;
for (const kind of ['projects', 'blog']) {
  const dir = path.join('src/content', kind, slug);
  if (await exists(path.join(dir, 'index.md'))) target = dir;
}
if (!target) fail(`There is no project or post folder called "${slug}" in src/content.`);
const isProject = target.startsWith(path.join('src/content', 'projects'));
if (isProject && !folder) fail('Say which kind of photos these are: photos, making or more. For example:\n  npm run add:photos -- ' + slug + ' making ~/Desktop/robot-photos');
if (isProject) { target = path.join(target, folder); await mkdir(target, { recursive: true }); }

const isPhoto = (f) => /\.(jpe?g|png|webp|heic|heif)$/i.test(f) && !path.basename(f).startsWith('.');
const files = [];
for (const input of inputs) {
  if (!(await exists(input))) fail(`Can't find ${input}`);
  if ((await stat(input)).isDirectory())
    files.push(...(await readdir(input)).filter(isPhoto).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map((f) => path.join(input, f)));
  else if (isPhoto(input)) files.push(input);
}
if (!files.length) fail('No photos found there.');

const tmp = await mkdtemp(path.join(os.tmpdir(), 'photos-'));
const lines = [];
// Carry on numbering after the photos already there, so the order stays right.
let number = isProject ? Math.max(0, ...(await readdir(target)).map((f) => parseInt(f, 10) || 0)) : 0;
try {
  for (const file of files) {
    let source = file;
    if (/\.hei[cf]$/i.test(file)) {
      if (process.platform !== 'darwin') { console.warn(`Skipped ${file}: HEIC photos can only be converted on a Mac.`); continue; }
      source = path.join(tmp, `${lines.length}.jpg`);
      execFileSync('sips', ['-s', 'format', 'jpeg', file, '--out', source], { stdio: 'ignore' });
    }
    let name = path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'photo';
    if (isProject) name = `${String(++number).padStart(2, '0')}-${name}`;
    let out = `${name}.jpg`;
    for (let n = 2; await exists(path.join(target, out)); n++) out = `${name}-${n}.jpg`;
    await sharp(source).rotate().resize(2400, 2400, { fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#fff' }).jpeg({ quality: 84 }).toFile(path.join(target, out));
    lines.push(`![Describe this photo](./${out})`);
  }
} finally {
  await rm(tmp, { recursive: true, force: true });
}
console.log(`Added ${lines.length} photo${lines.length === 1 ? '' : 's'} to ${target}`);
console.log(isProject
  ? 'They show up on the website by themselves. The file name becomes the caption, so rename them to something like 03-fitting-the-wheels.jpg'
  : `Paste these where you want them:\n\n${lines.join('\n')}`);
