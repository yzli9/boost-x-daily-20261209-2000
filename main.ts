import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate the entry list before copying it: it must be a non-empty
// list of post addresses on x.com, one per quoted make.fun post.
const listed = JSON.parse(readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8')) as { posts?: unknown };
if (!Array.isArray(listed.posts) || listed.posts.length === 0 || listed.posts.length > 4) {
  process.exit(1);
}
for (const address of listed.posts) {
  if (typeof address !== 'string' || !address.startsWith('https://x.com/')) {
    process.exit(1);
  }
}
// Each post may be listed only once: a duplicate address is not a
// second post, so refuse it rather than copying a misleading list.
if (new Set(listed.posts).size !== listed.posts.length) {
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
