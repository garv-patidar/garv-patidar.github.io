// npm run new:project -- "My robot"      npm run new:post -- "What I learned"
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const [kind, ...words] = process.argv.slice(2);
const title = words.join(' ').trim();
if (!title) {
  console.error(`Add a title, like this:\n  npm run new:${kind} -- "My title"`);
  process.exit(1);
}
const slug =
  title.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/[\s-]+/g, '-') || `${kind}-${Date.now()}`;
const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

const project = `---
title: ${JSON.stringify(title)}
summary: "One sentence about what it is."
# Lower numbers come first.
order: 50
# The colour behind the project. For a light colour, add a line saying  ink: dark
color: "#2456d6"
# Remove the # to use these. Videos go in public/videos, or paste an Instagram or YouTube link.
# when: "March 2024"
# finalVideo: "/videos/my-video.mp4"
# demoVideo: "https://www.instagram.com/reel/XXXXXXXXXXX/"
# makingVideo: "/videos/making.mp4"
# Change to false when you're ready to publish.
draft: true
---

Write a few sentences about what it is and how it works.
`;
const post = `---
title: ${JSON.stringify(title)}
summary: "One sentence that makes someone want to read it."
date: ${date}
# Change to false when you're ready to publish.
draft: true
---

Write here.
`;

const dir = path.join('src/content', kind === 'project' ? 'projects' : 'blog', slug);
const file = path.join(dir, 'index.md');
await mkdir(dir, { recursive: true });
try {
  await writeFile(file, kind === 'project' ? project : post, { flag: 'wx' });
} catch (e) {
  if (e.code !== 'EEXIST') throw e;
  console.error(`${file} already exists. Pick a different title.`);
  process.exit(1);
}
if (kind === 'project') for (const folder of ['photos', 'making']) await mkdir(path.join(dir, folder), { recursive: true });
console.log(`Created ${file}\nOpen it and start writing.${kind === 'project' ? `\nNext, add photos:\n  npm run add:photos -- ${slug} photos ~/Desktop/finished-photos\n  npm run add:photos -- ${slug} making ~/Desktop/making-photos` : ' Photos go in the same folder.'}`);
