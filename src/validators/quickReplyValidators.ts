import { z } from "zod";

// Validation error messages - matching backend
export const LABEL_ERROR_EMPTY = "Label cannot be empty";
export const LABEL_ERROR_MAX = "Label cannot exceed 50 characters";
export const MESSAGE_ERROR_EMPTY = "Message cannot be empty";
export const MESSAGE_ERROR_MAX = "Message cannot exceed 500 characters";
export const ORDER_ERROR = "Order must be a non-negative integer";

// Validation constants - matching backend
export const LABEL_MAX_LENGTH = 50;
export const MESSAGE_MAX_LENGTH = 500;
export const ORDER_MIN_VALUE = 0;

// Label validation schema
export const labelSchema = z
    .string()
    .trim()
    .min(1, LABEL_ERROR_EMPTY)
    .max(LABEL_MAX_LENGTH, LABEL_ERROR_MAX);

// Message validation schema
export const messageSchema = z
    .string()
    .trim()
    .min(1, MESSAGE_ERROR_EMPTY)
    .max(MESSAGE_MAX_LENGTH, MESSAGE_ERROR_MAX);

// Order validation schema
export const orderSchema = z
    .number()
    .int(ORDER_ERROR)
    .nonnegative(ORDER_ERROR)
    .optional();

// Create QuickReply form schema
export const createQuickReplyFormSchema = z.object({
    label: labelSchema,
    message: messageSchema,
    order: orderSchema,
    isActive: z.boolean().optional().default(true),
});

// Update QuickReply form schema
export const updateQuickReplyFormSchema = z
    .object({
        label: labelSchema.optional(),
        message: messageSchema.optional(),
        order: orderSchema,
        isActive: z.boolean().optional(),
    })
    .refine(
        (data) => {
            // At least one field must be provided for update
            return (
                data.label !== undefined ||
                data.message !== undefined ||
                data.order !== undefined ||
                data.isActive !== undefined
            );
        },
        {
            message: "At least one field (label, message, order, or isActive) must be provided for update",
        }
    );

// Type inference
export type CreateQuickReplyFormValues = z.infer<typeof createQuickReplyFormSchema>;
export type UpdateQuickReplyFormValues = z.infer<typeof updateQuickReplyFormSchema>;

// Validation helper functions
export interface ValidationResult {
    isValid: boolean;
    errors: Record<string, string>;
}

/**
 * Validates label field
 */
export const validateLabel = (label: string): string | null => {
    try {
        labelSchema.parse(label);
        return null;
    } catch (error) {
        if (error instanceof z.ZodError) {
            return error.issues[0]?.message || LABEL_ERROR_EMPTY;
        }
        return LABEL_ERROR_EMPTY;
    }
};

/**
 * Validates message field
 */
export const validateMessage = (message: string): string | null => {
    try {
        messageSchema.parse(message);
        return null;
    } catch (error) {
        if (error instanceof z.ZodError) {
            return error.issues[0]?.message || MESSAGE_ERROR_EMPTY;
        }
        return MESSAGE_ERROR_EMPTY;
    }
};

/**
 * Validates order field
 */
export const validateOrder = (order: number | undefined): string | null => {
    if (order === undefined) {
        return null; // Optional field
    }
    try {
        orderSchema.parse(order);
        return null;
    } catch (error) {
        if (error instanceof z.ZodError) {
            return error.issues[0]?.message || ORDER_ERROR;
        }
        return ORDER_ERROR;
    }
};

/**
 * Validates create QuickReply form data
 */
export const validateCreateQuickReplyForm = (
    data: Partial<CreateQuickReplyFormValues>
): ValidationResult => {
    const errors: Record<string, string> = {};

    const labelError = validateLabel(data.label ?? "");
    if (labelError) errors.label = labelError;

    const messageError = validateMessage(data.message ?? "");
    if (messageError) errors.message = messageError;

    const orderError = validateOrder(data.order);
    if (orderError) errors.order = orderError;

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

/**
 * Validates update QuickReply form data
 */
export const validateUpdateQuickReplyForm = (
    data: Partial<UpdateQuickReplyFormValues>
): ValidationResult => {
    const errors: Record<string, string> = {};

    // Only validate fields that are provided
    if (data.label !== undefined) {
        const labelError = validateLabel(data.label);
        if (labelError) errors.label = labelError;
    }

    if (data.message !== undefined) {
        const messageError = validateMessage(data.message);
        if (messageError) errors.message = messageError;
    }

    if (data.order !== undefined) {
        const orderError = validateOrder(data.order);
        if (orderError) errors.order = orderError;
    }

    // Check if at least one field is provided
    const hasAnyField =
        data.label !== undefined ||
        data.message !== undefined ||
        data.order !== undefined ||
        data.isActive !== undefined;

    if (!hasAnyField) {
        errors._form = "At least one field (label, message, order, or isActive) must be provided for update";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

// Input sanitization helpers
// Note: We don't trim during typing to allow spaces. Trimming happens on blur/submit.
export const sanitizeLabel = (value: string): string => {
    return value.slice(0, LABEL_MAX_LENGTH);
};

export const sanitizeMessage = (value: string): string => {
    return value.slice(0, MESSAGE_MAX_LENGTH);
};

export const sanitizeOrder = (value: string | number): number => {
    const numValue = typeof value === "string" ? parseInt(value, 10) : value;
    if (isNaN(numValue) || numValue < ORDER_MIN_VALUE) {
        return ORDER_MIN_VALUE;
    }
    return numValue;
};

