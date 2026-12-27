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

    // 3-pillar top nav only (no /records/ or /throw/ in primary nav)
    const topbarMatch = homeHtml.match(/<header class="topbar">[\s\S]*?<\/header>/);
    expect(topbarMatch).not.toBeNull();
    const topbar = topbarMatch![0];
    expect(topbar).toContain('href="/"');
    expect(topbar).toContain('href="/sim/"');
    expect(topbar).toContain('href="/learn/"');
    expect(topbar).not.toContain('href="/records/"');
    expect(topbar).not.toContain('href="/throw/"');

    // Goal-sort toolbar & contextual World Records link on homepage
    expect(homeHtml).toContain('按用途');
    expect(homeHtml).toContain('飞最远');
    expect(homeHtml).toContain('飞最久');
    expect(homeHtml).toContain('飞最快');
    expect(homeHtml).toContain('最易折');
    expect(homeHtml).toContain('href="/records/"');
    expect(homeHtml).not.toContain('theme-toggle');
    expect(homeHtml).not.toContain('PAR AVION');
    expect(homeHtml).not.toContain('fold-legend');

    // Lessons index links contextually to /throw/ and all 11 lessons
    const learnIndexHtml = readFileSync(join(DIST, 'learn', 'index.html'), 'utf8');
    expect(learnIndexHtml).toContain('href="/throw/"');
    expect(learnIndexHtml).toContain('href="/learn/01/"');
    expect(learnIndexHtml).toContain('href="/learn/11/"');

    // Plane detail pages: derived benchmark sidebar, Fold-Along Mode, cross-links, no rating meters
    for (const id of PLANE_ORDER) {
      const planeFile = join(DIST, 'planes', id, 'index.html');
      expect(existsSync(planeFile), `Missing built page for plane ${id}`).toBe(true);
      const html = readFileSync(planeFile, 'utf8');
      expect(html).toContain(`href="/sim/?plane=${id}"`);
      expect(html).toContain('id="btpl"');
      expect(html).toContain('class="fold-legend"');
      expect(html).toContain('全部步骤');
      expect(html).toContain('一步一步折');
      expect(html).toContain('id="fold-along"');
      expect(html).toContain('href="/throw/"');
      expect(html).not.toContain('class="meters"');
      expect(html).toContain('<svg');

      if (id === 'tube') {
        expect(html).toContain('环翼（不适用平板模拟）');
      } else {
        expect(html).toMatch(
          new RegExp(`href="/sim/\\?plane=${id}(?:&|&amp;|&#38;)preset=dist(?:&|&amp;|&#38;)elev=`),
        );
        expect(html).toMatch(
          new RegExp(`href="/sim/\\?plane=${id}(?:&|&amp;|&#38;)preset=loft(?:&|&amp;|&#38;)elev=`),
        );
      }
    }

    // Derived reverse Plane -> Lesson links
    const suzanneHtml = readFileSync(join(DIST, 'planes', 'suzanne', 'index.html'), 'utf8');
    expect(suzanneHtml).toContain('相关原理');
    expect(suzanneHtml).toContain('href="/learn/03/"');
    expect(suzanneHtml).toContain('href="/learn/07/"');
    expect(suzanneHtml).toContain('href="/records/"');

    // Simulator links back to folding guide
    const simHtml = readFileSync(join(DIST, 'sim', 'index.html'), 'utf8');
    expect(simHtml).toContain('看折法');
    expect(simHtml).toContain('href="/planes/dart/"');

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

    const learnHtml = readFileSync(join(DIST, 'learn', 'index.html'), 'utf8');
    expect(learnHtml).toContain('href="/paper-airplane/throw/"');
    expect(learnHtml).toContain('href="/paper-airplane/learn/01/"');

    const suzanneHtml = readFileSync(join(DIST, 'planes', 'suzanne', 'index.html'), 'utf8');
    expect(suzanneHtml).toContain('href="/paper-airplane/sim/?plane=suzanne"');
    expect(suzanneHtml).toMatch(
      /href="\/paper-airplane\/sim\/\?plane=suzanne(?:&|&amp;|&#38;)preset=dist(?:&|&amp;|&#38;)elev=/,
    );
    expect(suzanneHtml).toContain('href="/paper-airplane/#distance"');
    expect(suzanneHtml).toContain('href="/paper-airplane/throw/"');
    expect(suzanneHtml).toContain('href="/paper-airplane/learn/03/"');
    expect(suzanneHtml).toContain('href="/paper-airplane/records/"');

    const simHtml = readFileSync(join(DIST, 'sim', 'index.html'), 'utf8');
    expect(simHtml).toContain('href="/paper-airplane/planes/dart/"');
  });
});
