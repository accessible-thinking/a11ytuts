import { execSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

export default function setup(): void {
  const distDir = join(process.cwd(), 'tests/dist');
  if (existsSync(distDir)) {
    rmSync(distDir, { recursive: true, force: true });
  }

  process.env.A11YTUTS_CONTENT_DIR = './tests/fixtures/content';

  try {
    execSync('npx astro build --outDir tests/dist', {
      stdio: 'inherit',
      timeout: 5 * 60 * 1000,
    });
  } catch (err) {
    const message =
      err instanceof Error && err.message.includes('timed out')
        ? 'astro build timed out after 5 minutes during test setup. Investigate with `npx astro build --outDir tests/dist` manually.'
        : 'astro build failed during test setup. See output above for details.';
    throw new Error(message);
  }
}
