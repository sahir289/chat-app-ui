import { z } from "zod";
import type { CountryCodeItem } from "@/services/data/countryCodes";
import { validatePhoneNumber } from "@/validators/phoneFormatter";

// Error messages
export const FULL_NAME_ERROR = "Enter a valid full name (2-50 characters).";
export const EMAIL_ERROR = "Enter a valid email address.";
export const USER_ID_ERROR = "Enter a valid user ID (2-50 characters).";
export const PHONE_ERROR = "Enter valid phone number.";
export const COUNTRY_CODE_ERROR = "Please select a country code.";

// Full name validation schema
export const fullNameSchema = z
    .string()
    .trim()
    .min(2, FULL_NAME_ERROR)
    .max(50, FULL_NAME_ERROR)
    .regex(/^[A-Za-z. ]+$/, FULL_NAME_ERROR);

// Email validation schema (manual lead flows)
export const emailSchema = z
    .string()
    .trim()
    .min(1, EMAIL_ERROR)
    .max(100, EMAIL_ERROR)
    .email(EMAIL_ERROR);

// User ID validation schema (widget lead capture)
export const userIdSchema = z
    .string()
    .trim()
    .min(2, USER_ID_ERROR)
    .max(50, USER_ID_ERROR)
    .regex(/^[a-zA-Z0-9_-]+$/, USER_ID_ERROR);

// Lead form schema — only full name is required
export const leadFormSchema = z.object({
    fullName: fullNameSchema,
    userId: z
        .string()
        .trim()
        .refine(
            (val) => val === "" || userIdSchema.safeParse(val).success,
            { message: USER_ID_ERROR }
        ),
    phone: z.string().trim(),
    countryCode: z.string(),
});

// Type inference
export type LeadFormValues = z.infer<typeof leadFormSchema>;

// Phone validation helper function
export const validatePhoneLength = (
    phone: string,
    selectedCountry: CountryCodeItem | null
): string | null => {
    if (!selectedCountry) {
        return COUNTRY_CODE_ERROR;
    }

    // Use the comprehensive validation function
    const validation = validatePhoneNumber(
        phone,
        selectedCountry.phone_length
    );

    if (!validation.isValid) {
        return validation.error || PHONE_ERROR;
    }

    return null;
};

// Input sanitization helpers
export const sanitizeFullName = (value: string): string => {
    return value.replaceAll(/[^A-Za-z. ]/g, "").slice(0, 50);
};

export const sanitizeEmail = (value: string): string => {
    return value.slice(0, 100);
};

export const sanitizeUserId = (value: string): string => {
    return value.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 50);
};

export const sanitizePhone = (value: string, phoneLength: number): string => {
    const digits = value.replace(/\D/g, "");
    
    // Determine max length: phone_length + 1 if starts with 0, otherwise phone_length
    const maxLength = digits.startsWith("0") ? phoneLength + 1 : phoneLength;
    
    return digits.slice(0, maxLength);
};

