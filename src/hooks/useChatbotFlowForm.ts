import { useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import { useConfirmation } from "@/contexts/ConfirmationContext";
import {
    validateCreateChatbotFlowForm,
    validateUpdateChatbotFlowForm,
    sanitizeName,
    sanitizeDescription,
    sanitizeTrigger,
    sanitizeResponse,
} from "@/validators/chatbotFlowValidators";
import type { ChatbotFlowFormData, FormErrors } from "@/components/dashboard/ChatbotFlows";
const INITIAL_FORM_DATA: ChatbotFlowFormData = {
    name: "",
    description: "",
    triggers: [""],
    response: "",
    isActive: true,
};

interface UseChatbotFlowFormProps {
    selectedPropertyId: string | null;
    createFlow: (data: {
        propertyId: string;
        name: string;
        description?: string;
        flow: { triggers: string[]; response: string };
        isActive?: boolean;
    }) => Promise<{ success: boolean; error?: string }>;
    updateFlow: (
        id: string,
        data: {
            name?: string;
            description?: string;
            flow?: { triggers: string[]; response: string };
            isActive?: boolean;
        }
    ) => Promise<{ success: boolean; error?: string }>;
    deleteFlow: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export function useChatbotFlowForm({
    selectedPropertyId,
    createFlow,
    updateFlow,
    deleteFlow,
}: UseChatbotFlowFormProps) {
    const { success, error: showError } = useToast();
    const { confirm } = useConfirmation();

    const [isCreating, setIsCreating] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<ChatbotFlowFormData>(INITIAL_FORM_DATA);
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    const handleNameChange = (value: string) => {
        const sanitized = sanitizeName(value);
        setFormData((prev) => ({ ...prev, name: sanitized }));
        if (formErrors.name) {
            setFormErrors((prev) => ({ ...prev, name: undefined }));
        }
    };

    const handleNameBlur = () => {
        const validation = validateCreateChatbotFlowForm({ name: formData.name });
        if (validation.errors.name) {
            setFormErrors((prev) => ({ ...prev, name: validation.errors.name }));
        } else {
            setFormErrors((prev) => ({ ...prev, name: undefined }));
        }
    };

    const handleDescriptionChange = (value: string) => {
        const sanitized = sanitizeDescription(value);
        setFormData((prev) => ({ ...prev, description: sanitized }));
        if (formErrors.description) {
            setFormErrors((prev) => ({ ...prev, description: undefined }));
        }
    };

    const handleDescriptionBlur = () => {
        const validation = validateCreateChatbotFlowForm({ description: formData.description });
        if (validation.errors.description) {
            setFormErrors((prev) => ({ ...prev, description: validation.errors.description }));
        } else {
            setFormErrors((prev) => ({ ...prev, description: undefined }));
        }
    };

    const handleTriggerChange = (index: number, value: string) => {
        const sanitized = sanitizeTrigger(value);
        const newTriggers = [...formData.triggers];
        newTriggers[index] = sanitized;
        setFormData((prev) => ({ ...prev, triggers: newTriggers }));
        if (formErrors.triggers) {
            setFormErrors((prev) => ({ ...prev, triggers: undefined }));
        }
    };

    const handleTriggerBlur = () => {
        const validation = validateCreateChatbotFlowForm({
            flow: { triggers: formData.triggers, response: formData.response },
        });
        if (validation.errors.triggers) {
            setFormErrors((prev) => ({ ...prev, triggers: validation.errors.triggers }));
        } else {
            setFormErrors((prev) => ({ ...prev, triggers: undefined }));
        }
    };

    const handleResponseChange = (value: string) => {
        const sanitized = sanitizeResponse(value);
        setFormData((prev) => ({ ...prev, response: sanitized }));
        if (formErrors.response) {
            setFormErrors((prev) => ({ ...prev, response: undefined }));
        }
    };

    const handleResponseBlur = () => {
        const validation = validateCreateChatbotFlowForm({
            flow: { triggers: formData.triggers, response: formData.response },
        });
        if (validation.errors.response) {
            setFormErrors((prev) => ({ ...prev, response: validation.errors.response }));
        } else {
            setFormErrors((prev) => ({ ...prev, response: undefined }));
        }
    };

    const handleAddTrigger = () => {
        setFormData((prev) => ({ ...prev, triggers: [...prev.triggers, ""] }));
    };

    const handleIsActiveChange = (checked: boolean) => {
        setFormData((prev) => ({ ...prev, isActive: checked }));
    };

    const resetForm = () => {
        setFormData(INITIAL_FORM_DATA);
        setFormErrors({});
    };

    const handleCreate = async () => {
        if (!selectedPropertyId) {
            showError("Please select a property first");
            return;
        }

        const validation = validateCreateChatbotFlowForm({
            name: formData.name,
            description: formData.description,
            flow: {
                triggers: formData.triggers,
                response: formData.response,
            },
        });

        if (!validation.isValid) {
            setFormErrors(validation.errors);
            if (validation.errors._form) {
                showError(validation.errors._form);
            }
            return;
        }

        setIsCreating(true);
        setFormErrors({});

        const validTriggers = formData.triggers.filter((t) => t.trim()).map((t) => t.trim());

        const result = await createFlow({
            propertyId: selectedPropertyId,
            name: formData.name.trim(),
            description: formData.description.trim() || undefined,
            flow: {
                triggers: validTriggers,
                response: formData.response.trim(),
            },
            isActive: formData.isActive,
        });

        setIsCreating(false);

        if (result.success) {
            success("Chatbot flow created successfully");
            resetForm();
        } else {
            showError(result.error || "Failed to create flow");
        }
    };

    const handleUpdate = async (
        id: string,
        data: {
            name?: string;
            description?: string;
            flow?: { triggers: string[]; response: string };
            isActive?: boolean;
        }
    ) => {
        const validation = validateUpdateChatbotFlowForm(data);
        if (!validation.isValid) {
            if (validation.errors._form) {
                showError(validation.errors._form);
            } else {
                showError("Please fix the validation errors");
            }
            return;
        }

        const result = await updateFlow(id, data);
        if (result.success) {
            success("Chatbot flow updated successfully");
            setEditingId(null);
        } else {
            showError(result.error || "Failed to update flow");
        }
    };

    const handleDelete = async (id: string) => {
        const confirmed = await confirm({
            title: "Delete Chatbot Flow",
            message: "Are you sure you want to delete this chatbot flow? This action cannot be undone.",
            confirmText: "Delete",
            cancelText: "Cancel",
            variant: "danger",
        });

        if (confirmed) {
            const result = await deleteFlow(id);
            if (result.success) {
                success("Chatbot flow deleted successfully");
            } else {
                showError(result.error || "Failed to delete flow");
            }
        }
    };

    return {
        // State
        isCreating,
        editingId,
        formData,
        formErrors,
        // Setters
        setEditingId,
        // Handlers
        handleNameChange,
        handleNameBlur,
        handleDescriptionChange,
        handleDescriptionBlur,
        handleTriggerChange,
        handleTriggerBlur,
        handleResponseChange,
        handleResponseBlur,
        handleAddTrigger,
        handleIsActiveChange,
        handleCreate,
        handleUpdate,
        handleDelete,
    };
}

