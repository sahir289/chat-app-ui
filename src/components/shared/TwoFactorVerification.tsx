"use client";

import { useState } from "react";
import { FormInput } from "./FormInput";
import { Button } from "./Button";

interface TwoFactorVerificationProps {
  userId: string;
  userEmail: string;
  onVerify: (token: string) => Promise<void>;
  onCancel?: () => void;
  loading?: boolean;
  error?: string | null;
}

export function TwoFactorVerification({
  userEmail,
  onVerify,
  onCancel,
  loading = false,
  error: externalError,
}: TwoFactorVerificationProps) {
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const normalizedToken = token.trim().replace(/\s+/g, "").toUpperCase();
  const canSubmit = normalizedToken.length >= 6;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!canSubmit) {
      setError("Enter a 6-digit code or backup code");
      return;
    }

    setIsSubmitting(true);
    try {
      await onVerify(normalizedToken);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayError = externalError || error;

  return (
    <div className="auth-panel">
      <h1 className="auth-title">Two-Factor Authentication</h1>
      <p className="auth-subtitle">
        Enter your authenticator code or a backup code
      </p>
      <p className="mt-1 text-xs text-[#292555]/50">{userEmail}</p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <FormInput
          type="text"
          value={token}
          onChange={(e) => {
            const value = e.target.value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 8);
            setToken(value);
            setError(null);
          }}
          placeholder="000000 or A1B2C3D4"
          maxLength={8}
          required
          className="text-center text-2xl tracking-widest font-mono uppercase"
          autoFocus
          label="Verification or Backup Code"
        />
        <p className="text-xs text-[#292555]/55">
          You can also use a backup code if you don't have access to your authenticator app
        </p>

        {displayError && (
          <div className="rounded-md bg-rose-50 border border-rose-200 p-3">
            <p className="text-sm text-rose-800">{displayError}</p>
          </div>
        )}

        <div className="flex gap-2">
          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
              className="flex-1"
              disabled={loading || isSubmitting}
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            className="flex-1"
            disabled={loading || isSubmitting || !canSubmit}
          >
            {loading || isSubmitting ? "Verifying..." : "Verify"}
          </Button>
        </div>
      </form>
    </div>
  );
}

