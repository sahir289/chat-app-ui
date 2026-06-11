"use client";

import { useCallback, useEffect, useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { PasswordStrengthIndicator } from "@/components/shared/PasswordStrengthIndicator";
import { Button } from "@/components/shared/Button";
import { validateInviteToken, completeInvite, isAuthenticated } from "@/utils/authClient";

const MIN_PASSWORD_LENGTH = 8;

interface ValidationState {
  isValid: boolean;
  error: string | null;
}

const validatePassword = (password: string, confirmPassword: string): ValidationState => {
  if (!password.trim()) {
    return { isValid: false, error: "Password is required" };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { isValid: false, error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` };
  }
  if (password !== confirmPassword) {
    return { isValid: false, error: "Passwords do not match" };
  }
  return { isValid: true, error: null };
};

const LoadingSpinner = () => <div className="auth-spinner" aria-hidden />;

const LoadingState = ({ message }: { message: string }) => (
  <main className="auth-shell">
    <div className="auth-panel">
      <div className="text-center">
        <LoadingSpinner />
        <p className="mt-4 text-sm text-[#292555]/65">{message}</p>
      </div>
    </div>
  </main>
);

const ErrorState = ({ error, onNavigateToLogin }: { error: string; onNavigateToLogin: () => void }) => (
  <main className="auth-shell">
    <div className="auth-panel">
      <h1 className="auth-title">Invalid Invite</h1>
      <p className="auth-subtitle">{error}</p>
      <div className="mt-6">
        <Button onClick={onNavigateToLogin} className="w-full">
          Go to Login
        </Button>
      </div>
    </div>
  </main>
);

const FormContainer = ({ children }: { children: React.ReactNode }) => (
  <main className="auth-shell">
    <div className="auth-panel">{children}</div>
  </main>
);

export default function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const validateToken = useCallback(async (tokenValue: string) => {
    setValidating(true);
    setError(null);

    try {
      const result = await validateInviteToken(tokenValue);
      
      if (result.error || !result.data) {
        setError(result.error || "Invalid or expired invite token");
        setTokenValid(false);
        return;
      }

      setTokenValid(true);
      setEmail(result.data.email);
    } catch {
      setError("Failed to validate invite token. Please try again.");
      setTokenValid(false);
    } finally {
      setValidating(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/dashboard");
      return;
    }

    const tokenParam = searchParams.get("token");
    if (!tokenParam) {
      setError("Invite token is missing");
      setValidating(false);
      return;
    }

    setToken(tokenParam);
    void validateToken(tokenParam);
  }, [searchParams, router, validateToken]);

  const handlePasswordSuggestion = useCallback((suggestedPassword: string) => {
    setPassword(suggestedPassword);
    setConfirmPassword(suggestedPassword);
  }, []);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Invite token is missing");
      return;
    }

    const validation = validatePassword(password, confirmPassword);
    if (!validation.isValid) {
      setError(validation.error);
      return;
    }

    setLoading(true);
    try {
      const result = await completeInvite(token, password);
      
      if (result.error) {
        setError(result.error || "Unable to set password");
        return;
      }

      router.push("/auth/login?message=Account activated. Please log in.");
    } catch {
      setError("Failed to set password. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [token, password, confirmPassword, router]);

  const welcomeMessage = useMemo(
    () => (email ? `Welcome! Set a password for ${email} to activate your account.` : ""),
    [email]
  );

  const handleNavigateToLogin = useCallback(() => {
    router.push("/auth/login");
  }, [router]);

  if (validating) {
    return <LoadingState message="Validating invite token..." />;
  }

  if (!tokenValid) {
    return (
      <ErrorState
        error={error || "This invite link is invalid or has expired."}
        onNavigateToLogin={handleNavigateToLogin}
      />
    );
  }

  return (
    <FormContainer>
      <h1 className="auth-title">Set Your Password</h1>
      {welcomeMessage && (
        <p className="auth-subtitle">{welcomeMessage}</p>
      )}

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1 relative">
          <label className="text-sm font-medium text-[#292555]/85">Password</label>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onPasswordSuggested={handlePasswordSuggestion}
            onFocus={() => setPasswordFocused(true)}
            onBlur={() => setPasswordFocused(false)}
            placeholder="••••••••"
            required
            minLength={MIN_PASSWORD_LENGTH}
            showPasswordSuggestion={true}
          />
          <PasswordStrengthIndicator password={password} show={passwordFocused} />
          <p className="mt-1 text-xs text-[#292555]/55">
            Must be at least {MIN_PASSWORD_LENGTH} characters
          </p>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-[#292555]/85">Confirm Password</label>
          <PasswordInput
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="••••••••"
            required
            minLength={MIN_PASSWORD_LENGTH}
          />
        </div>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? "Setting password..." : "Activate Account"}
        </Button>
      </form>
    </FormContainer>
  );
}

