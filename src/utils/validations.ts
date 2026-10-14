export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const MAX_RESUME_SIZE_BYTES = 10 * 1024 * 1024;

export function validateResumeFile(file: {
  name: string;
  type: string;
  size: number;
}): ValidationResult {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  if (!isPdf) {
    return { valid: false, error: 'Only PDF files are allowed.' };
  }
  if (file.size > MAX_RESUME_SIZE_BYTES) {
    return { valid: false, error: 'File must be under 10MB.' };
  }
  return { valid: true };
}

export function validateCategoryName(name: string, existing: string[]): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, error: 'Category name cannot be empty' };
  }
  const normalized = trimmed.toLowerCase();
  if (existing.some((category) => category.trim().toLowerCase() === normalized)) {
    return { valid: false, error: 'A category with this name already exists' };
  }
  return { valid: true };
}

export function validateProjectUrl(url: string): boolean {
  if (!url.trim()) return false;
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
}
