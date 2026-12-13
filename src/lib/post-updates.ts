import type { Post } from '@/data/posts';
import { loadPostContent } from '@/lib/post-content';

// Posts whose body is a dated update timeline (content/{category}/{id}.html).
// Keep in sync with TIMELINES in scripts/notify-posts.cjs.
export const UPDATE_TIMELINE_IDS = [
  'snargpt-development-2026',
  'korean-generation-notes',
  'math-generation-notes',
];

export function isUpdateTimeline(id: string): boolean {
  return UPDATE_TIMELINE_IDS.includes(id);
}

// Read on the server so editing the timeline also updates cards during development.
export function withLatestUpdate(post: Post): Post {
  if (!isUpdateTimeline(post.id)) return post;
  const content = loadPostContent(post.id, post.category);
  const entries = Array.from(
    content.matchAll(
      /<time datetime="(\d{4}-\d{2}-\d{2})">[^<]*<\/time><div class="sn-update-card"><h3>[^<]+<\/h3><p class="sn-update-brief">([^<]+)<\/p>/g
    ),
    match => ({ date: match[1], summary: match[2] })
  ).sort((a, b) => b.date.localeCompare(a.date));
  return entries[0] ? { ...post, latestUpdate: entries[0] } : post;
}
