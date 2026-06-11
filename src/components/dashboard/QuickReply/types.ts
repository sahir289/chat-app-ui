import type { UpdateQuickReplyFormValues } from "@/validators/quickReplyValidators";

export interface QuickReply {
    id: string;
    label: string;
    message: string;
    order: number;
    isActive: boolean;
}

export interface QuickReplyFormData {
    label: string;
    message: string;
    order: number | "";
    isActive: boolean;
}

export interface FormErrors {
    label?: string;
    message?: string;
    order?: string;
    _form?: string;
}

export interface QuickReplyFormProps {
    formData: QuickReplyFormData;
    formErrors: FormErrors;
    isCreating: boolean;
    onLabelChange: (value: string) => void;
    onLabelBlur: () => void;
    onMessageChange: (value: string) => void;
    onMessageBlur: () => void;
    onOrderChange: (value: string) => void;
    onOrderBlur: () => void;
    onIsActiveChange: (checked: boolean) => void;
    onSubmit: () => void;
}

export interface QuickReplyViewProps {
    quickReply: QuickReply;
    onEdit: () => void;
    onDelete: () => void;
}

export interface QuickReplyEditFormProps {
    quickReply: QuickReply;
    quickReplies: Array<{ id: string; order: number }>;
    onSave: (data: UpdateQuickReplyFormValues) => void;
    onCancel: () => void;
}

