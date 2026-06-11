import {
  ALLOWED_ATTACHMENT_TYPES,
  MAX_FILE_SIZE,
  MAX_IMAGES_PER_MESSAGE,
  MAX_PDF_SIZE,
  MAX_PDFS_PER_MESSAGE,
  MAX_TOTAL_FILES_PER_MESSAGE,
  MAX_TOTAL_UPLOAD_SIZE,
} from "@/constants/attachmentLimits";

export type AttachmentValidationMessage = {
  type: "error" | "warning";
  text: string;
};

function isImage(file: File): boolean {
  return file.type.startsWith("image/");
}

function isPdf(file: File): boolean {
  return file.type === "application/pdf";
}

function getMaxFileSize(file: File): number {
  return isPdf(file) ? MAX_PDF_SIZE : MAX_FILE_SIZE;
}

function getTypeValidationErrors(files: File[]): string[] {
  return files
    .filter((file) => !ALLOWED_ATTACHMENT_TYPES.includes(file.type as (typeof ALLOWED_ATTACHMENT_TYPES)[number]))
    .map((file) => `${file.name}: Only images (JPG, PNG, WebP) and PDFs are allowed`);
}

function getSizeValidationErrors(files: File[]): string[] {
  return files
    .filter((file) => file.size > getMaxFileSize(file))
    .map((file) => `${file.name}: File too large (max ${getMaxFileSize(file) / 1024 / 1024}MB)`);
}

function getCountOrTotalValidationError(files: File[]): AttachmentValidationMessage | null {
  const imageCount = files.filter(isImage).length;
  const pdfCount = files.filter(isPdf).length;
  const totalSize = files.reduce((acc, file) => acc + file.size, 0);

  if (files.length > MAX_TOTAL_FILES_PER_MESSAGE) {
    return {
      type: "warning",
      text: `Maximum ${MAX_TOTAL_FILES_PER_MESSAGE} files allowed per message`,
    };
  }

  if (imageCount > MAX_IMAGES_PER_MESSAGE) {
    return {
      type: "warning",
      text: `You can upload up to ${MAX_IMAGES_PER_MESSAGE} images at once`,
    };
  }

  if (pdfCount > MAX_PDFS_PER_MESSAGE) {
    return {
      type: "warning",
      text: "Only one PDF can be uploaded per message",
    };
  }

  if (totalSize > MAX_TOTAL_UPLOAD_SIZE) {
    return {
      type: "warning",
      text: `Total upload size per send must not exceed ${MAX_TOTAL_UPLOAD_SIZE / 1024 / 1024}MB`,
    };
  }

  return null;
}

export function mergeAttachmentsWithPdfReplacement(
  existingFiles: File[],
  incomingFiles: File[]
): File[] {
  const incomingNonPdfFiles = incomingFiles.filter((file) => !isPdf(file));
  const latestIncomingPdf = [...incomingFiles].reverse().find(isPdf);

  if (!latestIncomingPdf) {
    return [...existingFiles, ...incomingFiles];
  }

  const existingWithoutPdf = existingFiles.filter((file) => !isPdf(file));
  return [...existingWithoutPdf, ...incomingNonPdfFiles, latestIncomingPdf];
}

export function validateAttachmentTypesAndSizes(
  files: File[]
): AttachmentValidationMessage | null {
  const typeErrors = getTypeValidationErrors(files);
  if (typeErrors.length > 0) {
    return { type: "error", text: typeErrors.join(", ") };
  }

  const sizeErrors = getSizeValidationErrors(files);
  if (sizeErrors.length > 0) {
    return { type: "error", text: sizeErrors.join(", ") };
  }

  return null;
}

export function validateAttachmentBatch(files: File[]): AttachmentValidationMessage | null {
  const typeAndSizeError = validateAttachmentTypesAndSizes(files);
  if (typeAndSizeError) {
    return typeAndSizeError;
  }

  return getCountOrTotalValidationError(files);
}

export function validateAttachmentSelection(
  existingFiles: File[],
  incomingFiles: File[]
): AttachmentValidationMessage | null {
  const incomingTypeAndSizeError = validateAttachmentTypesAndSizes(incomingFiles);
  if (incomingTypeAndSizeError) {
    return incomingTypeAndSizeError;
  }

  const mergedFiles = mergeAttachmentsWithPdfReplacement(existingFiles, incomingFiles);
  return getCountOrTotalValidationError(mergedFiles);
}
