import { useState } from "react";
import { useToast } from "@/contexts/ToastContext";
import { useConfirmation } from "@/contexts/ConfirmationContext";
import {
    validateCreateQuickReplyForm,
    validateUpdateQuickReplyForm,
    sanitizeLabel,
    sanitizeMessage,
    type UpdateQuickReplyFormValues,
} from "@/validators/quickReplyValidators";
import type { QuickReplyFormData, FormErrors } from "@/components/dashboard/QuickReply";
import type { QuickReply } from "@/hooks/useQuickReplies";

const INITIAL_FORM_DATA: QuickReplyFormData = {
    label: "",
    message: "",
    order: "",
    isActive: true,
};

interface UseQuickReplyFormProps {
    selectedPropertyId: string | null;
    quickReplies: QuickReply[];
    createQuickReply: (data: {
        propertyId: string;
        label: string;
        message: string;
        order?: number;
        isActive?: boolean;
    }) => Promise<{ success: boolean; error?: string }>;
    updateQuickReply: (
        id: string,
        data: UpdateQuickReplyFormValues
    ) => Promise<{ success: boolean; error?: string }>;
    deleteQuickReply: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export function useQuickReplyForm({
    selectedPropertyId,
    quickReplies,
    createQuickReply,
    updateQuickReply,
    deleteQuickReply,
}: UseQuickReplyFormProps) {
    const { success, error: showError } = useToast();
    const { confirm } = useConfirmation();

    const [isCreating, setIsCreating] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [formData, setFormData] = useState<QuickReplyFormData>(INITIAL_FORM_DATA);
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    // Check if order already exists for this property
    const checkOrderExists = (orderValue: number, excludeId?: string): boolean => {
        return quickReplies.some((qr) => qr.order === orderValue && qr.id !== excludeId);
    };

    const handleLabelChange = (value: string) => {
        const sanitized = sanitizeLabel(value);
        setFormData((prev) => ({ ...prev, label: sanitized }));
        if (formErrors.label) {
            setFormErrors((prev) => ({ ...prev, label: undefined }));
        }
    };

    const handleLabelBlur = () => {
        const labelTrimmed = formData.label.trim();
        if (!labelTrimmed) {
            setFormErrors((prev) => ({ ...prev, label: "Label cannot be empty" }));
        } else if (labelTrimmed.length > 50) {
            setFormErrors((prev) => ({ ...prev, label: "Label cannot exceed 50 characters" }));
        } else {
            setFormErrors((prev) => ({ ...prev, label: undefined }));
        }
    };

    const handleMessageChange = (value: string) => {
        const sanitized = sanitizeMessage(value);
        setFormData((prev) => ({ ...prev, message: sanitized }));
        if (formErrors.message) {
            setFormErrors((prev) => ({ ...prev, message: undefined }));
        }
    };

    const handleMessageBlur = () => {
        const messageTrimmed = formData.message.trim();
        if (!messageTrimmed) {
            setFormErrors((prev) => ({ ...prev, message: "Message cannot be empty" }));
        } else if (messageTrimmed.length > 500) {
            setFormErrors((prev) => ({ ...prev, message: "Message cannot exceed 500 characters" }));
        } else {
            setFormErrors((prev) => ({ ...prev, message: undefined }));
        }
    };

    const handleOrderChange = (value: string) => {
        if (value === "") {
            setFormData((prev) => ({ ...prev, order: "" }));
            if (formErrors.order) {
                setFormErrors((prev) => ({ ...prev, order: undefined }));
            }
        } else {
            const numValue = parseInt(value, 10);
            if (!isNaN(numValue) && numValue >= 0 && Number.isInteger(numValue)) {
                setFormData((prev) => ({ ...prev, order: numValue }));
                if (formErrors.order) {
                    setFormErrors((prev) => ({ ...prev, order: undefined }));
                }
            }
        }
    };

    const handleOrderBlur = () => {
        if (formData.order !== "") {
            const orderNum =
                typeof formData.order === "number"
                    ? formData.order
                    : parseInt(String(formData.order), 10);

            if (isNaN(orderNum) || orderNum < 0 || !Number.isInteger(orderNum)) {
                setFormErrors((prev) => ({ ...prev, order: "Order must be a non-negative integer" }));
            } else if (checkOrderExists(orderNum)) {
                setFormErrors((prev) => ({
                    ...prev,
                    order: "Order already exists. Delete/update the old quick reply or choose another order.",
                }));
            } else {
                setFormErrors((prev) => ({ ...prev, order: undefined }));
            }
        } else {
            setFormErrors((prev) => ({ ...prev, order: undefined }));
        }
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

        // Validate form data (convert empty string order to undefined for validation)
        const validationData = {
            ...formData,
            order: formData.order === "" ? undefined : formData.order,
        };
        const validation = validateCreateQuickReplyForm(validationData);
        if (!validation.isValid) {
            setFormErrors(validation.errors);
            if (validation.errors._form) {
                showError(validation.errors._form);
            }
            return;
        }

        setIsCreating(true);
        setFormErrors({});

        const result = await createQuickReply({
            propertyId: selectedPropertyId,
            label: formData.label.trim(),
            message: formData.message.trim(),
            // Only send order if it's been explicitly set, let backend auto-assign otherwise
            ...(formData.order !== "" ? { order: formData.order as number } : {}),
            isActive: formData.isActive,
        });

        setIsCreating(false);

        if (result.success) {
            success("Quick reply created successfully");
            resetForm();
        } else {
            showError(result.error || "Failed to create quick reply");
        }
    };

    const handleUpdate = async (id: string, data: UpdateQuickReplyFormValues) => {
        // Validate update data
        const validation = validateUpdateQuickReplyForm(data);
        if (!validation.isValid) {
            if (validation.errors._form) {
                showError(validation.errors._form);
            } else {
                showError("Please fix the validation errors");
            }
            return;
        }

        const result = await updateQuickReply(id, data);
        if (result.success) {
            success("Quick reply updated successfully");
            setEditingId(null);
        } else {
            showError(result.error || "Failed to update quick reply");
        }
    };

    const handleDelete = async (id: string) => {
        const confirmed = await confirm({
            title: "Delete Quick Reply",
            message: "Are you sure you want to delete this quick reply? This action cannot be undone.",
            confirmText: "Delete",
            cancelText: "Cancel",
            variant: "danger",
        });

        if (confirmed) {
            const result = await deleteQuickReply(id);
            if (result.success) {
                success("Quick reply deleted successfully");
            } else {
                showError(result.error || "Failed to delete quick reply");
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
        handleLabelChange,
        handleLabelBlur,
        handleMessageChange,
        handleMessageBlur,
        handleOrderChange,
        handleOrderBlur,
        handleIsActiveChange,
        handleCreate,
        handleUpdate,
        handleDelete,
    };
}

