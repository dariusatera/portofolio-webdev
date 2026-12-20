import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Layers,
  Monitor,
  X,
} from 'lucide-react';
import type {
  InspectMode,
  Language,
  PortfolioCopy,
  ProjectCategory,
  WebProject,
} from '../types/portfolio';
import {
  filterProjects,
  formatProjectCount,
  mergeProjectsWithCustom,
  sanitizeExternalUrl,
  stepProjectIndex,
} from '../utils/portfolioLogic';
import { ProjectVisual } from './ProjectVisual';

interface WorkSectionProps {
  copy: PortfolioCopy['work'];
  customProjects: WebProject[];
  lang: Language;
}

const FILTER_CATEGORIES: ProjectCategory[] = ['all', 'fullstack', 'frontend', 'systems'];

export function WorkSection({ copy, customProjects, lang }: WorkSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const [cardModes, setCardModes] = useState<Record<string, InspectMode>>({});
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [modalMode, setModalMode] = useState<InspectMode>('preview');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [modalShotIndex, setModalShotIndex] = useState(0);
  const [isDraggingTrack, setIsDraggingTrack] = useState(false);
  const carouselTrackRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const allProjects = useMemo(() => {
    const merged = mergeProjectsWithCustom(copy.projects, customProjects, copy.filterLabels);
    if (lang !== 'en') {
      return merged;
    }
    // Localization mapping: English variants win when present, original text is the fallback.
    return merged.map((project) => ({
      ...project,
      summary: project.summaryEn ?? project.summary,
      problem: project.problemEn ?? project.problem,
      solution: project.solutionEn ?? project.solution,
      repoLabel: project.repoLabelEn ?? project.repoLabel,
      layers: project.layers.map((layer) => ({
        ...layer,
        detail: layer.detailEn ?? layer.detail,
      })),
    }));
  }, [copy.projects, customProjects, copy.filterLabels, lang]);

  const visibleProjects = filterProjects(allProjects, activeCategory);
  const showOngoingCard = activeCategory === 'all';
  const totalCarouselCards = visibleProjects.length + (showOngoingCard ? 1 : 0);

  const getCardMode = (projectId: string): InspectMode => cardModes[projectId] ?? 'preview';

  const setCardMode = (projectId: string, mode: InspectMode) => {
    setCardModes((prev) => ({ ...prev, [projectId]: mode }));
  };

  const scrollToCard = (index: number) => {
    const track = carouselTrackRef.current;
    if (!track || totalCarouselCards === 0) {
      return;
    }
    const clampedIndex = Math.max(0, Math.min(index, totalCarouselCards - 1));
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const targetCard = track.children[clampedIndex] as HTMLElement | undefined;

    let targetLeft = 0;
    if (clampedIndex === totalCarouselCards - 1) {
      targetLeft = maxScroll;
    } else if (targetCard) {
      targetLeft = Math.min(maxScroll, Math.max(0, targetCard.offsetLeft));
    }

    track.scrollTo({
      left: targetLeft,
      behavior: 'smooth',
    });
    setActiveSlideIndex(clampedIndex);
  };

  const handleTrackScroll = () => {
    const track = carouselTrackRef.current;
    if (!track || track.children.length === 0) {
      return;
    }
    const scrollLeft = track.scrollLeft;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);

    if (scrollLeft <= 2) {
      setActiveSlideIndex(0);
      return;
    }
    if (maxScroll > 0 && scrollLeft >= maxScroll - 2) {
      setActiveSlideIndex(track.children.length - 1);
      return;
    }

    let closestIndex = 0;
    let minDistance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < track.children.length; i += 1) {
      const child = track.children[i] as HTMLElement;
      const distance = Math.abs(child.offsetLeft - scrollLeft);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }
    setActiveSlideIndex(closestIndex);
  };

  useEffect(() => {
    setActiveSlideIndex(0);
    if (carouselTrackRef.current) {
      carouselTrackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [activeCategory]);

  const handleTrackMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement;
    if (target.closest('button, a, input, select, textarea')) {
      return;
    }
    const track = carouselTrackRef.current;
    if (!track) {
      return;
    }
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
      moved: false,
    };
    setIsDraggingTrack(true);
  };

  useEffect(() => {
    if (!isDraggingTrack) {
      return;
    }

    const onWindowMouseMove = (event: globalThis.MouseEvent) => {
      const drag = dragStateRef.current;
      const track = carouselTrackRef.current;
      if (!drag.active || !track) {
        return;
      }
      const deltaX = event.clientX - drag.startX;
      if (Math.abs(deltaX) > 6) {
        drag.moved = true;
      }
      if (drag.moved) {
        event.preventDefault();
        track.scrollLeft = drag.startScrollLeft - deltaX;
      }
    };

    const onWindowMouseUp = () => {
      if (!dragStateRef.current.active) {
        return;
      }
      dragStateRef.current.active = false;
      setIsDraggingTrack(false);
      window.setTimeout(() => {
        dragStateRef.current.moved = false;
      }, 0);
    };

    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', onWindowMouseUp);
    return () => {
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('mouseup', onWindowMouseUp);
    };
  }, [isDraggingTrack]);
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
  const activeLiveHref = activeProject ? sanitizeExternalUrl(activeProject.liveUrl) : null;

  return (
    <section id="work" className="section-void">
      <div className="container-void">
        <div className="work-section-head">
          <div>
            <h2 className="section-heading">{copy.sectionTitle}</h2>
            <p className="section-lead">{copy.sectionSub}</p>
          </div>

          <div className="project-carousel-controls">
            <span className="mono meta-quiet tabular" aria-live="polite">
              {formatProjectCount(Math.min(activeSlideIndex + 1, Math.max(1, totalCarouselCards)))} /{' '}
              {formatProjectCount(totalCarouselCards)}
            </span>
            <div className="project-carousel-nav">
              <button
                type="button"
                className="carousel-nav-btn"
                onClick={() => scrollToCard(activeSlideIndex - 1)}
                disabled={activeSlideIndex <= 0}
                aria-label={copy.modal.prevLabel}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="carousel-nav-btn"
                onClick={() => scrollToCard(activeSlideIndex + 1)}
                disabled={activeSlideIndex >= totalCarouselCards - 1}
                aria-label={copy.modal.nextLabel}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Container Style 1: Interactive Project Card Carousel */}
        <div className="project-carousel-wrapper">
          <div
            ref={carouselTrackRef}
            className={`project-carousel-track${isDraggingTrack ? ' is-dragging' : ''}`}
            onScroll={handleTrackScroll}
            onMouseDown={handleTrackMouseDown}
            onDragStart={(e) => e.preventDefault()}
            role="region"
            aria-label={copy.sectionTitle}
          >
            {visibleProjects.map((project) => {
              const cardMode = getCardMode(project.id);
              const displayedStack = project.stack.slice(0, 4);
              const remainingStack = project.stack.length - displayedStack.length;

              return (
                <article key={project.id} className="project-card">
                  <div className="project-card-topbar">
                    <span className="mono meta-quiet">
                      {project.indexLabel} &middot; {project.year}
                    </span>

                    <div className="mode-segmented mode-segmented-sm" role="group" aria-label="Inspector Mode">
                      <button
                        type="button"
                        className={cardMode === 'preview' ? 'is-active' : ''}
                        aria-pressed={cardMode === 'preview'}
                        onClick={() => setCardMode(project.id, 'preview')}
                      >
                        <Monitor size={13} aria-hidden="true" />
                        <span>{copy.modePreview}</span>
                      </button>
                      <button
                        type="button"
                        className={cardMode === 'architecture' ? 'is-active' : ''}
                        aria-pressed={cardMode === 'architecture'}
                        onClick={() => setCardMode(project.id, 'architecture')}
                      >
                        <Layers size={13} aria-hidden="true" />
                        <span>{copy.modeArchitecture}</span>
                      </button>
                    </div>
                  </div>

                  <div
                    className="project-card-frame hud-bracket-frame"
                    role="button"
                    tabIndex={0}
                    aria-label={`${copy.inspectBtn}: ${project.title}`}
                    onClick={() => {
                      if (dragStateRef.current.moved) {
                        return;
                      }
                      openProjectModal(project.id, cardMode);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openProjectModal(project.id, cardMode);
                      }
                    }}
                  >
                    <ProjectVisual
                      project={project}
                      mode={cardMode}
                      idPrefix={`card-${project.id}`}
                    />
                  </div>

                  <div className="project-card-body">
                    <div className="project-meta-line mono">
                      <span>{project.categoryLabel}</span>
                      <span aria-hidden="true">&middot;</span>
                      <span>{project.role}</span>
                    </div>

                    <h3 className="project-card-title">{project.title}</h3>
                    <p className="project-card-summary">{project.summary}</p>

                    <div className="project-card-stack mono">
                      {displayedStack.map((tech) => (
                        <span key={tech} className="project-stack-pill">
                          {tech}
                        </span>
                      ))}
                      {remainingStack > 0 && (
                        <span className="project-stack-pill project-stack-more">
                          +{remainingStack}
                        </span>
                      )}
                    </div>

                    <div className="project-card-actions">
                      <button
                        type="button"
                        className="btn-solid"
                        onClick={() => {
                      if (dragStateRef.current.moved) {
                        return;
                      }
                      openProjectModal(project.id, cardMode);
                    }}
                      >
                        {copy.inspectBtn}
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {showOngoingCard && (
              <article className="project-card project-card-ongoing" aria-label="Ongoing Project">
                <div className="project-card-topbar">
                  <span className="mono meta-quiet">
                    {formatProjectCount(visibleProjects.length + 1)} &middot; ONGOING
                  </span>
                  <span className="ongoing-status-badge mono">
                    <span className="ongoing-pulse-dot" aria-hidden="true" />
                    <span>ONGOING</span>
                  </span>
                </div>

                <div className="project-card-frame project-ongoing-frame hud-bracket-frame">
                  <div className="ongoing-visual-inner">
                    <div className="ongoing-grid-bg" aria-hidden="true" />
                    <div className="ongoing-center-badge">
                      <Clock size={22} aria-hidden="true" />
                      <span className="mono ongoing-visual-label">ONGOING</span>
                    </div>
                  </div>
                </div>

                <div className="project-card-body">
                  <div className="project-meta-line mono">
                    <span>IN PROGRESS</span>
                    <span aria-hidden="true">&middot;</span>
                    <span>NEXT BUILD</span>
                  </div>

                  <h3 className="project-card-title">Ongoing</h3>
                  <p className="project-card-summary">
                    {lang === 'en'
                      ? 'The next web project is currently in the design and development phase.'
                      : 'Proyek web berikutnya sedang dalam tahap perancangan dan pengembangan.'}
                  </p>

                  <div className="project-card-stack mono">
                    <span className="project-stack-pill">Architecture</span>
                    <span className="project-stack-pill">UI System</span>
                    <span className="project-stack-pill">In Dev</span>
                  </div>

                  <div className="project-card-actions">
                    <span className="ongoing-cta-placeholder mono">
                      <Clock size={14} aria-hidden="true" />
                      <span>Ongoing</span>
                    </span>
                  </div>
                </div>
              </article>
            )}
          </div>

          {totalCarouselCards > 1 && (
            <div className="project-carousel-dots" role="tablist" aria-label="Project slides">
              {Array.from({ length: totalCarouselCards }).map((_, idx) => (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  role="tab"
                  aria-selected={activeSlideIndex === idx}
                  aria-label={`Slide ${idx + 1}`}
                  className={`carousel-dot ${activeSlideIndex === idx ? 'is-active' : ''}`}
                  onClick={() => scrollToCard(idx)}
                />
              ))}
            </div>
          )}
        </div>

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
                <div className="modal-links-group">
                  {activeLiveHref && (
                    <a
                      href={activeLiveHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-solid"
                    >
                      <span>{copy.modal.visitDemoLabel}</span>
                      <ExternalLink size={15} aria-hidden="true" />
                    </a>
                  )}
                  {activeRepoHref && (
                    <a
                      href={activeRepoHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline"
                    >
                      <span>{copy.modal.visitLinkLabel}</span>
                      <ExternalLink size={15} aria-hidden="true" />
                    </a>
                  )}
                  {!activeLiveHref && !activeRepoHref && (
                    <p className="mono modal-repo-note">
                      {activeProject.repoLabel} — {copy.modal.repoMissingNote}
                    </p>
                  )}
                </div>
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
