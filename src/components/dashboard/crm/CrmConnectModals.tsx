"use client";

import { FormInput } from "@/components/shared/FormInput";
import { Modal } from "@/components/shared/Modal";

type CrmConnectModalsProps = {
  isWebhookModalOpen: boolean;
  isHubSpotModalOpen: boolean;
  isWebhookSecretRevealOpen: boolean;
  isSaving: boolean;
  webhookUrl: string;
  webhookSecret: string;
  webhookSecretRevealOnce: string;
  hubspotToken: string;
  hubspotPortalId: string;
  onWebhookUrlChange: (value: string) => void;
  onWebhookSecretChange: (value: string) => void;
  onHubSpotTokenChange: (value: string) => void;
  onHubSpotPortalIdChange: (value: string) => void;
  onCloseWebhookModal: () => void;
  onCloseHubSpotModal: () => void;
  onCloseWebhookSecretReveal: () => void;
  onConnectWebhook: () => void;
  onConnectHubSpot: () => void;
};

export function CrmConnectModals({
  isWebhookModalOpen,
  isHubSpotModalOpen,
  isWebhookSecretRevealOpen,
  isSaving,
  webhookUrl,
  webhookSecret,
  webhookSecretRevealOnce,
  hubspotToken,
  hubspotPortalId,
  onWebhookUrlChange,
  onWebhookSecretChange,
  onHubSpotTokenChange,
  onHubSpotPortalIdChange,
  onCloseWebhookModal,
  onCloseHubSpotModal,
  onCloseWebhookSecretReveal,
  onConnectWebhook,
  onConnectHubSpot,
}: CrmConnectModalsProps) {
  return (
    <>
      <Modal
        open={isWebhookModalOpen}
        title="Connect Custom Webhook CRM"
        onClose={onCloseWebhookModal}
        primaryLabel={isSaving ? "Connecting..." : "Connect"}
        onPrimary={onConnectWebhook}
      >
        <div className="space-y-4">
          <FormInput
            type="url"
            label="Webhook URL"
            placeholder="https://client-crm.com/api/leads"
            value={webhookUrl}
            onChange={(event) => onWebhookUrlChange(event.target.value)}
          />
          <FormInput
            label="Webhook secret"
            placeholder="Your secret, or leave blank to auto-generate (shown once)"
            value={webhookSecret}
            onChange={(event) => onWebhookSecretChange(event.target.value)}
          />
        </div>
      </Modal>

      <Modal
        open={isWebhookSecretRevealOpen}
        title="Save your webhook signing secret"
        onClose={onCloseWebhookSecretReveal}
        primaryLabel="Done"
        onPrimary={onCloseWebhookSecretReveal}
      >
        <p className="mb-3 text-sm text-slate-600">
          This secret is used for the <code className="rounded bg-slate-100 px-1">X-Signature</code> HMAC. It is not
          stored in plaintext in the app and cannot be retrieved later — copy it to your receiver now.
        </p>
        <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-900">
          {webhookSecretRevealOnce}
        </pre>
      </Modal>

      <Modal
        open={isHubSpotModalOpen}
        title="Connect HubSpot CRM"
        onClose={onCloseHubSpotModal}
        primaryLabel={isSaving ? "Connecting..." : "Connect"}
        onPrimary={onConnectHubSpot}
      >
        <div className="space-y-4">
          <FormInput
            label="Service Key Token"
            placeholder="pat-na1-..."
            value={hubspotToken}
            onChange={(event) => onHubSpotTokenChange(event.target.value)}
          />
          <FormInput
            label="Portal / Account ID (optional)"
            placeholder="HubSpot portal ID"
            value={hubspotPortalId}
            onChange={(event) => onHubSpotPortalIdChange(event.target.value)}
          />
        </div>
      </Modal>
    </>
  );
}
