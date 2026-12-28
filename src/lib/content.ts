import type { ImageMetadata } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;
export interface Photo { src: ImageMetadata; caption: string }

// Drafts show up while you work on your computer, never on the published site.
const visible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

const files = import.meta.glob<ImageMetadata>('/src/content/projects/*/**/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const byName = Object.keys(files).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

// "03-five-motors-lined-up.jpg" becomes "Five motors lined up".
const captionOf = (path: string) => {
  const words = path.split('/').pop()!.replace(/\.\w+$/, '').replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};
const inFolder = (id: string, folder: string): Photo[] => {
  const start = `/src/content/projects/${id}/${folder}/`;
  return byName.filter((p) => p.startsWith(start)).map((p) => ({ src: files[p], caption: captionOf(p) }));
};

export const getProjects = async () =>
  (await getCollection('projects', visible))
    .sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id))
    .map((entry) => ({
      entry,
      id: entry.id,
      ...entry.data,
      cutout: byName.filter((p) => p.startsWith(`/src/content/projects/${entry.id}/cutout.`)).map((p) => files[p])[0],
      photos: inFolder(entry.id, 'photos'),
      making: inFolder(entry.id, 'making'),
      more: inFolder(entry.id, 'more'),
    }));
export type Project = Awaited<ReturnType<typeof getProjects>>[number];

export const getPosts = async () =>
  (await getCollection('blog', visible)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

const root = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path: string) => root + path;

export const longDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
