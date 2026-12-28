// Works out how to play a video link: Instagram, YouTube, or a file in public/videos.
export function parseVideo(url) {
  const insta = url.match(/^https?:\/\/(?:www\.|m\.)?instagram\.com\/(?:[\w.]+\/)?(p|reels?|tv)\/([\w-]+)/);
  if (insta) return { kind: 'instagram', src: `https://www.instagram.com/${insta[1] === 'reels' ? 'reel' : insta[1]}/${insta[2]}/embed/` };
  const tube = url.match(/^https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|(shorts)\/|embed\/|live\/))([\w-]{11})/);
  if (tube) return { kind: tube[1] ? 'short' : 'youtube', src: `https://www.youtube-nocookie.com/embed/${tube[2]}` };
  if (/^\/videos\/.+\.(mp4|webm|mov|m4v)$/i.test(url)) return { kind: 'file', src: encodeURI(url) + '#t=0.1' };
  return null;
}
