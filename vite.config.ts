import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import type { Plugin, ViteDevServer } from 'vite';
import {defineConfig} from 'vite';

const MAX_BODY_BYTES = 14 * 1024 * 1024;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const ALLOWED_CATEGORIES = new Set(['fullstack', 'frontend', 'systems']);

function sanitizeSlug(raw: unknown): string {
  const cleaned = String(raw ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `project-${Date.now()}`;
}

function sanitizeImagePath(raw: unknown, safeId: string, assetsDir: string): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) {
    return undefined;
  }
  const trimmed = raw.trim();
  if (trimmed.startsWith('/assets/projects/')) {
    const fileName = path.basename(trimmed);
    if (/^[a-z0-9-]+\.(png|jpg|jpeg|webp)$/i.test(fileName)) {
      return `/assets/projects/${fileName}`;
    }
    return undefined;
  }

  const match = trimmed.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    return undefined;
  }
  const rawExt = match[1].toLowerCase();
  const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > MAX_IMAGE_BYTES) {
    return undefined;
  }

  fs.mkdirSync(assetsDir, { recursive: true });
  const fileName = `${safeId}.${ext}`;
  const outPath = path.resolve(assetsDir, fileName);
  if (!outPath.startsWith(assetsDir + path.sep)) {
    return undefined;
  }
  fs.writeFileSync(outPath, buffer);
  return `/assets/projects/${fileName}`;
}

function sanitizeRepoUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) {
    return undefined;
  }
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function cleanupOrphanedProjectImages(projects: Array<{ imageUrl?: string }>, assetsDir: string): void {
  if (!fs.existsSync(assetsDir)) {
    return;
  }
  const activeFiles = new Set(
    projects
      .map((p) => p.imageUrl)
      .filter((u): u is string => typeof u === 'string' && u.startsWith('/assets/projects/'))
      .map((u) => path.basename(u))
  );
  for (const entry of fs.readdirSync(assetsDir)) {
    if (!activeFiles.has(entry)) {
      const target = path.resolve(assetsDir, entry);
      if (target.startsWith(assetsDir + path.sep) && fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
  }
}

function localStudioPlugin(rootDir: string): Plugin {
  const dataFile = path.resolve(rootDir, 'src/data/customProjects.ts');
  const assetsDir = path.resolve(rootDir, 'public/assets/projects');

  return {
    name: 'void-folio-local-studio',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      server.middlewares.use('/__local-studio/projects', (req, res, next) => {
        if (req.method !== 'POST') {
          if (req.method === 'GET') {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true }));
            return;
          }
          next();
          return;
        }

        let totalBytes = 0;
        const chunks: Buffer[] = [];
        let aborted = false;

        req.on('data', (chunk: Buffer) => {
          totalBytes += chunk.length;
          if (totalBytes > MAX_BODY_BYTES) {
            aborted = true;
            res.statusCode = 413;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Payload too large' }));
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });

        req.on('end', () => {
          if (aborted) {
            return;
          }
          try {
            const payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            if (!payload || !Array.isArray(payload.projects)) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: 'Invalid projects payload' }));
              return;
            }

            const sanitized = payload.projects
              .filter((item: unknown): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
              .map((item: Record<string, unknown>, idx: number) => {
                const safeId = sanitizeSlug(item.id);
                const category = ALLOWED_CATEGORIES.has(String(item.category))
                  ? String(item.category)
                  : 'fullstack';
                const stack = Array.isArray(item.stack)
                  ? item.stack.map((s) => String(s).trim()).filter(Boolean)
                  : ['Web UI'];
                const layers = Array.isArray(item.layers)
                  ? item.layers
                      .filter((l): l is Record<string, unknown> => Boolean(l && typeof l === 'object'))
                      .map((l) => ({
                        layer: String(l.layer ?? ''),
                        tech: String(l.tech ?? ''),
                        detail: String(l.detail ?? ''),
                      }))
                  : [];

                return {
                  id: safeId,
                  indexLabel: String(idx + 1).padStart(2, '0'),
                  title: String(item.title ?? '').trim(),
                  category,
                  categoryLabel: String(item.categoryLabel ?? category).trim(),
                  year: String(item.year ?? '2026').trim(),
                  role: String(item.role ?? '').trim(),
                  summary: String(item.summary ?? '').trim(),
                  problem: String(item.problem ?? '').trim(),
                  solution: String(item.solution ?? '').trim(),
                  stack: stack.length > 0 ? stack : ['Web UI'],
                  layers,
                  repoLabel: String(item.repoLabel ?? 'Project Link').trim(),
                  ...(sanitizeRepoUrl(item.repoUrl) ? { repoUrl: sanitizeRepoUrl(item.repoUrl) } : {}),
                  ...(sanitizeImagePath(item.imageUrl, safeId, assetsDir)
                    ? { imageUrl: sanitizeImagePath(item.imageUrl, safeId, assetsDir) }
                    : {}),
                  isCustom: true,
                };
              })
              .filter((item: { title: string; summary: string }) => item.title && item.summary);

            cleanupOrphanedProjectImages(sanitized, assetsDir);

            const fileContent = [
              "import type { WebProject } from '../types/portfolio';",
              '',
              `export const CUSTOM_PROJECTS: WebProject[] = ${JSON.stringify(sanitized, null, 2)};`,
              '',
            ].join('\n');

            fs.writeFileSync(dataFile, fileContent, 'utf8');
            server.moduleGraph.invalidateAll();

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, projects: sanitized }));
          } catch {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'Failed to persist projects' }));
          }
        });
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      localStudioPlugin(__dirname),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
