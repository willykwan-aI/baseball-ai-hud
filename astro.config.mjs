import { defineConfig } from 'astro/config';

// GitHub Actions 建置時帶入 GITHUB_REPOSITORY_OWNER，本機建置用佔位值即可。
const owner = (process.env.GITHUB_REPOSITORY_OWNER || 'example').toLowerCase();

export default defineConfig({
  site: `https://${owner}.github.io`,
  base: '/baseball-ai-hud',
});
