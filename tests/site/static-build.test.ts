import { describe, it, expect } from 'vitest';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLANE_ORDER } from '@/planes';

const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const LESSON_IDS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'];

function buildWithBase(basePath: string) {
  const env: NodeJS.ProcessEnv = { ...process.env, BASE_PATH: basePath };
  delete env.BASE_URL;
  execSync('npx astro build', {
    cwd: ROOT,
    env,
    stdio: 'pipe',
  });
}

describe('Seam 2 — Full Static Site Build (astro build)', () => {
  it('builds all static routes cleanly under root BASE_PATH="/"', { timeout: 60000 }, () => {
    buildWithBase('/');

    expect(existsSync(join(DIST, 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'learn', 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'sim', 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'records', 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'throw', 'index.html'))).toBe(true);

    const homeHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
    expect(homeHtml).toContain('纸飞机图谱');
    expect(homeHtml).toContain('href="/sim/"');
    expect(homeHtml).toContain('href="/learn/"');
    expect(homeHtml).toContain('href="/records/"');
    expect(homeHtml).toContain('href="/throw/"');
    expect(homeHtml).not.toContain('theme-toggle');
    expect(homeHtml).not.toContain('PAR AVION');
    expect(homeHtml).not.toContain('fold-legend');

    const learnIndexHtml = readFileSync(join(DIST, 'learn', 'index.html'), 'utf8');
    expect(learnIndexHtml).toContain('href="/learn/01/"');
    expect(learnIndexHtml).toContain('href="/learn/11/"');

    for (const id of PLANE_ORDER) {
      const planeFile = join(DIST, 'planes', id, 'index.html');
      expect(existsSync(planeFile), `Missing built page for plane ${id}`).toBe(true);
      const html = readFileSync(planeFile, 'utf8');
      expect(html).toContain(`href="/sim/?plane=${id}"`);
      expect(html).toContain('id="btpl"');
      expect(html).toContain('class="fold-legend"');
      expect(html).toContain('<svg');
    }

    for (const lid of LESSON_IDS) {
      const lessonFile = join(DIST, 'learn', lid, 'index.html');
      expect(existsSync(lessonFile), `Missing built page for lesson ${lid}`).toBe(true);
      const html = readFileSync(lessonFile, 'utf8');
      expect(html).toContain(`第 ${lid} 课`);
    }
  });

  it('prefixes all internal links under subpath BASE_PATH="/paper-airplane/"', { timeout: 60000 }, () => {
    buildWithBase('/paper-airplane/');

    const homeHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
    expect(homeHtml).toContain('href="/paper-airplane/planes/suzanne/"');
    expect(homeHtml).toContain('href="/paper-airplane/learn/"');
    expect(homeHtml).toContain('href="/paper-airplane/sim/"');
    expect(homeHtml).toContain('href="/paper-airplane/records/"');
    expect(homeHtml).toContain('href="/paper-airplane/throw/"');

    const learnHtml = readFileSync(join(DIST, 'learn', 'index.html'), 'utf8');
    expect(learnHtml).toContain('href="/paper-airplane/learn/01/"');

    const suzanneHtml = readFileSync(join(DIST, 'planes', 'suzanne', 'index.html'), 'utf8');
    expect(suzanneHtml).toContain('href="/paper-airplane/sim/?plane=suzanne"');
    expect(suzanneHtml).toContain('href="/paper-airplane/#distance"');
  });
});
