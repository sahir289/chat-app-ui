"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { PasswordStrengthIndicator } from "@/components/shared/PasswordStrengthIndicator";
import { Button } from "@/components/shared/Button";
import { resetPassword } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";

export default function ResetPasswordContent() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success: showSuccess, error: showError } = useToast();

  const token = searchParams.get("token");

  useEffect(() => {
    if (!token) {
      setError("Invalid reset link. Please request a new password reset.");
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    if (!token) {
      setError("Invalid reset link. Please request a new password reset.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long");
      return;
    }

    if (password.length > 100) {
      setError("Password must be at most 100 characters long");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    const result = await resetPassword(token, password);
    setLoading(false);

    if (result.error) {
      // Handle field-specific errors from backend
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
        // Show field-specific errors, or fall back to general error
        const fieldErrorMessages = Object.values(result.fieldErrors).join(". ");
        const errorMessage = fieldErrorMessages || result.error;
        setError(errorMessage);
        showError(errorMessage);
      } else {
        setError(result.error);
        showError(result.error);
      }
      return;
    }

    setSuccess(true);
    showSuccess("Password has been reset successfully. You can now log in with your new password.");

    // Redirect to login after 2 seconds
    setTimeout(() => {
      router.push("/auth/login?message=Password reset successful. Please log in with your new password.");
    }, 2000);
  };

  if (success) {
    return (
      <main className="auth-shell">
        <div className="auth-panel">
          <h1 className="auth-title">Password Reset Successful</h1>
          <p className="mt-2 text-sm text-[#292555]/75">
            Your password has been reset successfully. You can now log in with your new password.
          </p>
          <Button
            onClick={() => router.push("/auth/login")}
            className="mt-6 w-full"
          >
            Go to Login
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <div className="auth-panel">
        <h1 className="auth-title">Reset Password</h1>
        <p className="auth-subtitle">
          Enter your new password below.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1 relative">
            <label className="text-sm font-medium text-[#292555]/85">New Password</label>
            <PasswordInput
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                // Clear field error when user starts typing
                if (fieldErrors.newPassword || fieldErrors.password) {
                  setFieldErrors((prev) => {
                    const newErrors = { ...prev };
                    delete newErrors.newPassword;
                    delete newErrors.password;
                    return newErrors;
                  });
                }
                // Clear general error if it was a password error
                if (error && (error.includes("password") || error.includes("Password"))) {
                  setError("");
                }
              }}
              onPasswordSuggested={(suggestedPassword) => {
                setPassword(suggestedPassword);
                setConfirmPassword(suggestedPassword);
              }}
              onFocus={() => setPasswordFocused(true)}
              onBlur={() => setPasswordFocused(false)}
              placeholder="••••••••"
              required
              minLength={8}
              maxLength={100}
              error={fieldErrors.newPassword || fieldErrors.password}
              showPasswordSuggestion={true}
            />
            <PasswordStrengthIndicator password={password} show={passwordFocused} />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-[#292555]/85">Confirm Password</label>
            <PasswordInput
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                // Clear error when user starts typing
                if (error?.includes("match")) {
                  setError("");
                }
              }}
              placeholder="••••••••"
              required
              minLength={8}
              maxLength={100}
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading || !token}>
            {loading ? "Resetting..." : "Reset Password"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-[#292555]/65">
          <Link href="/auth/login" className="landing-nav-muted hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </main>
  );
}