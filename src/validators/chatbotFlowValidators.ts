import { z } from "zod";

// Validation error messages - matching backend
export const NAME_ERROR_EMPTY = "Flow name cannot be empty";
export const NAME_ERROR_MAX = "Flow name cannot exceed 100 characters";
export const TRIGGER_ERROR_EMPTY = "Trigger cannot be empty";
export const TRIGGER_ERROR_MAX = "Trigger cannot exceed 200 characters";
export const FLOW_TRIGGERS_EMPTY = "Flow must have at least one trigger";
export const FLOW_RESPONSE_ERROR = "Flow must have a 'response' string";
export const FLOW_RESPONSE_ERROR_MAX = "Response cannot exceed 500 characters";
export const DESCRIPTION_ERROR_MAX = "Description cannot exceed 500 characters";

// Validation constants - matching backend
export const NAME_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 500;
export const TRIGGER_MAX_LENGTH = 200;
export const RESPONSE_MAX_LENGTH = 500;

// Name validation schema
export const nameSchema = z
    .string()
    .trim()
    .min(1, NAME_ERROR_EMPTY)
    .max(NAME_MAX_LENGTH, NAME_ERROR_MAX);

// Description validation schema
export const descriptionSchema = z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, DESCRIPTION_ERROR_MAX)
    .optional()
    .nullable();

// Trigger validation schema
export const triggerSchema = z
    .string()
    .trim()
    .min(1, TRIGGER_ERROR_EMPTY)
    .max(TRIGGER_MAX_LENGTH, TRIGGER_ERROR_MAX);

// Triggers array validation schema
export const triggersArraySchema = z
    .array(triggerSchema)
    .min(1, FLOW_TRIGGERS_EMPTY);

// Response validation schema
export const responseSchema = z
    .string()
    .trim()
    .min(1, FLOW_RESPONSE_ERROR)
    .max(RESPONSE_MAX_LENGTH, FLOW_RESPONSE_ERROR_MAX);

// Flow structure validation schema
export const flowStructureSchema = z.object({
    triggers: triggersArraySchema,
    response: responseSchema,
    nextAction: z.string().optional(),
});

// Create ChatbotFlow form schema
export const createChatbotFlowFormSchema = z.object({
    name: nameSchema,
    description: descriptionSchema,
    flow: flowStructureSchema,
    isActive: z.boolean().optional().default(true),
});

// Update ChatbotFlow form schema
export const updateChatbotFlowFormSchema = z
    .object({
        name: nameSchema.optional(),
        description: descriptionSchema,
        flow: flowStructureSchema.optional(),
        isActive: z.boolean().optional(),
    })
    .refine(
        (data) => {
            // At least one field must be provided for update
            return (
                data.name !== undefined ||
                data.description !== undefined ||
                data.flow !== undefined ||
                data.isActive !== undefined
            );
        },
        {
            message: "At least one field (name, description, flow, or isActive) must be provided for update",
        }
    );

// Type inference
export type CreateChatbotFlowFormValues = z.infer<typeof createChatbotFlowFormSchema>;
export type UpdateChatbotFlowFormValues = z.infer<typeof updateChatbotFlowFormSchema>;

// Validation helper functions
export interface ValidationResult {
    isValid: boolean;
    errors: Record<string, string>;
}

/**
 * Validates name field
 */
export const validateName = (name: string): string | null => {
    try {
        nameSchema.parse(name);
        return null;
    } catch (error) {
        if (error instanceof z.ZodError) {
            return error.issues[0]?.message || NAME_ERROR_EMPTY;
        }
        return NAME_ERROR_EMPTY;
    }
};

/**
 * Validates description field
 */
export const validateDescription = (description: string | undefined | null): string | null => {
    if (description === undefined || description === null || description === "") {
        return null; // Optional field
    }
    try {
        descriptionSchema.parse(description);
        return null;
    } catch (error) {
        if (error instanceof z.ZodError) {
            return error.issues[0]?.message || DESCRIPTION_ERROR_MAX;
        }
        return DESCRIPTION_ERROR_MAX;
    }
};

/**
 * Validates a single trigger
 */
export const validateTrigger = (trigger: string): string | null => {
    try {
        triggerSchema.parse(trigger);
        return null;
    } catch (error) {
        if (error instanceof z.ZodError) {
            return error.issues[0]?.message || TRIGGER_ERROR_EMPTY;
        }
        return TRIGGER_ERROR_EMPTY;
    }
};

/**
 * Validates triggers array
 */
export const validateTriggers = (triggers: string[]): string | null => {
    // Filter out empty triggers for validation
    const validTriggers = triggers.filter((t) => t.trim());
    
    if (validTriggers.length === 0) {
        return FLOW_TRIGGERS_EMPTY;
    }

    // Validate each trigger
    for (const trigger of validTriggers) {
        const error = validateTrigger(trigger);
        if (error) {
            return error;
        }
    }

    try {
        triggersArraySchema.parse(validTriggers);
        return null;
    } catch (error) {
        if (error instanceof z.ZodError) {
            return error.issues[0]?.message || FLOW_TRIGGERS_EMPTY;
        }
        return FLOW_TRIGGERS_EMPTY;
    }
};

/**
 * Validates response field
 */
export const validateResponse = (response: string): string | null => {
    try {
        responseSchema.parse(response);
        return null;
    } catch (error) {
        if (error instanceof z.ZodError) {
            return error.issues[0]?.message || FLOW_RESPONSE_ERROR;
        }
        return FLOW_RESPONSE_ERROR;
    }
};

/**
 * Validates flow structure
 */
export const validateFlowStructure = (flow: {
    triggers: string[];
    response: string;
    nextAction?: string;
}): string | null => {
    try {
        flowStructureSchema.parse(flow);
        return null;
    } catch (error) {
        if (error instanceof z.ZodError) {
            return error.issues[0]?.message || "Invalid flow structure";
        }
        return "Invalid flow structure";
    }
};

/**
 * Validates create ChatbotFlow form data
 */
export const validateCreateChatbotFlowForm = (
    data: Partial<CreateChatbotFlowFormValues>
): ValidationResult => {
    const errors: Record<string, string> = {};

    const nameError = validateName(data.name ?? "");
    if (nameError) errors.name = nameError;

    const descriptionError = validateDescription(data.description);
    if (descriptionError) errors.description = descriptionError;

    // Validate triggers
    const triggers = data.flow?.triggers || [];
    const triggersError = validateTriggers(triggers);
    if (triggersError) errors.triggers = triggersError;

    // Validate response
    const responseError = validateResponse(data.flow?.response ?? "");
    if (responseError) errors.response = responseError;

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

/**
 * Validates update ChatbotFlow form data
 */
export const validateUpdateChatbotFlowForm = (
    data: Partial<UpdateChatbotFlowFormValues>
): ValidationResult => {
    const errors: Record<string, string> = {};

    // Only validate fields that are provided
    if (data.name !== undefined) {
        const nameError = validateName(data.name);
        if (nameError) errors.name = nameError;
    }

    if (data.description !== undefined) {
        const descriptionError = validateDescription(data.description);
        if (descriptionError) errors.description = descriptionError;
    }

    if (data.flow !== undefined) {
        const triggersError = validateTriggers(data.flow.triggers || []);
        if (triggersError) errors.triggers = triggersError;

        const responseError = validateResponse(data.flow.response || "");
        if (responseError) errors.response = responseError;
    }

    // Check if at least one field is provided
    const hasAnyField =
        data.name !== undefined ||
        data.description !== undefined ||
        data.flow !== undefined ||
        data.isActive !== undefined;

    if (!hasAnyField) {
        errors._form = "At least one field (name, description, flow, or isActive) must be provided for update";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

// Input sanitization helpers
// Note: We don't trim during typing to allow spaces. Trimming happens on blur/submit.
export const sanitizeName = (value: string): string => {
    return value.slice(0, NAME_MAX_LENGTH);
};

export const sanitizeDescription = (value: string): string => {
    return value.slice(0, DESCRIPTION_MAX_LENGTH);
};

export const sanitizeTrigger = (value: string): string => {
    return value.slice(0, TRIGGER_MAX_LENGTH);
};

export const sanitizeResponse = (value: string): string => {
    return value.slice(0, RESPONSE_MAX_LENGTH);
};

