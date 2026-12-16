import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, Layers, Monitor, X } from 'lucide-react';
import type {
  InspectMode,
  PortfolioCopy,
  ProjectCategory,
  WebProject,
} from '../types/portfolio';
import {
  filterProjects,
  mergeProjectsWithCustom,
  sanitizeExternalUrl,
  stepProjectIndex,
} from '../utils/portfolioLogic';
import { ProjectVisual } from './ProjectVisual';

interface WorkSectionProps {
  copy: PortfolioCopy['work'];
  customProjects: WebProject[];
}

const FILTER_CATEGORIES: ProjectCategory[] = ['all', 'fullstack', 'frontend', 'systems'];

export function WorkSection({ copy, customProjects }: WorkSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [featuredMode, setFeaturedMode] = useState<InspectMode>('preview');
  const [modalMode, setModalMode] = useState<InspectMode>('preview');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalShotIndex, setModalShotIndex] = useState(0);

  const allProjects = useMemo(
    () => mergeProjectsWithCustom(copy.projects, customProjects, copy.filterLabels),
    [copy.projects, customProjects, copy.filterLabels]
  );

  const featuredProject = allProjects.find((p) => p.featured) ?? allProjects[0];
  const visibleProjects = filterProjects(allProjects, activeCategory);
  const activeProject: WebProject | null =
    selectedId === null
      ? null
      : allProjects.find((item) => item.id === selectedId) ?? null;

  const activeShots = useMemo(() => {
    if (!activeProject) {
      return [];
    }
    return [activeProject.imageUrl, ...(activeProject.galleryUrls ?? [])].filter(
      (url): url is string => typeof url === 'string' && url.length > 0
    );
  }, [activeProject]);

  const activeShot = activeShots[Math.min(modalShotIndex, Math.max(0, activeShots.length - 1))];

  useEffect(() => {
    setModalShotIndex(0);
  }, [selectedId]);

  useEffect(() => {
    if (selectedId === null) {
      return;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedId(null);
      } else if (event.key === 'ArrowRight') {
        const nextId = stepProjectIndex(selectedId, 1, visibleProjects);
        if (nextId !== null) {
          setSelectedId(nextId);
        }
      } else if (event.key === 'ArrowLeft') {
        const prevId = stepProjectIndex(selectedId, -1, visibleProjects);
        if (prevId !== null) {
          setSelectedId(prevId);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedId, visibleProjects]);

  const openProjectModal = (projectId: string, initialMode: InspectMode = 'preview') => {
    setModalMode(initialMode);
    setModalShotIndex(0);
    setSelectedId(projectId);
  };

  const activeRepoHref = activeProject ? sanitizeExternalUrl(activeProject.repoUrl) : null;

  return (
    <section id="work" className="section-void">
      <div className="container-void">
        <div className="work-section-head">
          <div>
            <h2 className="section-heading">{copy.sectionTitle}</h2>
            <p className="section-lead">{copy.sectionSub}</p>
          </div>
        </div>

        {/* Container Style 1: Asymmetric Featured Case Study directly on Void */}
        <article className="featured-case">
          <div className="featured-visual-col">
            <div className="inspector-bar">
              <span className="mono meta-quiet">{copy.featuredLabel}</span>
              <div className="mode-segmented" role="group" aria-label="Inspector Mode">
                <button
                  type="button"
                  className={featuredMode === 'preview' ? 'is-active' : ''}
                  aria-pressed={featuredMode === 'preview'}
                  onClick={() => setFeaturedMode('preview')}
                >
                  <Monitor size={14} aria-hidden="true" />
                  <span>{copy.modePreview}</span>
                </button>
                <button
                  type="button"
                  className={featuredMode === 'architecture' ? 'is-active' : ''}
                  aria-pressed={featuredMode === 'architecture'}
                  onClick={() => setFeaturedMode('architecture')}
                >
                  <Layers size={14} aria-hidden="true" />
                  <span>{copy.modeArchitecture}</span>
                </button>
              </div>
            </div>

            <div className="featured-frame hud-bracket-frame">
              <ProjectVisual project={featuredProject} mode={featuredMode} idPrefix="featured" />
            </div>
          </div>

          <div className="featured-info-col">
            <div className="project-meta-line mono">
              <span>{featuredProject.categoryLabel}</span>
              <span aria-hidden="true">&middot;</span>
              <span>{featuredProject.role}</span>
            </div>

            <h3 className="featured-title">{featuredProject.title}</h3>
            <p className="featured-summary">{featuredProject.summary}</p>

            <div className="stack-inline-list mono">
              {featuredProject.stack.join(' · ')}
            </div>

            <div className="featured-actions">
              <button
                type="button"
                className="btn-solid"
                onClick={() => openProjectModal(featuredProject.id, featuredMode)}
              >
                {copy.inspectBtn}
                <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>

        {/* Container Style 2: Interactive Project Ledger (bordered table rows on --ink) */}
        <div className="ledger-block">
          <div className="ledger-toolbar">
            <div className="filter-tabs" role="tablist" aria-label="Filter Web Projects">
              {FILTER_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === category}
                  className={`filter-tab ${activeCategory === category ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory(category)}
                >
                  {copy.filterLabels[category]}
                </button>
              ))}
            </div>
          </div>

          <div className="project-ledger">
            <div className="ledger-header mono" aria-hidden="true">
              <span>{copy.tableHeaders.project}</span>
              <span>{copy.tableHeaders.scope}</span>
              <span>{copy.tableHeaders.stack}</span>
              <span className="text-right">{copy.tableHeaders.year}</span>
            </div>

            {visibleProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                className="ledger-row"
                onClick={() => openProjectModal(project.id, 'preview')}
              >
                <div className="ledger-col-main">
                  <span className="mono ledger-index">{project.indexLabel}</span>
                  <div>
                    <span className="ledger-title">{project.title}</span>
                    <span className="ledger-desc">{project.summary}</span>
                  </div>
                </div>

                <div className="ledger-col-scope mono">{project.categoryLabel}</div>
                <div className="ledger-col-stack mono">{project.stack.join(' · ')}</div>
                <div className="ledger-col-year mono tabular">
                  <span>{project.year}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeProject && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedId(null);
            }
          }}
        >
          <div className="modal-panel">
            <div className="modal-topbar">
              <div className="mode-segmented" role="group" aria-label="Modal View Mode">
                <button
                  type="button"
                  className={modalMode === 'preview' ? 'is-active' : ''}
                  aria-pressed={modalMode === 'preview'}
                  onClick={() => setModalMode('preview')}
                >
                  <Monitor size={14} aria-hidden="true" />
                  <span>{copy.modePreview}</span>
                </button>
                <button
                  type="button"
                  className={modalMode === 'architecture' ? 'is-active' : ''}
                  aria-pressed={modalMode === 'architecture'}
                  onClick={() => setModalMode('architecture')}
                >
                  <Layers size={14} aria-hidden="true" />
                  <span>{copy.modeArchitecture}</span>
                </button>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedId(null)}
                aria-label={copy.modal.closeLabel}
              >
                <span>{copy.modal.closeLabel}</span>
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="modal-visual-box hud-bracket-frame">
              <ProjectVisual
                project={activeProject}
                mode={modalMode}
                idPrefix="modal"
                imageOverride={modalMode === 'preview' ? activeShot : undefined}
              />
            </div>

            {modalMode === 'preview' && activeShots.length > 1 && (
              <div
                className="modal-gallery"
                role="group"
                aria-label={`${activeProject.title} screenshot`}
              >
                {activeShots.map((url, index) => (
                  <button
                    key={`${index}-${url.slice(-20)}`}
                    type="button"
                    className={`modal-gallery-thumb ${index === modalShotIndex ? 'is-active' : ''}`}
                    aria-label={`${activeProject.title} screenshot ${index + 1}`}
                    aria-pressed={index === modalShotIndex}
                    onClick={() => setModalShotIndex(index)}
                  >
                    <img src={url} alt="" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}

            <div className="modal-body">
              <div className="project-meta-line mono">
                <span>{activeProject.categoryLabel}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{activeProject.year}</span>
                <span aria-hidden="true">&middot;</span>
                <span>{activeProject.role}</span>
              </div>

              <h3 id="project-modal-title" className="modal-title">
                {activeProject.title}
              </h3>

              <div className="modal-two-col">
                <div>
                  <h4 className="mono modal-sublabel">{copy.modal.problemLabel}</h4>
                  <p className="modal-prose">{activeProject.problem}</p>
                </div>
                <div>
                  <h4 className="mono modal-sublabel">{copy.modal.solutionLabel}</h4>
                  <p className="modal-prose">{activeProject.solution}</p>
                </div>
              </div>

              <div className="modal-layers-section">
                <h4 className="mono modal-sublabel">{copy.modal.architectureLabel}</h4>
                <div className="modal-layers-list">
                  {activeProject.layers.map((layer) => (
                    <div key={layer.layer} className="modal-layer-row">
                      <span className="mono layer-name">{layer.layer}</span>
                      <span className="mono layer-tech">{layer.tech}</span>
                      <span className="layer-detail">{layer.detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="modal-links-bar">
                {activeRepoHref ? (
                  <a
                    href={activeRepoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline"
                  >
                    <span>{copy.modal.visitLinkLabel}</span>
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                ) : (
                  <p className="mono modal-repo-note">
                    {activeProject.repoLabel} — {copy.modal.repoMissingNote}
                  </p>
                )}
              </div>
            </div>

            <div className="modal-footer-nav">
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  const prevId = stepProjectIndex(activeProject.id, -1, visibleProjects);
                  if (prevId !== null) {
                    setSelectedId(prevId);
                  }
                }}
              >
                &larr; {copy.modal.prevLabel}
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => {
                  const nextId = stepProjectIndex(activeProject.id, 1, visibleProjects);
                  if (nextId !== null) {
                    setSelectedId(nextId);
                  }
                }}
              >
                {copy.modal.nextLabel} &rarr;
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
