import { t } from '../i18n/useI18n';

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

const ACCEPTED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp'
]);

const ACCEPTED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp']);

export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

export function validateScreenshotFile(file: File): ValidationResult {
  if (!file) {
    return { valid: false, error: t('validator.noFile') };
  }

  // Validate file size
  if (file.size <= 0) {
    return { valid: false, error: t('validator.emptyFile') };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: t('validator.fileTooLarge', { sizeMb }),
    };
  }

  // Validate extension
  const extensionMatch = file.name.match(/\.([0-9a-z]+)$/i);
  const extension = extensionMatch ? extensionMatch[1].toLowerCase() : '';

  if (!ACCEPTED_EXTENSIONS.has(extension)) {
    return {
      valid: false,
      error: t('validator.unsupportedExt', { ext: extension || 'unknown' }),
    };
  }

  // Validate MIME type if browser provided it
  if (file.type && !ACCEPTED_MIME_TYPES.has(file.type.toLowerCase())) {
    return {
      valid: false,
      error: t('validator.unsupportedMime', { mime: file.type }),
    };
  }

  return { valid: true };
}

export interface ResolutionCheckResult {
  isSquare: boolean;
  matchesNative: boolean;
  aspectRatio: number;
  warning?: string;
}

/**
 * Advisory check of what lands on the display against the panel's native resolution.
 * Larger square images are fine (they are downsampled like a real render target), so
 * only a non-square frame or an image smaller than the panel produces a warning.
 */
export function checkScreenshotResolution(
  width: number,
  height: number,
  expectedResolution: { width: number; height: number }
): ResolutionCheckResult {
  const isSquare = width === height;
  const matchesNative = width === expectedResolution.width && height === expectedResolution.height;
  const aspectRatio = width / (height || 1);

  let warning: string | undefined;
  if (!isSquare) {
    warning = t('validator.nonSquare', { w: width, h: height });
  } else if (width < expectedResolution.width) {
    warning = t('validator.tooSmall', {
      w: width,
      h: height,
      ew: expectedResolution.width,
      eh: expectedResolution.height,
    });
  }

  return {
    isSquare,
    matchesNative,
    aspectRatio,
    warning,
  };
}
