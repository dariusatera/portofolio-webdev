import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Download, ImagePlus, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import type {
  Language,
  PortfolioCopy,
  ProjectCategory,
  ProjectDraftInput,
  WebProject,
} from '../types/portfolio';
import {
  buildCustomProject,
  isLocalStudioAllowed,
  validatePortraitFile,
  validateProjectDraft,
} from '../utils/portfolioLogic';

interface LocalStudioPageProps {
  lang: Language;
  copy: PortfolioCopy['work'];
  baseProjects: WebProject[];
  customProjects: WebProject[];
  initialEditId?: string | null;
  onChangeLang: (lang: Language) => void;
  onUpdateCustomProjects: (projects: WebProject[]) => void;
  onExitStudio: () => void;
  onNotify: (message: string) => void;
}

const CATEGORY_OPTIONS: Array<Exclude<ProjectCategory, 'all'>> = [
  'fullstack',
  'frontend',
  'systems',
];

function createDraft(project: WebProject | null): ProjectDraftInput {
  if (!project) {
    return {
      title: '',
      category: 'fullstack',
      year: String(new Date().getFullYear()),
      role: '',
      summary: '',
      problem: '',
      solution: '',
      stackRaw: '',
      repoUrl: '',
      imageUrl: undefined,
    };
  }
  return {
    id: project.id,
    title: project.title,
    category: project.category,
    year: project.year,
    role: project.role,
    summary: project.summary,
    problem: project.problem,
    solution: project.solution,
    stackRaw: project.stack.join(', '),
    repoUrl: project.repoUrl ?? '',
    imageUrl: project.imageUrl,
  };
}

export function LocalStudioPage({
  lang,
  copy,
  baseProjects,
  customProjects,
  initialEditId,
  onChangeLang,
  onUpdateCustomProjects,
  onExitStudio,
  onNotify,
}: LocalStudioPageProps) {
  const formId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ProjectDraftInput>(() => createDraft(null));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const appliedEditIdRef = useRef<string | null>(null);

  const f = copy.addForm;

  /** Base projects with their saved edits applied, then newly added projects. */
  const studioProjects = useMemo(() => {
    const customById = new Map(customProjects.map((project) => [project.id, project]));
    const baseIds = new Set(baseProjects.map((project) => project.id));
    return [
      ...baseProjects.map((project) => customById.get(project.id) ?? project),
      ...customProjects.filter((project) => !baseIds.has(project.id)),
    ];
  }, [baseProjects, customProjects]);

  const overriddenIds = useMemo(
    () => new Set(customProjects.map((project) => project.id)),
    [customProjects]
  );

  useEffect(() => {
    if (!initialEditId || appliedEditIdRef.current === initialEditId) {
      return;
    }
    const target = studioProjects.find((project) => project.id === initialEditId);
    if (!target) {
      return;
    }
    appliedEditIdRef.current = initialEditId;
    setEditingId(target.id);
    setDraft(createDraft(target));
    setErrorMessage(null);
  }, [initialEditId, studioProjects]);
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const allowed = isLocalStudioAllowed(hostname, import.meta.env.DEV);

  if (!allowed) {
    return (
      <main className="studio-shell">
        <div className="container-void studio-locked-wrap">
          <div className="studio-locked-card hud-bracket-frame">
            <Lock size={28} aria-hidden="true" />
            <span className="mono meta-quiet">{f.studioLockedEyebrow}</span>
            <h1 className="studio-locked-title">{f.studioLockedTitle}</h1>
            <p className="studio-locked-desc">{f.studioLockedDesc}</p>
            <button type="button" className="btn-solid" onClick={onExitStudio}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{f.studioBackLink}</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  const persistProjectsToLocalFile = async (nextProjects: WebProject[]): Promise<WebProject[] | null> => {
    try {
      const response = await fetch('/__local-studio/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projects: nextProjects }),
      });
      if (!response.ok) {
        return null;
      }
      const data = (await response.json()) as { projects?: WebProject[] };
      return Array.isArray(data.projects) ? data.projects : nextProjects;
    } catch {
      return null;
    }
  };

  const handleImageSelect = (file: File | undefined) => {
    if (!file) {
      return;
    }
    const validation = validatePortraitFile({ type: file.type, size: file.size });
    if (!validation.valid) {
      setErrorMessage(validation.reason === 'size' ? f.imageErrorSize : f.imageErrorType);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, imageUrl: reader.result as string }));
        setErrorMessage(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setEditingId(null);
    setDraft(createDraft(null));
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateProjectDraft(draft);
    if (!validation.valid) {
      if (validation.missingFields.length > 0) {
        setErrorMessage(f.validationRequired);
      } else if (validation.invalidUrl) {
        setErrorMessage(f.validationUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setIsSaving(true);
    const isUpdate = editingId !== null;
    const nextIndex = isUpdate
      ? studioProjects.findIndex((item) => item.id === editingId) + 1
      : studioProjects.length + 1;

    const built = buildCustomProject(draft, {
      indexNumber: Math.max(1, nextIndex),
      categoryLabel: copy.filterLabels[draft.category],
      defaultProblem: f.defaultProblemFallback,
      defaultSolution: f.defaultSolutionFallback,
      defaultRepoLabel: f.defaultRepoLabel,
      idOverride: editingId ?? undefined,
    });

    const isStoredCustom = isUpdate && customProjects.some((item) => item.id === editingId);
    const nextList = isStoredCustom
      ? customProjects.map((item) => (item.id === editingId ? built : item))
      : [...customProjects, built];

    const persisted = await persistProjectsToLocalFile(nextList);
    setIsSaving(false);

    if (!persisted) {
      setErrorMessage(f.storageError);
      return;
    }

    onUpdateCustomProjects(persisted);
    resetForm();
    onNotify(isUpdate ? f.updatedToast : f.savedToast);
  };

  /** Removes a saved edit. For a base project this restores the original entry. */
  const handleDelete = async (projectId: string) => {
    const nextList = customProjects.filter((item) => item.id !== projectId);
    const persisted = await persistProjectsToLocalFile(nextList);
    if (!persisted) {
      setErrorMessage(f.storageError);
      return;
    }
    onUpdateCustomProjects(persisted);
    if (editingId === projectId) {
      resetForm();
    }
    onNotify(f.deletedToast);
  };

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(customProjects, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'customProjects.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="studio-shell">
      <div className="container-void">
        <header className="studio-topbar">
          <div>
            <span className="mono meta-quiet">{f.studioEyebrow}</span>
            <h1 className="studio-heading">
              {editingId ? f.editTitle : f.createTitle}
            </h1>
          </div>

          <div className="studio-topbar-actions">
            <div className="lang-switch" role="group" aria-label="Language switch studio">
              <button
                type="button"
                className={lang === 'id' ? 'is-active' : ''}
                aria-pressed={lang === 'id'}
                onClick={() => onChangeLang('id')}
              >
                ID
              </button>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                className={lang === 'en' ? 'is-active' : ''}
                aria-pressed={lang === 'en'}
                onClick={() => onChangeLang('en')}
              >
                EN
              </button>
            </div>

            <button type="button" className="btn-outline" onClick={onExitStudio}>
              <ArrowLeft size={15} aria-hidden="true" />
              <span>{f.studioBackLink}</span>
            </button>
          </div>
        </header>

        <div className="studio-grid">
          <section className="studio-card">
            <form className="project-form" onSubmit={handleSubmit} noValidate>
              {errorMessage && (
                <div className="form-error-banner" role="alert">
                  {errorMessage}
                </div>
              )}

              <div className="form-grid-two">
                <div className="form-field form-span-full">
                  <label htmlFor={`${formId}-name`} className="mono form-label">
                    {f.titleLabel}
                  </label>
                  <input
                    id={`${formId}-name`}
                    type="text"
                    className="form-input"
                    placeholder={f.titlePlaceholder}
                    value={draft.title}
                    onChange={(e) => {
                      setDraft((prev) => ({ ...prev, title: e.target.value }));
                      if (errorMessage) {
                        setErrorMessage(null);
                      }
                    }}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor={`${formId}-category`} className="mono form-label">
                    {f.categoryLabel}
                  </label>
                  <select
                    id={`${formId}-category`}
                    className="form-input"
                    value={draft.category}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        category: e.target.value as Exclude<ProjectCategory, 'all'>,
                      }))
                    }
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {copy.filterLabels[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor={`${formId}-year`} className="mono form-label">
                    {f.yearLabel}
                  </label>
                  <input
                    id={`${formId}-year`}
                    type="text"
                    className="form-input"
                    placeholder="2026"
                    maxLength={12}
                    value={draft.year}
                    onChange={(e) => setDraft((prev) => ({ ...prev, year: e.target.value }))}
                  />
                </div>

                <div className="form-field form-span-full">
                  <label htmlFor={`${formId}-role`} className="mono form-label">
                    {f.roleLabel}
                  </label>
                  <input
                    id={`${formId}-role`}
                    type="text"
                    className="form-input"
                    placeholder={f.rolePlaceholder}
                    value={draft.role}
                    onChange={(e) => setDraft((prev) => ({ ...prev, role: e.target.value }))}
                  />
                </div>

                <div className="form-field form-span-full">
                  <label htmlFor={`${formId}-summary`} className="mono form-label">
                    {f.summaryLabel}
                  </label>
                  <textarea
                    id={`${formId}-summary`}
                    rows={2}
                    className="form-input form-textarea"
                    placeholder={f.summaryPlaceholder}
                    value={draft.summary}
                    onChange={(e) => setDraft((prev) => ({ ...prev, summary: e.target.value }))}
                  />
                </div>

                <div className="form-field form-span-full">
                  <label htmlFor={`${formId}-stack`} className="mono form-label">
                    {f.stackLabel}
                  </label>
                  <input
                    id={`${formId}-stack`}
                    type="text"
                    className="form-input"
                    placeholder={f.stackPlaceholder}
                    value={draft.stackRaw}
                    onChange={(e) => setDraft((prev) => ({ ...prev, stackRaw: e.target.value }))}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor={`${formId}-problem`} className="mono form-label">
                    {f.problemLabel}
                  </label>
                  <textarea
                    id={`${formId}-problem`}
                    rows={2}
                    className="form-input form-textarea"
                    placeholder={f.problemPlaceholder}
                    value={draft.problem}
                    onChange={(e) => setDraft((prev) => ({ ...prev, problem: e.target.value }))}
                  />
                </div>

                <div className="form-field">
                  <label htmlFor={`${formId}-solution`} className="mono form-label">
                    {f.solutionLabel}
                  </label>
                  <textarea
                    id={`${formId}-solution`}
                    rows={2}
                    className="form-input form-textarea"
                    placeholder={f.solutionPlaceholder}
                    value={draft.solution}
                    onChange={(e) => setDraft((prev) => ({ ...prev, solution: e.target.value }))}
                  />
                </div>

                <div className="form-field form-span-full">
                  <label htmlFor={`${formId}-repo`} className="mono form-label">
                    {f.repoUrlLabel}
                  </label>
                  <input
                    id={`${formId}-repo`}
                    type="url"
                    className="form-input"
                    placeholder={f.repoUrlPlaceholder}
                    value={draft.repoUrl ?? ''}
                    onChange={(e) => setDraft((prev) => ({ ...prev, repoUrl: e.target.value }))}
                  />
                </div>

                <div className="form-field form-span-full">
                  <span className="mono form-label">{f.imageLabel}</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    aria-label={f.imageLabel}
                    onChange={(e) => handleImageSelect(e.target.files?.[0])}
                  />
                  <div className="form-image-picker">
                    {draft.imageUrl ? (
                      <div className="form-image-preview-wrap">
                        <img
                          src={draft.imageUrl}
                          alt={draft.title || f.imageLabel}
                          className="form-image-thumb"
                        />
                        <div className="form-image-actions">
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => fileInputRef.current?.click()}
                          >
                            <ImagePlus size={15} aria-hidden="true" />
                            <span>{f.imageChoose}</span>
                          </button>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => {
                              setDraft((prev) => ({ ...prev, imageUrl: undefined }));
                              if (fileInputRef.current) {
                                fileInputRef.current.value = '';
                              }
                            }}
                          >
                            <Trash2 size={15} aria-hidden="true" />
                            <span>{f.imageClear}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="form-image-drop"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <ImagePlus size={18} aria-hidden="true" />
                        <span>{f.imageHint}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-footer-actions">
                {editingId && (
                  <button type="button" className="btn-outline" onClick={resetForm}>
                    {f.cancelBtn}
                  </button>
                )}
                <button type="submit" className="btn-solid" disabled={isSaving}>
                  <Plus size={15} aria-hidden="true" />
                  <span>{editingId ? f.updateBtn : f.saveBtn}</span>
                </button>
              </div>
            </form>
          </section>

          <aside className="studio-sidebar">
            <div className="studio-card">
              <div className="studio-sidebar-head">
                <h2 className="studio-sidebar-title">{f.studioSavedListTitle}</h2>
                <span className="mono meta-quiet">
                  {String(studioProjects.length).padStart(2, '0')}
                </span>
              </div>

              <p className="studio-sync-note">{f.studioSyncHint}</p>

              {studioProjects.length === 0 ? (
                <p className="studio-empty-text">{f.studioEmptyList}</p>
              ) : (
                <ul className="studio-project-list">
                  {studioProjects.map((project, idx) => (
                    <li key={project.id} className="studio-project-item">
                      <div className="studio-project-info">
                        <span className="mono meta-quiet">
                          {String(idx + 1).padStart(2, '0')} · {project.year}
                        </span>
                        <strong className="studio-project-name">{project.title}</strong>
                        <span className="studio-project-summary">{project.summary}</span>
                      </div>

                      <div className="studio-project-actions">
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => {
                            setEditingId(project.id);
                            setDraft(createDraft(project));
                            setErrorMessage(null);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          <Pencil size={14} aria-hidden="true" />
                          <span>{copy.modal.editLabel}</span>
                        </button>
                        {overriddenIds.has(project.id) && (
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => handleDelete(project.id)}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                            <span>{copy.modal.deleteLabel}</span>
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {customProjects.length > 0 && (
                <div className="studio-backup-row">
                  <button type="button" className="btn-outline" onClick={handleDownloadBackup}>
                    <Download size={14} aria-hidden="true" />
                    <span>{f.studioDownloadJson}</span>
                  </button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
