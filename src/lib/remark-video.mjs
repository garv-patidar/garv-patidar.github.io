import { parseVideo } from './video.mjs';
// In a blog post, a video link on its own line becomes a player.
export default function remarkVideo({ base = '/' } = {}) {
  const root = base.replace(/\/$/, '');
  return (tree) => {
    for (const node of tree.children) {
      const only = node.type === 'paragraph' && node.children.length === 1 && node.children[0];
      const link = only && (only.type === 'link' ? only.url : only.type === 'text' ? only.value.trim() : '');
      const video = link && !/\s/.test(link) && parseVideo(link);
      if (!video) continue;
      node.type = 'html';
      node.value = video.kind === 'file'
        ? `<figure class="video file"><video src="${root}${video.src}" controls playsinline preload="metadata"></video></figure>`
        : `<figure class="video ${video.kind}"><iframe src="${video.src}" title="Video" loading="lazy" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></figure>`;
      delete node.children;
    }
  };
}
