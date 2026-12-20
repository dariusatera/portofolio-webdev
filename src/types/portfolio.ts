export type Language = 'id' | 'en';

export type ProjectCategory = 'all' | 'fullstack' | 'frontend' | 'systems';

export type InspectMode = 'preview' | 'architecture';

export interface ArchitectureLayer {
  layer: string;
  tech: string;
  detail: string;
  detailEn?: string;
}

export interface WebProject {
  id: string;
  indexLabel: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  role: string;
  summary: string;
  summaryEn?: string;
  problem: string;
  problemEn?: string;
  solution: string;
  solutionEn?: string;
  stack: string[];
  layers: ArchitectureLayer[];
  repoLabel: string;
  repoLabelEn?: string;
  repoUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
  galleryUrls?: string[];
  featured?: boolean;
  isCustom?: boolean;
}

export interface ProjectDraftInput {
  id?: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  year: string;
  role: string;
  summary: string;
  problem: string;
  solution: string;
  stackRaw: string;
  repoUrl?: string;
  liveUrl?: string;
  imageUrl?: string;
  galleryUrls?: string[];
}

export interface StackItem {
  name: string;
  projectContext: string;
}

export interface StackGroup {
  id: string;
  title: string;
  summary: string;
  items: StackItem[];
}

export interface CertificateItem {
  id: string;
  title: string;
  titleEn?: string;
  issuer: string;
  issuerEn?: string;
  dateLabel: string;
  dateLabelEn?: string;
  description?: string;
  descriptionEn?: string;
  imageUrl: string;
  alt: string;
}

export interface PortfolioCopy {
  nav: {
    work: string;
    stack: string;
    certificates: string;
    about: string;
    contact: string;
    emailCta: string;
    menuOpen: string;
    menuClose: string;
  };
  hero: {
    metaLine: string;
    headlineTop: string;
    headlineAccent: string;
    intro: string;
    primaryCta: string;
    secondaryCta: string;
    axisLabels: {
      north: string;
      east: string;
      south: string;
      west: string;
    };
  };
  work: {
    sectionTitle: string;
    sectionSub: string;
    featuredLabel: string;
    modePreview: string;
    modeArchitecture: string;
    inspectBtn: string;
    addProjectBtn: string;
    filterLabels: Record<ProjectCategory, string>;
    tableHeaders: {
      project: string;
      scope: string;
      stack: string;
      year: string;
    };
    modal: {
      problemLabel: string;
      solutionLabel: string;
      architectureLabel: string;
      prevLabel: string;
      nextLabel: string;
      closeLabel: string;
      editLabel: string;
      deleteLabel: string;
              visitLinkLabel: string;
        visitDemoLabel: string;
        repoMissingNote: string;
    };
    addForm: {
      createTitle: string;
      editTitle: string;
      titleLabel: string;
      titlePlaceholder: string;
      categoryLabel: string;
      yearLabel: string;
      roleLabel: string;
      rolePlaceholder: string;
      summaryLabel: string;
      summaryPlaceholder: string;
      stackLabel: string;
      stackPlaceholder: string;
      problemLabel: string;
      problemPlaceholder: string;
      solutionLabel: string;
      solutionPlaceholder: string;
              repoUrlLabel: string;
        repoUrlPlaceholder: string;
        liveUrlLabel: string;
        liveUrlPlaceholder: string;
      imageLabel: string;
      imageHint: string;
      imageChoose: string;
      imageClear: string;
      galleryLabel: string;
      galleryHint: string;
      galleryAdd: string;
      galleryRemove: string;
      gallerySetCover: string;
      galleryErrorMax: string;
      cropTitle: string;
      cropHint: string;
      cropZoomLabel: string;
      cropRotate: string;
      cropReset: string;
      cropApply: string;
      cropCancel: string;
      cropError: string;
      saveBtn: string;
      updateBtn: string;
      cancelBtn: string;
      validationRequired: string;
      validationUrl: string;
      imageErrorType: string;
      imageErrorSize: string;
      storageError: string;
      savedToast: string;
      updatedToast: string;
      deletedToast: string;
      defaultProblemFallback: string;
      defaultSolutionFallback: string;
      defaultRepoLabel: string;
      studioEyebrow: string;
      studioBackLink: string;
      studioSavedListTitle: string;
      studioEmptyList: string;
      studioSyncHint: string;
      studioDownloadJson: string;
      studioLockedEyebrow: string;
      studioLockedTitle: string;
      studioLockedDesc: string;
    };
    projects: WebProject[];
  };
  stack: {
    title: string;
    sub: string;
    groups: StackGroup[];
  };
  certificates: {
    eyebrow: string;
    title: string;
    subtitle: string;
    openLabel: string;
    closeLabel: string;
    prevLabel: string;
    nextLabel: string;
  };
  about: {
    title: string;
    paragraphs: string[];
    photoCaption: string;
    photoEmptyHint: string;
    photoUpload: string;
    photoReplace: string;
    photoFilterToggle: string;
    photoReset: string;
    photoLoadedToast: string;
    photoErrorType: string;
    photoErrorSize: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    desc: string;
    consoleReady: string;
    consoleActive: string;
    pingCta: string;
    pingToast: string;
    emailCta: string;
    whatsappCta: string;
    copyCta: string;
    copiedFeedback: string;
    backTop: string;
  };
}
