import { describe, it, expect } from 'vitest';
import {
  validateResumeFile,
  validateCategoryName,
  validateProjectUrl,
} from './validations';

describe('validateResumeFile', () => {
  it('accepts a PDF under 10MB', () => {
    const result = validateResumeFile({
      name: 'resume.pdf',
      type: 'application/pdf',
      size: 2 * 1024 * 1024,
    });
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('accepts a file with a .pdf extension even without the mime type', () => {
    const result = validateResumeFile({
      name: 'My-CV.PDF',
      type: '',
      size: 1024,
    });
    expect(result.valid).toBe(true);
  });

  it('rejects a non-PDF file', () => {
    const result = validateResumeFile({
      name: 'resume.docx',
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size: 1024,
    });
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Only PDF files are allowed.');
  });

  it('rejects a PDF larger than 10MB', () => {
    const result = validateResumeFile({
      name: 'resume.pdf',
      type: 'application/pdf',
      size: 11 * 1024 * 1024,
    });
    expect(result.valid).toBe(false);
    expect(result.error).toBe('File must be under 10MB.');
  });

  it('accepts a PDF exactly at the 10MB limit', () => {
    const result = validateResumeFile({
      name: 'resume.pdf',
      type: 'application/pdf',
      size: 10 * 1024 * 1024,
    });
    expect(result.valid).toBe(true);
  });
});

describe('validateCategoryName', () => {
  it('accepts a non-empty name that is not a duplicate', () => {
    const result = validateCategoryName('Frontend', ['Backend', 'DevOps']);
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('rejects an empty name', () => {
    const result = validateCategoryName('', ['Frontend']);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Category name cannot be empty');
  });

  it('rejects a whitespace-only name', () => {
    const result = validateCategoryName('   ', ['Frontend']);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('Category name cannot be empty');
  });

  it('rejects a case-insensitive duplicate', () => {
    const result = validateCategoryName('frontend', ['Frontend', 'Backend']);
    expect(result.valid).toBe(false);
    expect(result.error).toBe('A category with this name already exists');
  });
});

describe('validateProjectUrl', () => {
  it('accepts a valid HTTPS URL', () => {
    expect(validateProjectUrl('https://example.com/project')).toBe(true);
  });

  it('rejects a non-HTTPS URL', () => {
    expect(validateProjectUrl('http://example.com')).toBe(false);
  });

  it('rejects a malformed URL string', () => {
    expect(validateProjectUrl('not a url')).toBe(false);
  });

  it('rejects an empty string', () => {
    expect(validateProjectUrl('')).toBe(false);
  });
});
