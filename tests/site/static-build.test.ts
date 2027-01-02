import { describe, it, expect } from 'vitest';
import { exec } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { PLANES, PLANE_ORDER } from '@/planes';

const execAsync = promisify(exec);
const ROOT = process.cwd();
const DIST = join(ROOT, 'dist');
const LESSON_IDS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'];

async function buildWithBase(basePath: string) {
  const env: NodeJS.ProcessEnv = { ...process.env, BASE_PATH: basePath };
  delete env.BASE_URL;
  await execAsync('npx astro build', {
    cwd: ROOT,
    env,
    maxBuffer: 10 * 1024 * 1024,
  });
}

describe('Seam 2 — Full Static Site Build (astro build)', () => {
  it('builds all 220 static Plane routes cleanly under root BASE_PATH="/"', { timeout: 240000 }, async () => {
    await buildWithBase('/');

    expect(existsSync(join(DIST, 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'learn', 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'sim', 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'records', 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'throw', 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'daily', 'index.html'))).toBe(true);
    expect(existsSync(join(DIST, 'passport', 'index.html'))).toBe(true);

    const homeHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
    expect(homeHtml).toContain('纸飞机博物馆');

    // Top nav has 5 tabs (馆藏 / 折纸打卡 / 原理 / 试飞 / 世界纪录), keeping /throw/ and /passport/ contextual
    const topbarMatch = homeHtml.match(/<header class="topbar">[\s\S]*?<\/header>/);
    expect(topbarMatch).not.toBeNull();
    const topbar = topbarMatch![0];
    const navMatch = topbar.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/);
    expect(navMatch).not.toBeNull();
    const navHrefs = [...navMatch![1].matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(navHrefs).toEqual(['/', '/daily/', '/learn/', '/sim/', '/records/']);
    expect(topbar).not.toContain('href="/throw/"');
    expect(topbar).not.toContain('href="/passport/"');

    // Fold check-in teaser strip on the homepage (server-rendered fallback before hydration)
    expect(topbar).toContain('折纸打卡');
    expect(homeHtml).toContain('class="dl-teaser"');
    expect(homeHtml).toContain('href="/daily/"');

    // Fold check-in page: every Plane is pickable, the on-device model ships with the site
    const dailyHtml = readFileSync(join(DIST, 'daily', 'index.html'), 'utf8');
    expect(dailyHtml).toContain('折纸打卡');
    expect(dailyHtml).toContain('随便抽一架');
    expect(dailyHtml.match(/class="pk-card"/g)?.length).toBe(PLANES.length);
    expect(existsSync(join(DIST, 'models', 'mobileclip_s0', 'vision_model_fp16.onnx'))).toBe(true);
    expect(existsSync(join(DIST, 'models', 'mobileclip_s0', 'LICENSE'))).toBe(true);

    // Passport: one badge slot per Plane
    const passportHtml = readFileSync(join(DIST, 'passport', 'index.html'), 'utf8');
    expect(passportHtml).toContain('飞行护照');
    expect(passportHtml.match(/class="pp-slot"/g)?.length).toBe(PLANES.length);

    // Paper-style catalog toolbar: purpose tabs, search, count, and sort control
    expect(homeHtml).toContain('排序');
    expect(homeHtml).toContain('默认排序');
    expect(homeHtml).toContain('搜索机名');
    expect(homeHtml).toContain(`共 ${PLANES.length} 架`);
    expect(homeHtml).not.toContain('theme-toggle');
    expect(homeHtml).not.toContain('PAR AVION');
    expect(homeHtml).not.toContain('fold-legend');

    // World Records page links directly to record-holding Planes
    const recordsHtml = readFileSync(join(DIST, 'records', 'index.html'), 'utf8');
    expect(recordsHtml).toContain('href="/planes/research/"');
    expect(recordsHtml).toContain('href="/planes/mach5/"');
    expect(recordsHtml).toContain('href="/planes/cheetah/"');
    expect(recordsHtml).toContain('href="/planes/suzanne/"');
    expect(recordsHtml).toContain('href="/planes/zerofighter/"');
    expect(recordsHtml).toContain('href="/planes/blackburn/"');
    expect(recordsHtml).toContain('href="/planes/blackburn94/"');

    // Lessons and throwing guides share peer tabs (飞行原理 / 投掷手法)
    const learnIndexHtml = readFileSync(join(DIST, 'learn', 'index.html'), 'utf8');
    expect(learnIndexHtml).toContain('class="peer-tabs"');
    expect(learnIndexHtml).toContain('飞行原理');
    expect(learnIndexHtml).toContain('投掷手法');
    expect(learnIndexHtml).toContain('href="/throw/"');
    expect(learnIndexHtml).not.toContain('companion-bar');
    expect(learnIndexHtml).toContain('href="/learn/01/"');
    expect(learnIndexHtml).toContain('href="/learn/11/"');

    const throwHtml = readFileSync(join(DIST, 'throw', 'index.html'), 'utf8');
    expect(throwHtml).toContain('class="peer-tabs"');
    expect(throwHtml).toContain('href="/learn/"');
    expect(throwHtml).toContain('href="/throw/"');

    // Plane detail pages: derived benchmark sidebar, Fold-Along Mode, cross-links, no rating meters
    const ringWingIds = new Set(PLANES.filter((p) => p.ringWing).map((p) => p.id));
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
      expect(html).toContain('FoldCheckIn');
      expect(html).toContain('href="/throw/"');
      expect(html).not.toContain('class="meters"');
      expect(html).toContain('<svg');

      if (ringWingIds.has(id)) {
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

  it('prefixes all internal links under subpath BASE_PATH="/paper-airplane/"', { timeout: 240000 }, async () => {
    await buildWithBase('/paper-airplane/');

    const homeHtml = readFileSync(join(DIST, 'index.html'), 'utf8');
    expect(homeHtml).toContain('href="/paper-airplane/planes/suzanne/"');
    expect(homeHtml).toContain('href="/paper-airplane/planes/mach5/"');
    expect(homeHtml).toContain('href="/paper-airplane/planes/zerofighter/"');
    expect(homeHtml).toContain('href="/paper-airplane/learn/"');
    expect(homeHtml).toContain('href="/paper-airplane/sim/"');
    expect(homeHtml).toContain('href="/paper-airplane/records/"');
    expect(homeHtml).toContain('href="/paper-airplane/daily/"');
    const passportSubHtml = readFileSync(join(DIST, 'passport', 'index.html'), 'utf8');
    expect(passportSubHtml).toContain('href="/paper-airplane/planes/dart/#fold"');
    const dailySubHtml = readFileSync(join(DIST, 'daily', 'index.html'), 'utf8');
    expect(dailySubHtml).toContain('href="/paper-airplane/planes/dart/#fold"');
    expect(existsSync(join(DIST, 'models', 'mobileclip_s0', 'vision_model_fp16.onnx'))).toBe(true);

    const learnHtml = readFileSync(join(DIST, 'learn', 'index.html'), 'utf8');
    expect(learnHtml).toContain('href="/paper-airplane/throw/"');
    expect(learnHtml).toContain('href="/paper-airplane/learn/01/"');

    const suzanneHtml = readFileSync(join(DIST, 'planes', 'suzanne', 'index.html'), 'utf8');
    expect(suzanneHtml).toContain('href="/paper-airplane/sim/?plane=suzanne"');
    expect(suzanneHtml).toMatch(
      /href="\/paper-airplane\/sim\/\?plane=suzanne(?:&|&amp;|&#38;)preset=dist(?:&|&amp;|&#38;)elev=/,
    );
    expect(suzanneHtml).toContain('href="/paper-airplane/"');
    expect(suzanneHtml).toContain('href="/paper-airplane/throw/"');
    expect(suzanneHtml).toContain('href="/paper-airplane/learn/03/"');
    expect(suzanneHtml).toContain('href="/paper-airplane/records/"');

    const simHtml = readFileSync(join(DIST, 'sim', 'index.html'), 'utf8');
    expect(simHtml).toContain('href="/paper-airplane/planes/dart/"');
  });
});
