/**
 * Strong password generator utility
 * Generates cryptographically secure passwords that meet strength requirements
 */

const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NUMBERS = '0123456789';
const SPECIAL = '!@#$%^&*()_+-=[]{}|;:,.<>?';

/**
 * Generates a strong password with the specified length
 * @param length - Desired password length (default: 16, minimum: 12)
 * @returns A strong password string
 */
export function generateStrongPassword(length: number = 16): string {
    // Ensure minimum length of 12 for strong passwords
    const minLength = Math.max(12, length);

    // Ensure we have at least one of each required character type
    const allChars = LOWERCASE + UPPERCASE + NUMBERS + SPECIAL;

    // Get cryptographically secure random values
    const getRandomChar = (chars: string): string => {
        // Use window.crypto or crypto (available in modern browsers)
        let cryptoObj: Crypto | null = null;
        if (typeof window !== 'undefined' && window.crypto) {
            cryptoObj = window.crypto;
        } else if (typeof crypto !== 'undefined' && crypto) {
            cryptoObj = crypto;
        }

        if (cryptoObj) {
            const randomIndex = Math.floor(cryptoObj.getRandomValues(new Uint32Array(1))[0] / (0xFFFFFFFF + 1) * chars.length);
            return chars[randomIndex];
        }

        // Fallback to Math.random if crypto is not available (shouldn't happen in modern browsers)
        return chars[Math.floor(Math.random() * chars.length)];
    };

    // Start with at least one of each required type
    let password = '';
    password += getRandomChar(LOWERCASE);
    password += getRandomChar(UPPERCASE);
    password += getRandomChar(NUMBERS);
    password += getRandomChar(SPECIAL);

    // Fill the rest with random characters from all sets
    const remainingLength = minLength - password.length;
    for (let i = 0; i < remainingLength; i++) {
        password += getRandomChar(allChars);
    }

    // Shuffle the password to avoid predictable patterns
    return shuffleString(password);
}

/**
 * Shuffles a string using Fisher-Yates algorithm with crypto randomness
 */
function shuffleString(str: string): string {
    const arr = str.split('');
    // Use window.crypto or crypto (available in modern browsers)
    let cryptoObj: Crypto | null = null;
    if (typeof window !== 'undefined' && window.crypto) {
        cryptoObj = window.crypto;
    } else if (typeof crypto !== 'undefined' && crypto) {
        cryptoObj = crypto;
    }

    if (cryptoObj) {
        const randomValues = cryptoObj.getRandomValues(new Uint32Array(arr.length));

        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor((randomValues[i] / (0xFFFFFFFF + 1)) * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }

        return arr.join('');
    }

    // Fallback to Math.random if crypto is not available (shouldn't happen in modern browsers)
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.join('');
}

