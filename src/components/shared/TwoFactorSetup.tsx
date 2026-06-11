"use client";

import { useState } from "react";
import { FormInput } from "./FormInput";
import { Button } from "./Button";
import { setup2FA, verifySetup2FA } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import { Shield, CheckCircle2, Copy, Download } from "lucide-react";
import Image from "next/image";

interface TwoFactorSetupProps {
  onComplete: (backupCodes: string[]) => void;
  onCancel?: () => void;
}

export function TwoFactorSetup({ onComplete, onCancel }: TwoFactorSetupProps) {
  const [step, setStep] = useState<"qr" | "verify" | "backup">("qr");
  const [qrCode, setQrCode] = useState<string>("");
  const [secret, setSecret] = useState<string>("");
  const [token, setToken] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { success: showSuccess, error: showError } = useToast();

  const handleSetup = async () => {
    setLoading(true);
    setError(null);

    const result = await setup2FA();
    setLoading(false);

    if (result.error || !result.data) {
      const errorMsg = result.error || "Failed to setup 2FA";
      setError(errorMsg);
      showError(errorMsg);
      return;
    }

    setQrCode(result.data.qrCode);
    setSecret(result.data.secret);
    setStep("verify");
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!token || token.length < 6) {
      setError("Please enter a valid 6-digit code");
      setLoading(false);
      return;
    }

    const result = await verifySetup2FA(token);
    setLoading(false);

    if (result.error || !result.data) {
      const errorMsg = result.error || "Verification failed";
      setError(errorMsg);
      showError(errorMsg);
      return;
    }

    setBackupCodes(result.data.backupCodes);
    setStep("backup");
    showSuccess("2FA enabled successfully!");
  };

  const handleCopySecret = () => {
    navigator.clipboard.writeText(secret);
    showSuccess("Secret copied to clipboard");
  };

  const handleDownloadBackupCodes = () => {
    const content = `Backup Codes for Two-Factor Authentication\n\n` +
      `Save these codes in a safe place. Each code can only be used once.\n\n` +
      backupCodes.map((code, i) => `${i + 1}. ${code}`).join("\n") +
      `\n\nGenerated: ${new Date().toLocaleString()}`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "2fa-backup-codes.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showSuccess("Backup codes downloaded");
  };

  const handleCopyBackupCodes = () => {
    const text = backupCodes.join("\n");
    navigator.clipboard.writeText(text);
    showSuccess("Backup codes copied to clipboard");
  };

  if (step === "qr") {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-indigo-600" />
          <h3 className="text-lg font-semibold text-slate-900">Enable Two-Factor Authentication</h3>
        </div>
        <p className="text-sm text-slate-600">
          Two-factor authentication adds an extra layer of security to your account. You'll need an authenticator app like Google Authenticator or Authy.
        </p>
        {error && (
          <div className="rounded-md bg-rose-50 border border-rose-200 p-3">
            <p className="text-sm text-rose-800">{error}</p>
          </div>
        )}
        <div className="flex gap-2">
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
              Cancel
            </Button>
          )}
          <Button onClick={handleSetup} disabled={loading} className="flex-1">
            {loading ? "Setting up..." : "Start Setup"}
          </Button>
        </div>
      </div>
    );
  }

  if (step === "verify") {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-indigo-600" />
          <h3 className="text-lg font-semibold text-slate-900">Scan QR Code</h3>
        </div>
        <p className="text-sm text-slate-600">
          Scan this QR code with your authenticator app, then enter the 6-digit code to verify.
        </p>

        {qrCode && (
          <div className="flex flex-col items-center space-y-4">
            <div className="rounded-lg border-2 border-slate-200 p-4 bg-white">
              <Image width={256} height={256} src={qrCode} alt="QR Code" className="w-64 h-64" />
            </div>
            <div className="w-full space-y-2">
              <p className="text-xs text-slate-500 text-center">Or enter this code manually:</p>
              <div className="flex items-center gap-2">
                <FormInput
                  value={secret}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCopySecret}
                  className="shrink-0"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <FormInput
            type="text"
            value={token}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "").slice(0, 6);
              setToken(value);
              setError(null);
            }}
            placeholder="000000"
            maxLength={6}
            required
            className="text-center text-2xl tracking-widest font-mono"
            autoFocus
            label="Verification Code"
          />

          {error && (
            <div className="rounded-md bg-rose-50 border border-rose-200 p-3">
              <p className="text-sm text-rose-800">{error}</p>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStep("qr")}
              className="flex-1"
            >
              Back
            </Button>
            <Button
              type="submit"
              disabled={loading || token.length < 6}
              className="flex-1"
            >
              {loading ? "Verifying..." : "Verify & Enable"}
            </Button>
          </div>
        </form>
      </div>
    );
  }

  // Backup codes step
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        <h3 className="text-lg font-semibold text-slate-900">Save Your Backup Codes</h3>
      </div>
      <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
        <p className="text-sm text-amber-800 font-medium mb-2">Important: Save these codes now!</p>
        <p className="text-xs text-amber-700">
          These backup codes can be used to access your account if you lose access to your authenticator app. Each code can only be used once.
        </p>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div className="grid grid-cols-2 gap-2 font-mono text-sm">
          {backupCodes.map((code, i) => (
            <div key={i} className="p-2 bg-white rounded border border-slate-200 text-center">
              {code}
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={handleCopyBackupCodes}
          className="flex-1"
        >
          <Copy className="h-4 w-4 mr-2" />
          Copy Codes
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={handleDownloadBackupCodes}
          className="flex-1"
        >
          <Download className="h-4 w-4 mr-2" />
          Download
        </Button>
      </div>

      <Button
        onClick={() => onComplete(backupCodes)}
        className="w-full"
      >
        I've Saved My Codes
      </Button>
    </div>
  );
}

