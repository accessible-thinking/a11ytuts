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
    });
  } catch {
    throw new Error(
      'astro build failed during test setup. See output above for details.'
    );
  }
}
