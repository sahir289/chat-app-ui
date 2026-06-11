/**
 * Password strength checker utility
 * Returns strength level: 'weak' | 'medium' | 'strong'
 */

export type PasswordStrength = 'weak' | 'medium' | 'strong';

export interface PasswordStrengthResult {
    strength: PasswordStrength;
    message: string;
    score: number; // 0-100
}

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export function checkPasswordStrength(password: string): PasswordStrengthResult {
    if (!password || password.length === 0) {
        return {
            strength: 'weak',
            message: '',
            score: 0,
        };
    }

    // Check length
    if (password.length < MIN_PASSWORD_LENGTH) {
        return {
            strength: 'weak',
            message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
            score: 20,
        };
    }

    if (password.length > MAX_PASSWORD_LENGTH) {
        return {
            strength: 'weak',
            message: `Password must be at most ${MAX_PASSWORD_LENGTH} characters`,
            score: 10,
        };
    }

    let score = 0;
    const checks = {
        length: password.length >= 8,
        hasLetter: /[a-zA-Z]/.test(password),
        hasNumber: /\d/.test(password),
        hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
        hasUpper: /[A-Z]/.test(password),
        hasLower: /[a-z]/.test(password),
        longEnough: password.length >= 12,
        veryLong: password.length >= 16,
    };

    // Score calculation
    if (checks.length) score += 10;
    if (checks.hasLetter) score += 15;
    if (checks.hasNumber) score += 15;
    if (checks.hasSpecial) score += 20;
    if (checks.hasUpper && checks.hasLower) score += 15;
    if (checks.longEnough) score += 15;
    if (checks.veryLong) score += 10;

    // Check for common weak passwords
    const commonPasswords = ['password', '12345678', 'qwerty', 'abc123', 'password123'];
    if (commonPasswords.some(weak => password.toLowerCase().includes(weak))) {
        score = Math.min(score, 30);
    }

    // Determine strength
    let strength: PasswordStrength;
    let message: string;

    if (score < 40) {
        strength = 'weak';
        message = 'Weak password';
    } else if (score < 70) {
        strength = 'medium';
        message = 'Medium password';
    } else {
        strength = 'strong';
        message = 'Password is strong';
    }

    // Add specific feedback
    const missing: string[] = [];
    if (!checks.hasLetter) missing.push('letter');
    if (!checks.hasNumber && !checks.hasSpecial) missing.push('number or special character');
    if (checks.hasLetter && !checks.hasUpper) missing.push('uppercase letter');
    if (checks.hasLetter && !checks.hasLower) missing.push('lowercase letter');

    if (missing.length > 0 && strength !== 'strong') {
        message += `. Add ${missing.join(', ')} to make it stronger`;
    }

    return {
        strength,
        message,
        score: Math.min(score, 100),
    };
}

/**
 * Checks individual password requirements
 */
export interface PasswordRequirement {
    label: string;
    met: boolean;
}

export function checkPasswordRequirements(password: string): PasswordRequirement[] {
    return [
        {
            label: 'At least one letter',
            met: /[a-zA-Z]/.test(password),
        },
        {
            label: 'At least one capital letter',
            met: /[A-Z]/.test(password),
        },
        {
            label: 'At least one number',
            met: /\d/.test(password),
        },
        {
            label: 'Be at least 8 characters',
            met: password.length >= 8,
        },
    ];
}

