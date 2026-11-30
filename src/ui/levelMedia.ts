/** Ambient scene backdrops per level (all assets live in /public/media). */
const BACKDROP: Record<string, string> = {
  'l1-class-group': 'media/l1-class-group/backdrop.webp',
  'l2-fake-site': 'media/l2-fake-site/wallpaper.webp',
  'l3-parttime': 'media/l3-parttime/backdrop.webp',
  'l4-ai-host': 'media/l4-ai-host/backdrop.webp',
  'l5-fake-interview': 'media/l5-fake-interview/wallpaper.webp',
  'l6-voice-clone': 'media/l6-voice-clone/backdrop.webp',
  'l7-deepfake-call': 'media/l7-deepfake-call/backdrop.webp',
};

export function levelBackdrop(id: string): string {
  return `./${BACKDROP[id] ?? 'media/l1-class-group/backdrop.webp'}`;
}
