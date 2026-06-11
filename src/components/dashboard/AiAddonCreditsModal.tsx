"use client";

import { useEffect, useState } from "react";
import { Modal } from "@/components/shared/Modal";
import { FormInput } from "@/components/shared/FormInput";

export function AiAddonCreditsModal({
    open,
    onClose,
    onSubmit,
    submitting,
}: {
    open: boolean;
    onClose: () => void;
    onSubmit: (input: { message?: string | null; requestedCredits?: number | null }) => Promise<void>;
    submitting: boolean;
}) {
    const [message, setMessage] = useState("");
    const [creditsRaw, setCreditsRaw] = useState("");

    useEffect(() => {
        if (open) {
            setMessage("");
            setCreditsRaw("");
        }
    }, [open]);

    const handlePrimary = async () => {
        const trimmed = message.trim();
        let requestedCredits: number | null = null;
        if (creditsRaw.trim()) {
            const n = Number.parseInt(creditsRaw.trim(), 10);
            if (!Number.isFinite(n) || n < 1) {
                return;
            }
            requestedCredits = n;
        }
        await onSubmit({
            message: trimmed || null,
            requestedCredits,
        });
    };

    const creditsInvalid =
        creditsRaw.trim().length > 0 &&
        (!Number.isFinite(Number.parseInt(creditsRaw.trim(), 10)) ||
            Number.parseInt(creditsRaw.trim(), 10) < 1);

    return (
        <Modal
            open={open}
            title="Request addon credits"
            onClose={onClose}
            primaryLabel={submitting ? "Sending…" : "Send request"}
            secondaryLabel="Cancel"
            onPrimary={() => void handlePrimary()}
            onSecondary={onClose}
            primaryDisabled={submitting || creditsInvalid}
            size="md"
        >
            <p className="text-sm text-slate-600 mb-4">
                Your AI credit limit is reached. Send a request to our team. You can suggest how many credits you need
                and add a short note.
            </p>
            <div className="space-y-4">
                <FormInput
                    label="Requested credits (optional)"
                    type="text"
                    inputMode="numeric"
                    value={creditsRaw}
                    onChange={(e) => setCreditsRaw(e.target.value.replace(/[^\d]/g, ""))}
                    placeholder="e.g. 5000"
                    error={creditsInvalid ? "Enter a positive whole number or leave empty" : undefined}
                />
                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-700">Message (optional)</label>
                    <textarea
                        className="w-full min-h-[100px] rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength={2000}
                        placeholder="Anything we should know about your usage?"
                    />
                    <p className="text-xs text-slate-500">{message.length}/2000</p>
                </div>
            </div>
        </Modal>
    );
}
