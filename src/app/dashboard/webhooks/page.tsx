"use client";

import { useState } from "react";
import { FeatureGate } from "@/components/shared/FeatureGate";
import { useWebhooks } from "@/hooks/useWebhooks";
import { Card } from "@/components/shared/Card";
import { Button } from "@/components/shared/Button";
import { Modal } from "@/components/shared/Modal";
import { FormInput } from "@/components/shared/FormInput";
import { EmptyState } from "@/components/shared/EmptyState";
import { Skeleton } from "@/components/shared/Skeleton";
import { useToast } from "@/contexts/ToastContext";
import { useConfirmation } from "@/contexts/ConfirmationContext";

const WEBHOOK_EVENTS = [
  "chat.created",
  "chat.assigned",
  "chat.closed",
  "message.created",
  "lead.created",
  "visitor.created",
];

export default function WebhooksPage() {
  const { webhooks, loading, error, createWebhook, updateWebhook, deleteWebhook, testWebhook } =
    useWebhooks();
  const { error: showError, success } = useToast();
  const { confirm } = useConfirmation();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedWebhook, setSelectedWebhook] = useState<string | null>(null);
  const [formData, setFormData] = useState({ url: "", events: [] as string[], isActive: true });
  const validateWebhookUrl = (url: string): string | null => {
    if (!url || typeof url !== "string" || url.trim().length === 0) {
      return "URL is required";
    }
    try {
      const urlObj = new URL(url);
      if (urlObj.protocol !== "http:" && urlObj.protocol !== "https:") {
        return "Only HTTP and HTTPS URLs are allowed";
      }
      // Prevent localhost/internal IPs in production
      if (process.env.NODE_ENV === "production") {
        const hostname = urlObj.hostname.toLowerCase();
        if (
          hostname === "localhost" ||
          hostname === "127.0.0.1" ||
          hostname === "0.0.0.0" ||
          hostname.startsWith("192.168.") ||
          hostname.startsWith("10.") ||
          hostname.match(/^172\.(1[6-9]|2[0-9]|3[0-1])\./)
        ) {
          return "Internal/localhost URLs are not allowed in production";
        }
      }
      return null;
    } catch {
      return "Invalid URL format";
    }
  };

  const handleCreate = async () => {
    if (!formData.url || formData.events.length === 0) {
      showError("URL and at least one event are required");
      return;
    }

    const urlError = validateWebhookUrl(formData.url);
    if (urlError) {
      showError(urlError);
      return;
    }

    try {
      await createWebhook(formData);
      setIsCreateModalOpen(false);
      setFormData({ url: "", events: [], isActive: true });
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to create webhook");
    }
  };

  const handleUpdate = async () => {
    if (!selectedWebhook || !formData.url || formData.events.length === 0) {
      showError("URL and at least one event are required");
      return;
    }

    const urlError = validateWebhookUrl(formData.url);
    if (urlError) {
      showError(urlError);
      return;
    }

    try {
      await updateWebhook(selectedWebhook, formData);
      setIsEditModalOpen(false);
      setSelectedWebhook(null);
      setFormData({ url: "", events: [], isActive: true });
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to update webhook");
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: "Delete Webhook",
      message: "Are you sure you want to delete this webhook?",
      confirmText: "Delete",
      cancelText: "Cancel",
      variant: "danger",
    });
    
    if (!confirmed) return;

    try {
      await deleteWebhook(id);
      success("Webhook deleted successfully");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to delete webhook");
    }
  };

  const handleTest = async (id: string) => {
    try {
      await testWebhook(id, "chat.created", { test: true });
      success("Webhook test sent successfully");
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to test webhook");
    }
  };

  const openEditModal = (webhook: any) => {
    setSelectedWebhook(webhook.id);
    setFormData({
      url: webhook.url,
      events: webhook.events,
      isActive: webhook.isActive,
    });
    setIsEditModalOpen(true);
  };

  if (loading) {
    return (
      <main className="h-full min-h-0 bg-slate-50 px-4 py-4 sm:px-6 sm:py-5">
        <Skeleton className="h-64 w-full" />
      </main>
    );
  }

  return (
    <FeatureGate feature="webhooks">
      <main className="h-full min-h-0 bg-slate-50 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
      <div className="mb-4 flex items-center justify-end">
        <Button onClick={() => setIsCreateModalOpen(true)}>Create Webhook</Button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 p-3">
          <p className="text-sm font-medium text-rose-800">Error: {error}</p>
        </div>
      )}

      {webhooks.length === 0 ? (
        <EmptyState
          title="No webhooks"
          message="Create your first webhook to receive real-time events"
        />
      ) : (
        <div className="space-y-4">
          {webhooks.map((webhook) => (
            <Card key={webhook.id}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="mb-2 flex items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{webhook.url}</h3>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        webhook.isActive
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {webhook.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div className="mb-2 flex flex-wrap gap-2">
                    {webhook.events.map((event) => (
                      <span
                        key={event}
                        className="rounded-full bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700"
                      >
                        {event}
                      </span>
                    ))}
                  </div>
                  {webhook.lastTriggeredAt && (
                    <p className="text-xs text-slate-500">
                      Last triggered: {new Date(webhook.lastTriggeredAt).toLocaleString()}
                    </p>
                  )}
                </div>
                <div className="ml-4 flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => handleTest(webhook.id)}>
                    Test
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => openEditModal(webhook)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(webhook.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={isCreateModalOpen}
        title="Create Webhook"
        onClose={() => {
          setIsCreateModalOpen(false);
          setFormData({ url: "", events: [], isActive: true });
        }}
        primaryLabel="Create"
        onPrimary={handleCreate}
      >
        <div className="space-y-4">
          <FormInput
            type="url"
            value={formData.url}
            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            placeholder="https://example.com/webhook"
            label="URL"
          />
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-700">Events</label>
            <div className="space-y-2">
              {WEBHOOK_EVENTS.map((event) => (
                <label key={event} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.events.includes(event)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({ ...formData, events: [...formData.events, event] });
                      } else {
                        setFormData({
                          ...formData,
                          events: formData.events.filter((ev) => ev !== event),
                        });
                      }
                    }}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-sm text-slate-700">{event}</span>
                </label>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600"
            />
            <span className="text-sm text-slate-700">Active</span>
          </label>
        </div>
      </Modal>

      <Modal
        open={isEditModalOpen}
        title="Edit Webhook"
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedWebhook(null);
          setFormData({ url: "", events: [], isActive: true });
        }}
        primaryLabel="Update"
        onPrimary={handleUpdate}
      >
        <div className="space-y-4">
          <FormInput
            type="url"
            value={formData.url}
            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            placeholder="https://example.com/webhook"
            label="URL"
          />
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-700">Events</label>
            <div className="space-y-2">
              {WEBHOOK_EVENTS.map((event) => (
                <label key={event} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.events.includes(event)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({ ...formData, events: [...formData.events, event] });
                      } else {
                        setFormData({
                          ...formData,
                          events: formData.events.filter((ev) => ev !== event),
                        });
                      }
                    }}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-sm text-slate-700">{event}</span>
                </label>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="rounded border-slate-300 text-indigo-600"
            />
            <span className="text-sm text-slate-700">Active</span>
          </label>
        </div>
      </Modal>
      </main>
    </FeatureGate>
  );
}

