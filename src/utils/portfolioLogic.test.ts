import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCustomProject,
  computeEclipseMotion,
  filterProjects,
  formatProjectCount,
  getHudEnergyState,
  isHiddenStudioRoute,
  isLocalStudioAllowed,
  mergeProjectsWithCustom,
  parseStackTags,
  parseStudioEditId,
  parseStoredCustomProjects,
  sanitizeExternalUrl,
  stepProjectIndex,
  validatePortraitFile,
  validateProjectDraft,
} from './portfolioLogic';
import type { WebProject } from '../types/portfolio';
import { clampCropPan, getCropDisplayScale, getRotatedSize } from './imageCrop';

const SAMPLE_PROJECTS: WebProject[] = [
  {
    id: 'studi-independen',
    indexLabel: '01',
    title: 'Studi Independen',
    category: 'fullstack',
    categoryLabel: 'Full-Stack',
    year: '2026',
    role: 'Full-Stack Web',
    summary: 'Web app',
    problem: 'Problem',
    solution: 'Solution',
    stack: ['SQL', 'JavaScript'],
    layers: [],
    repoLabel: 'GitHub',
  },
  {
    id: 'pkm',
    indexLabel: '02',
    title: 'PKM Web',
    category: 'systems',
    categoryLabel: 'Systems',
    year: '2026',
    role: 'Web Architect',
    summary: 'Prototype',
    problem: 'Problem',
    solution: 'Solution',
    stack: ['Python', 'HTML/CSS'],
    layers: [],
    repoLabel: 'GitHub',
  },
  {
    id: 'ui-lab',
    indexLabel: '03',
    title: 'UI Lab',
    category: 'frontend',
    categoryLabel: 'Frontend',
    year: '2025',
    role: 'Frontend',
    summary: 'Responsive layout',
    problem: 'Problem',
    solution: 'Solution',
    stack: ['CSS', 'JavaScript'],
    layers: [],
    repoLabel: 'GitHub',
  },
];

test('filterProjects returns all items for "all" and filters by category accurately', () => {
  assert.equal(filterProjects(SAMPLE_PROJECTS, 'all').length, 3);
  assert.deepEqual(
    filterProjects(SAMPLE_PROJECTS, 'fullstack').map((p) => p.id),
    ['studi-independen']
  );
  assert.deepEqual(
    filterProjects(SAMPLE_PROJECTS, 'frontend').map((p) => p.id),
    ['ui-lab']
  );
  assert.deepEqual(
    filterProjects(SAMPLE_PROJECTS, 'systems').map((p) => p.id),
    ['pkm']
  );
});

test('stepProjectIndex wraps cleanly forward and backward across visible projects', () => {
  assert.equal(stepProjectIndex('studi-independen', 1, SAMPLE_PROJECTS), 'pkm');
  assert.equal(stepProjectIndex('ui-lab', 1, SAMPLE_PROJECTS), 'studi-independen');
  assert.equal(stepProjectIndex('studi-independen', -1, SAMPLE_PROJECTS), 'ui-lab');
  assert.equal(stepProjectIndex('missing', 1, SAMPLE_PROJECTS), 'studi-independen');
  assert.equal(stepProjectIndex('studi-independen', 1, []), null);
});

test('computeEclipseMotion bounds scroll progress and derives smooth transforms', () => {
  const top = computeEclipseMotion(0, 900);
  assert.equal(top.progress, 0);
  assert.equal(top.scale, 1);
  assert.equal(top.offsetY, 0);

  const mid = computeEclipseMotion(450, 900);
  assert.equal(mid.progress, 0.5);
  assert.ok(mid.scale > 1 && mid.scale < 1.24);
  assert.equal(mid.offsetY, -24);

  const beyond = computeEclipseMotion(3000, 900);
  assert.equal(beyond.progress, 1);
  assert.equal(beyond.scale, 1.24);
  assert.equal(beyond.offsetY, -48);
});

test('formatProjectCount pads single-digit project counts', () => {
  assert.equal(formatProjectCount(4), '04');
  assert.equal(formatProjectCount(12), '12');
  assert.equal(formatProjectCount(-2), '00');
});

test('validatePortraitFile enforces allowed image MIME types and 8MB cap', () => {
  assert.deepEqual(validatePortraitFile({ type: 'image/jpeg', size: 120_000 }), { valid: true });
  assert.deepEqual(validatePortraitFile({ type: 'image/webp', size: 512_000 }), { valid: true });
  assert.deepEqual(validatePortraitFile({ type: 'image/svg+xml', size: 12_000 }), {
    valid: false,
    reason: 'type',
  });
  assert.deepEqual(validatePortraitFile({ type: 'image/png', size: 9 * 1024 * 1024 }), {
    valid: false,
    reason: 'size',
  });
});

test('getHudEnergyState updates pixel hearts, gauges, and code on interaction', () => {
  const idle = getHudEnergyState(0);
  assert.equal(idle.isBoosted, false);
  assert.equal(idle.heartsFilled, 3);
  assert.equal(idle.leftDots, 2);

  const active = getHudEnergyState(2);
  assert.equal(active.isBoosted, true);
  assert.equal(active.heartsFilled, 4);
  assert.equal(active.rightDots, 6);
  assert.equal(active.scoreCode, '202602');
});

test('sanitizeExternalUrl only permits http and https URLs', () => {
  assert.equal(sanitizeExternalUrl('https://github.com/firmas/web'), 'https://github.com/firmas/web');
  assert.equal(sanitizeExternalUrl('http://localhost:3000'), 'http://localhost:3000/');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(sanitizeExternalUrl('not a url'), null);
  assert.equal(sanitizeExternalUrl('   '), null);
});

test('parseStackTags trims and deduplicates comma-separated tools', () => {
  assert.deepEqual(parseStackTags(' React , TypeScript, react, , SQL '), [
    'React',
    'TypeScript',
    'SQL',
  ]);
});

test('validateProjectDraft rejects blank required fields and invalid URLs', () => {
  const invalid = validateProjectDraft({
    title: '  ',
    category: 'frontend',
    year: '',
    role: 'Dev',
    summary: '   ',
    problem: '',
    solution: '',
    stackRaw: 'React',
    repoUrl: 'javascript:bad()',
  });
  assert.equal(invalid.valid, false);
  assert.deepEqual(invalid.missingFields, ['title', 'summary', 'year']);
  assert.equal(invalid.invalidUrl, true);

  const valid = validateProjectDraft({
    title: 'Portal Kampus',
    category: 'fullstack',
    year: '2026',
    role: 'Full-Stack Web',
    summary: 'Dashboard jadwal & tugas.',
    problem: '',
    solution: '',
    stackRaw: 'React, SQL',
    repoUrl: 'https://github.com/firmas/portal',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.missingFields, []);
  assert.equal(valid.invalidUrl, false);
});

test('buildCustomProject and mergeProjectsWithCustom generate indexed custom projects', () => {
  const built = buildCustomProject(
    {
      title: 'Katalog Produk Web',
      category: 'frontend',
      year: '2026',
      role: 'Frontend Dev',
      summary: 'Katalog responsif cepat.',
      problem: '',
      solution: '',
      stackRaw: 'React, CSS Grid, TypeScript',
      repoUrl: 'https://example.com/demo',
    },
    {
      indexNumber: 4,
      categoryLabel: 'Frontend',
      defaultProblem: 'Fallback problem',
      defaultSolution: 'Fallback solution',
      defaultRepoLabel: 'Demo',
      idOverride: 'custom-123',
    }
  );

  assert.equal(built.id, 'custom-123');
  assert.equal(built.isCustom, true);
  assert.equal(built.layers.length, 3);
  assert.equal(built.problem, 'Fallback problem');

  const merged = mergeProjectsWithCustom(SAMPLE_PROJECTS, [built], {
    all: 'Semua',
    fullstack: 'Full-Stack',
    frontend: 'Frontend',
    systems: 'Sistem & Riset',
  });
  assert.equal(merged.length, 4);
  assert.equal(merged[3].indexLabel, '04');
  assert.equal(merged[3].categoryLabel, 'Frontend');
});

test('parseStoredCustomProjects ignores corrupt JSON and invalid entries', () => {
  assert.deepEqual(parseStoredCustomProjects(null), []);
  assert.deepEqual(parseStoredCustomProjects('{not-valid-json'), []);
  const parsed = parseStoredCustomProjects(
    JSON.stringify([
      {
        id: 'custom-1',
        title: 'Valid',
        summary: 'Summary',
        year: '2026',
        role: 'Web',
        category: 'frontend',
        stack: ['HTML'],
        layers: [],
      },
      { id: 99, title: 'Invalid' },
    ])
  );
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].id, 'custom-1');
});

test('isHiddenStudioRoute matches hidden admin/local-studio routes and ignores portfolio routes', () => {
  assert.equal(isHiddenStudioRoute('/admin', ''), true);
  assert.equal(isHiddenStudioRoute('/', '#/admin'), true);
  assert.equal(isHiddenStudioRoute('/local-studio/', ''), true);
  assert.equal(isHiddenStudioRoute('/', '#/local-studio'), true);
  assert.equal(isHiddenStudioRoute('/', '#work'), false);
  assert.equal(isHiddenStudioRoute('/', ''), false);
});

test('parseStudioEditId reads the project id from studio deep links', () => {
  assert.equal(parseStudioEditId('/', '#/admin/custom-123'), 'custom-123');
  assert.equal(parseStudioEditId('/local-studio/pkm', ''), 'pkm');
  assert.equal(parseStudioEditId('/', '#/admin'), null);
  assert.equal(parseStudioEditId('/', '#work'), null);
});

test('mergeProjectsWithCustom replaces a base project in place when ids match', () => {
  const edited: WebProject = {
    ...SAMPLE_PROJECTS[1],
    title: 'PKM Web (revised)',
    isCustom: true,
  };
  const merged = mergeProjectsWithCustom(SAMPLE_PROJECTS, [edited], {
    all: 'Semua',
    fullstack: 'Full-Stack',
    frontend: 'Frontend',
    systems: 'Sistem & Riset',
  });
  assert.equal(merged.length, 3);
  assert.equal(merged[1].title, 'PKM Web (revised)');
  assert.equal(merged[1].indexLabel, '02');
});

test('isLocalStudioAllowed allows dev server or localhost hosts and blocks public hosts in prod', () => {
  assert.equal(isLocalStudioAllowed('localhost', false), true);
  assert.equal(isLocalStudioAllowed('127.0.0.1', false), true);
  assert.equal(isLocalStudioAllowed('firmas.github.io', false), false);
  assert.equal(isLocalStudioAllowed('firmas.github.io', true), true);
});

test('buildCustomProject keeps a trimmed gallery capped at eight images', () => {
  const gallery = Array.from({ length: 10 }, (_, i) => ` data:image/webp;base64,AAA${i} `);
  const built = buildCustomProject(
    {
      title: 'Galeri Proyek',
      category: 'frontend',
      year: '2026',
      role: 'Frontend Dev',
      summary: 'Proyek dengan banyak screenshot.',
      problem: '',
      solution: '',
      stackRaw: 'React',
      imageUrl: 'data:image/webp;base64,COVER',
      galleryUrls: ['  ', ...gallery],
    },
    {
      indexNumber: 1,
      categoryLabel: 'Frontend',
      defaultProblem: 'Fallback',
      defaultSolution: 'Fallback',
      defaultRepoLabel: 'Demo',
      idOverride: 'gallery-1',
    }
  );
  assert.equal(built.galleryUrls?.length, 8);
  assert.equal(built.galleryUrls?.[0], 'data:image/webp;base64,AAA0');
  assert.equal(built.imageUrl, 'data:image/webp;base64,COVER');
});

test('crop helpers swap rotated size, cover the frame, and clamp pan inside bounds', () => {
  assert.deepEqual(getRotatedSize(800, 400, 90), { width: 400, height: 800 });
  assert.deepEqual(getRotatedSize(800, 400, 180), { width: 800, height: 400 });

  const base = {
    sourceWidth: 800,
    sourceHeight: 400,
    frameWidth: 640,
    frameHeight: 400,
    rotation: 0 as const,
    zoom: 1,
  };
  // Cover scale fits height (400/400 = 1), leaving horizontal spare pan.
  assert.equal(getCropDisplayScale(base), 1);
  assert.deepEqual(clampCropPan(base, { x: 500, y: 500 }), { x: 80, y: 0 });
  assert.deepEqual(clampCropPan(base, { x: -999, y: -5 }), { x: -80, y: 0 });
  assert.equal(getCropDisplayScale({ ...base, zoom: 2 }), 2);
});


