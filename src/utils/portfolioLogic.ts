import type { ProjectCategory, ProjectDraftInput, WebProject } from '../types/portfolio';

export interface EclipseMotion {
  progress: number;
  scale: number;
  offsetY: number;
  rimOpacity: number;
}

export interface FileValidationResult {
  valid: boolean;
  reason?: 'type' | 'size';
}

export interface HudEnergyState {
  boosts: number;
  isBoosted: boolean;
  heartsFilled: number;
  leftDots: number;
  rightDots: number;
  scoreCode: string;
}

export interface ProjectDraftValidation {
  valid: boolean;
  missingFields: Array<'title' | 'summary' | 'year' | 'role'>;
  invalidUrl: boolean;
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PORTRAIT_BYTES = 8 * 1024 * 1024;

export function getHudEnergyState(pings: number): HudEnergyState {
  const safePings = Math.max(0, Math.floor(pings));
  const isBoosted = safePings > 0;
  return {
    boosts: safePings,
    isBoosted,
    heartsFilled: isBoosted ? 4 : 3,
    leftDots: isBoosted ? 5 : 2,
    rightDots: isBoosted ? 6 : 2,
    scoreCode: String(202600 + safePings).padStart(6, '0'),
  };
}

export function filterProjects(
  projects: readonly WebProject[],
  category: ProjectCategory
): WebProject[] {
  if (category === 'all') {
    return [...projects];
  }
  return projects.filter((project) => project.category === category);
}

export function stepProjectIndex(
  currentId: string,
  direction: 1 | -1,
  visibleProjects: readonly WebProject[]
): string | null {
  if (visibleProjects.length === 0) {
    return null;
  }
  const currentIndex = visibleProjects.findIndex((item) => item.id === currentId);
  if (currentIndex === -1) {
    return visibleProjects[0].id;
  }
  const nextIndex =
    (currentIndex + direction + visibleProjects.length) % visibleProjects.length;
  return visibleProjects[nextIndex].id;
}

export function computeEclipseMotion(
  scrollY: number,
  viewportHeight: number
): EclipseMotion {
  const safeHeight = Math.max(viewportHeight, 320);
  const rawProgress = scrollY / safeHeight;
  const progress = Math.min(1, Math.max(0, Number.isFinite(rawProgress) ? rawProgress : 0));

  return {
    progress,
    scale: Number((1 + progress * 0.24).toFixed(4)),
    offsetY: Number((progress * -48).toFixed(2)),
    rimOpacity: Number((0.72 - progress * 0.34).toFixed(3)),
  };
}

export function formatProjectCount(count: number): string {
  const normalized = Math.max(0, Math.floor(count));
  return String(normalized).padStart(2, '0');
}

export function validatePortraitFile(file: { type: string; size: number }): FileValidationResult {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return { valid: false, reason: 'type' };
  }
  if (file.size <= 0 || file.size > MAX_PORTRAIT_BYTES) {
    return { valid: false, reason: 'size' };
  }
  return { valid: true };
}

export function sanitizeExternalUrl(raw?: string): string | null {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function parseStackTags(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const cleaned = part.trim();
    if (!cleaned) {
      continue;
    }
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  }
  return result;
}

export function validateProjectDraft(draft: ProjectDraftInput): ProjectDraftValidation {
  const missingFields: ProjectDraftValidation['missingFields'] = [];
  if (!draft.title.trim()) {
    missingFields.push('title');
  }
  if (!draft.summary.trim()) {
    missingFields.push('summary');
  }
  if (!draft.year.trim()) {
    missingFields.push('year');
  }
  if (!draft.role.trim()) {
    missingFields.push('role');
  }
  const hasRawUrl = Boolean(draft.repoUrl && draft.repoUrl.trim().length > 0);
  const hasRawLiveUrl = Boolean(draft.liveUrl && draft.liveUrl.trim().length > 0);
  const invalidUrl =
    (hasRawUrl && sanitizeExternalUrl(draft.repoUrl) === null) ||
    (hasRawLiveUrl && sanitizeExternalUrl(draft.liveUrl) === null);

  return {
    valid: missingFields.length === 0 && !invalidUrl,
    missingFields,
    invalidUrl,
  };
}

export function buildCustomProject(
  draft: ProjectDraftInput,
  options: {
    indexNumber: number;
    categoryLabel: string;
    defaultProblem: string;
    defaultSolution: string;
    defaultRepoLabel: string;
    idOverride?: string;
  }
): WebProject {
  const stack = parseStackTags(draft.stackRaw);
  const normalizedStack = stack.length > 0 ? stack : ['Web UI'];
  const safeRepoUrl = sanitizeExternalUrl(draft.repoUrl) ?? undefined;
  const safeLiveUrl = sanitizeExternalUrl(draft.liveUrl) ?? undefined;
  const trimmedTitle = draft.title.trim();
  const trimmedSummary = draft.summary.trim();
  const trimmedRole = draft.role.trim();
  const trimmedYear = draft.year.trim();
  const problem = draft.problem.trim() || options.defaultProblem;
  const solution = draft.solution.trim() || options.defaultSolution;
  const galleryUrls = (draft.galleryUrls ?? [])
    .map((url) => (typeof url === 'string' ? url.trim() : ''))
    .filter(Boolean)
    .slice(0, 8);

  return {
    id: draft.id ?? options.idOverride ?? `custom-${Date.now()}`,
    indexLabel: formatProjectCount(options.indexNumber),
    title: trimmedTitle,
    category: draft.category,
    categoryLabel: options.categoryLabel,
    year: trimmedYear,
    role: trimmedRole,
    summary: trimmedSummary,
    problem,
    solution,
    stack: normalizedStack,
    layers: [
      {
        layer: '01 · Interface',
        tech: normalizedStack[0] ?? 'HTML / CSS',
        detail: trimmedRole,
      },
      {
        layer: '02 · Core Flow',
        tech: normalizedStack[1] ?? normalizedStack[0] ?? 'Logic',
        detail: trimmedSummary.slice(0, 72),
      },
      {
        layer: '03 · Delivery',
        tech: normalizedStack[2] ?? options.categoryLabel,
        detail: `${options.categoryLabel} · ${trimmedYear}`,
      },
    ],
    repoLabel: options.defaultRepoLabel,
    repoUrl: safeRepoUrl,
    ...(safeLiveUrl ? { liveUrl: safeLiveUrl } : {}),
    imageUrl: draft.imageUrl || undefined,
    ...(galleryUrls.length > 0 ? { galleryUrls } : {}),
    isCustom: true,
  };
}

export function mergeProjectsWithCustom(
  baseProjects: readonly WebProject[],
  customProjects: readonly WebProject[],
  categoryLabels: Record<ProjectCategory, string>
): WebProject[] {
  const customById = new Map(customProjects.map((project) => [project.id, project]));
  const baseIds = new Set(baseProjects.map((project) => project.id));
  const combined = [
    // A custom entry with the same id replaces the original project in place.
    ...baseProjects.map((project) => customById.get(project.id) ?? project),
    ...customProjects
      .filter((project) => !baseIds.has(project.id))
      .map((project) => ({
        ...project,
        categoryLabel: categoryLabels[project.category] ?? project.categoryLabel,
        isCustom: true,
      })),
  ];

  return combined.map((project, index) => ({
    ...project,
    indexLabel: formatProjectCount(index + 1),
  }));
}

export function parseStoredCustomProjects(rawJson: string | null): WebProject[] {
  if (!rawJson) {
    return [];
  }
  try {
    const parsed = JSON.parse(rawJson);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is WebProject => {
      if (!item || typeof item !== 'object') {
        return false;
      }
      const candidate = item as Partial<WebProject>;
      return (
        typeof candidate.id === 'string' &&
        typeof candidate.title === 'string' &&
        typeof candidate.summary === 'string' &&
        typeof candidate.year === 'string' &&
        typeof candidate.role === 'string' &&
        (candidate.category === 'fullstack' ||
          candidate.category === 'frontend' ||
          candidate.category === 'systems') &&
        Array.isArray(candidate.stack) &&
        Array.isArray(candidate.layers)
      );
    });
  } catch {
    return [];
  }
}

function studioRouteSegments(pathname: string, hash: string): string[] {
  const normalizedHash = hash.replace(/^#/, '').replace(/\/+$/, '').toLowerCase();
  const source = normalizedHash || pathname.replace(/\/+$/, '').toLowerCase();
  return source.split('/').filter(Boolean);
}

export function isHiddenStudioRoute(pathname: string, hash: string): boolean {
  const [root] = studioRouteSegments(pathname, hash);
  return root === 'admin' || root === 'local-studio';
}

/**
 * Reads the project id from a studio deep link such as `#/admin/custom-123`
 * so the studio can open that project in the edit form.
 */
export function parseStudioEditId(pathname: string, hash: string): string | null {
  const [root, ...rest] = studioRouteSegments(pathname, hash);
  if (root !== 'admin' && root !== 'local-studio') {
    return null;
  }
  const joined = rest.join('/');
  return joined ? decodeURIComponent(joined) : null;
}

export function isLocalStudioAllowed(hostname: string, isDevServer: boolean): boolean {
  if (isDevServer) {
    return true;
  }
  const host = hostname.trim().toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '[::1]' ||
    host === '::1' ||
    host.endsWith('.local')
  );
}

