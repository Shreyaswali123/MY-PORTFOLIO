import type {
  NavSectionId,
  ProjectCategoryId,
  ProjectItem,
} from '../data/portfolioData';

export interface SectionOffset {
  id: NavSectionId;
  top: number;
}

export interface ContactDraft {
  name: string;
  subject: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactDraft, string>>;
}

/**
 * Filters projects by category while preserving deterministic display order.
 */
export function filterProjects(
  allProjects: ProjectItem[],
  category: ProjectCategoryId
): ProjectItem[] {
  if (category === 'all') {
    return allProjects;
  }
  return allProjects.filter((project) => project.categoryGroup === category);
}

/**
 * Resolves the currently active navigation section given scroll position
 * and top offsets of each section.
 */
export function resolveActiveSection(
  scrollY: number,
  sections: SectionOffset[],
  headerOffset = 120
): NavSectionId {
  if (sections.length === 0) {
    return 'home';
  }

  const probeY = scrollY + headerOffset;
  let active: NavSectionId = sections[0].id;

  for (const section of sections) {
    if (section.top <= probeY) {
      active = section.id;
    }
  }

  return active;
}

/**
 * Validates the optional mailto contact composer draft without silently substituting values.
 */
export function validateContactDraft(draft: ContactDraft): ContactValidationResult {
  const errors: Partial<Record<keyof ContactDraft, string>> = {};
  const trimmedName = draft.name.trim();
  const trimmedSubject = draft.subject.trim();
  const trimmedMessage = draft.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (trimmedSubject.length < 3) {
    errors.subject = 'Please add a short subject line.';
  }
  if (trimmedMessage.length < 10) {
    errors.message = 'Please include a brief message (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Builds a properly RFC-encoded mailto: link from a validated contact draft.
 */
export function buildMailtoHref(recipientEmail: string, draft: ContactDraft): string {
  const subject = encodeURIComponent(draft.subject.trim());
  const bodyText = `Hi Shreyas,\n\n${draft.message.trim()}\n\n— ${draft.name.trim()}`;
  const body = encodeURIComponent(bodyText);
  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}
