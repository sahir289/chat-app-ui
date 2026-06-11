/**
 * Name validation utility matching backend validation rules
 * Backend schema: fullNameSchema in authValidation.ts
 */

export interface NameValidationResult {
    isValid: boolean;
    error: string | null;
}

/**
 * Validates a name according to backend rules:
 * - min 2 characters (after trim)
 * - max 100 characters
 * - must contain at least 2 letters (supports all languages)
 * - can only contain letters, spaces, apostrophe ('), and dot (.)
 */
export function validateName(name: string): NameValidationResult {
    const trimmed = name.trim();

    if (trimmed.length < 2) {
        return { isValid: false, error: "Full name is required" };
    }

    if (trimmed.length > 100) {
        return { isValid: false, error: "Full name is too long" };
    }

    // Must contain at least 2 letters (supports all languages)
    if (!/[\p{L}]{2,}/u.test(trimmed)) {
        return { isValid: false, error: "Please enter a valid full name" };
    }

    // Allow letters, spaces, apostrophe, and dot only
    if (!/^[\p{L}\p{M}. ']+$/u.test(trimmed)) {
        return {
            isValid: false,
            error: "Name can contain letters, spaces, apostrophe ('), and dot (.) only",
        };
    }

    return { isValid: true, error: null };
}

