import type { ChatbotFlow } from "@/hooks/useChatbotFlows";

export interface ChatbotFlowFormData {
    name: string;
    description: string;
    triggers: string[];
    response: string;
    isActive: boolean;
}

export interface FormErrors {
    name?: string;
    description?: string;
    triggers?: string;
    response?: string;
    _form?: string;
}

export interface ChatbotFlowFormProps {
    formData: ChatbotFlowFormData;
    formErrors: FormErrors;
    isCreating: boolean;
    onNameChange: (value: string) => void;
    onNameBlur: () => void;
    onDescriptionChange: (value: string) => void;
    onDescriptionBlur: () => void;
    onTriggerChange: (index: number, value: string) => void;
    onTriggerBlur: () => void;
    onResponseChange: (value: string) => void;
    onResponseBlur: () => void;
    onIsActiveChange: (checked: boolean) => void;
    onAddTrigger: () => void;
    onSubmit: () => void;
}

export interface ChatbotFlowViewProps {
    flow: ChatbotFlow;
    onEdit: () => void;
    onDelete: () => void;
}

export interface ChatbotFlowEditFormProps {
    flow: ChatbotFlow;
    onSave: (data: {
        name?: string;
        description?: string;
        flow?: { triggers: string[]; response: string };
        isActive?: boolean;
    }) => void;
    onCancel: () => void;
}

