import type { CountryCodeItem } from "@/services/data/countryCodes";

/**
 * Formats a phone number based on the selected country
 * Returns the formatted string and the raw digits
 */
export function formatPhoneNumber(
    value: string,
    country: CountryCodeItem | null
): string {
    // Remove all non-digits - using replace with regex as replaceAll doesn't support regex
    const digits = value.replace(/\D/g, "");

    if (!country || digits.length === 0) {
        return digits;
    }

    const { code, phone_length } = country;

    // Determine max length: phone_length + 1 if starts with 0, otherwise phone_length
    const maxLength = digits.startsWith("0") ? phone_length + 1 : phone_length;

    // Limit to maxLength
    const limitedDigits = digits.slice(0, maxLength);

    // Format based on country code
    switch (code) {
        // US, Canada, and other +1 countries: (123) 456-7890
        case "US":
        case "CA":
        case "AG":
        case "AI":
        case "AS":
        case "BB":
        case "BM":
        case "BS":
        case "DM":
        case "DO":
        case "GD":
        case "GU":
        case "JM":
        case "KN":
        case "LC":
        case "MP":
        case "MS":
        case "PR":
        case "TT":
        case "VC":
        case "VG":
            if (limitedDigits.length <= 3) {
                return limitedDigits;
            } else if (limitedDigits.length <= 6) {
                return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3)}`;
            } else {
                return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
            }

        // India: 12345 67890
        // UK: 12345 678901
        // Germany: 12345 678901
        case "IN":
        case "GB":
        case "GG":
        case "IM":
        case "JE":
        case "DE":
            if (limitedDigits.length <= 5) {
                return limitedDigits;
            } else {
                return `${limitedDigits.slice(0, 5)} ${limitedDigits.slice(5)}`;
            }

        // Australia: 1234 567 890
        case "AU":
            if (limitedDigits.length <= 4) {
                return limitedDigits;
            } else if (limitedDigits.length <= 7) {
                return `${limitedDigits.slice(0, 4)} ${limitedDigits.slice(4)}`;
            } else {
                return `${limitedDigits.slice(0, 4)} ${limitedDigits.slice(4, 7)} ${limitedDigits.slice(7)}`;
            }

        // France: 12 34 56 78 90
        case "FR":
            return limitedDigits.match(/.{1,2}/g)?.join(" ") || limitedDigits;

        // Brazil: (12) 34567-8901
        case "BR":
            if (limitedDigits.length <= 2) {
                return limitedDigits;
            } else if (limitedDigits.length <= 7) {
                return `(${limitedDigits.slice(0, 2)}) ${limitedDigits.slice(2)}`;
            } else {
                return `(${limitedDigits.slice(0, 2)}) ${limitedDigits.slice(2, 7)}-${limitedDigits.slice(7)}`;
            }

        // China: 123 4567 8901
        case "CN":
            if (limitedDigits.length <= 3) {
                return limitedDigits;
            } else if (limitedDigits.length <= 7) {
                return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3)}`;
            } else {
                return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3, 7)} ${limitedDigits.slice(7)}`;
            }

        // Japan: 123-4567-8901
        case "JP":
            if (limitedDigits.length <= 3) {
                return limitedDigits;
            } else if (limitedDigits.length <= 7) {
                return `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3)}`;
            } else {
                return `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3, 7)}-${limitedDigits.slice(7)}`;
            }

        // Russia, Kazakhstan: 123 456-78-90
        case "RU":
        case "KZ":
            if (limitedDigits.length <= 3) {
                return limitedDigits;
            } else if (limitedDigits.length <= 6) {
                return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3)}`;
            } else if (limitedDigits.length <= 8) {
                return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
            } else {
                return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6, 8)}-${limitedDigits.slice(8)}`;
            }

        // Mexico: 12 3456 7890
        case "MX":
            if (limitedDigits.length <= 2) {
                return limitedDigits;
            } else if (limitedDigits.length <= 6) {
                return `${limitedDigits.slice(0, 2)} ${limitedDigits.slice(2)}`;
            } else {
                return `${limitedDigits.slice(0, 2)} ${limitedDigits.slice(2, 6)} ${limitedDigits.slice(6)}`;
            }

        // Spain: 123 456 789
        // Italy: 123 456 7890
        case "ES":
        case "IT":
            if (limitedDigits.length <= 3) {
                return limitedDigits;
            } else if (limitedDigits.length <= 6) {
                return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3)}`;
            } else {
                return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3, 6)} ${limitedDigits.slice(6)}`;
            }

        // South Korea: 123-456-7890
        case "KR":
            if (limitedDigits.length <= 3) {
                return limitedDigits;
            } else if (limitedDigits.length <= 6) {
                return `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3)}`;
            } else {
                return `${limitedDigits.slice(0, 3)}-${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
            }

        // Default: Group digits in pairs or threes
        default:
            if (phone_length <= 8) {
                // For shorter numbers, group in pairs: 12 34 56 78
                return limitedDigits.match(/.{1,2}/g)?.join(" ") || limitedDigits;
            } else {
                // For longer numbers, group in threes: 123 456 7890
                if (limitedDigits.length <= 3) {
                    return limitedDigits;
                } else if (limitedDigits.length <= 6) {
                    return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3)}`;
                } else {
                    return `${limitedDigits.slice(0, 3)} ${limitedDigits.slice(3, 6)} ${limitedDigits.slice(6)}`;
                }
            }
    }
}

/**
 * Removes formatting from a phone number, returning only digits
 */
export function unformatPhoneNumber(value: string): string {
    return value.replace(/\D/g, "");
}

/**
 * Gets the cursor position after formatting
 */
export function getFormattedCursorPosition(
    oldValue: string,
    newValue: string,
    oldCursorPos: number
): number {
    // Count non-digits before cursor in old value
    const beforeCursor = oldValue.slice(0, oldCursorPos);
    const digitsBeforeCursor = beforeCursor.replace(/\D/g, "").length;

    // Find position in new value where we have the same number of digits
    let digitCount = 0;
    for (let i = 0; i < newValue.length; i++) {
        if (/\d/.test(newValue[i])) {
            digitCount++;
            if (digitCount === digitsBeforeCursor) {
                return i + 1;
            }
        }
    }

    return newValue.length;
}

export function normalizePhoneNumber(
    phoneNumber: string,
    phoneLength: number
): string {
    // Remove all non-digit characters
    const digits = phoneNumber.replace(/\D/g, "");

    // Determine max length: phone_length + 1 if starts with 0, otherwise phone_length
    const maxLength = digits.startsWith("0") ? phoneLength + 1 : phoneLength;

    // Limit to maxLength
    return digits.slice(0, maxLength);
}

export function validatePhoneNumber(
    phoneNumber: string,
    phoneLength: number
): { isValid: boolean; error: string | null } {
    // Normalize the phone number first (removes formatting, keeps digits as-is)
    const digits = phoneNumber.replace(/\D/g, "");

    // Ensure all characters are digits
    if (!/^\d+$/.test(digits)) {
        return {
            isValid: false,
            error: "Phone number must contain only digits",
        };
    }

    // Determine expected length based on whether it starts with 0
    const startsWithZero = digits.startsWith("0");
    const minLength = phoneLength;
    const maxLength = startsWithZero ? phoneLength + 1 : phoneLength;

    // Check minimum length (always phone_length)
    if (digits.length < minLength) {
        return {
            isValid: false,
            error: `Phone number must be at least ${minLength} digits`,
        };
    }

    // Check maximum length
    if (digits.length > maxLength) {
        return {
            isValid: false,
            error: `Phone number must be at most ${maxLength} digits${startsWithZero ? " (including leading 0)" : ""}`,
        };
    }

    // Final validation: exact length check
    // If starts with 0, must be exactly phone_length + 1
    // If doesn't start with 0, must be exactly phone_length
    const expectedLength = startsWithZero ? phoneLength + 1 : phoneLength;
    if (digits.length !== expectedLength) {
        if (startsWithZero) {
            return {
                isValid: false,
                error: `Phone number with leading 0 must be exactly ${expectedLength} digits`,
            };
        } else {
            return {
                isValid: false,
                error: `Phone number must be exactly ${phoneLength} digits`,
            };
        }
    }

    return {
        isValid: true,
        error: null,
    };
}

