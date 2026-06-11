"use client";

import { logger } from "@/utils/logger";
import { useState, useEffect } from "react";
import { FormInput } from "../shared/FormInput";
import { Button } from "../shared/Button";
import { inviteAgentApi, authGet } from "../../utils/authClient";
import { useUpgradeModal } from "../../contexts/UpgradeModalContext";
import { useModuleAccess } from "../../hooks/useModuleAccess";
import { useProperties } from "../../hooks/useProperties";

interface InviteAgentFormProps {
  onInviteSent?: () => void;
  refreshTrigger?: number;
}

type ChatAccessScope = "ALL_CHATS" | "ONLY_ASSIGNED_CHATS";

export function InviteAgentForm({ onInviteSent, refreshTrigger }: InviteAgentFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [agentCount, setAgentCount] = useState<number | null>(null);
  const [loadingCount, setLoadingCount] = useState(false);
  const { openModal: openUpgradeModal } = useUpgradeModal();
  const { isPro } = useModuleAccess();
  const { properties, loading: loadingProperties } = useProperties();

  // Module access state (only for PRO companies)
  const [moduleAccess, setModuleAccess] = useState({
    leadsAccess: false,
    analyticsAccess: false,
    propertiesAccess: false,
    knowledgeBaseAccess: false,
    visitorsAccess: false,
    companyAccess: false,
    billingAccess: false,
    settingsAccess: false,
  });

  // Property selection state (only for PRO companies)
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);
  const [chatAccessScope, setChatAccessScope] = useState<ChatAccessScope>("ALL_CHATS");

  // Load agent count on mount and when refreshTrigger changes
  useEffect(() => {
    const loadAgentCount = async () => {
      try {
        setLoadingCount(true);
        const result = await authGet<{ data: any[]; pagination: any }>("/api/users?page=1&limit=100");
        if (result.data) {
          // Count active agents (excluding owner and deleted users)
          // Backend already filters deleted users, but adding defensive check
          const agents = (result.data.data || []).filter(
            (user: any) => 
              user.role === "AGENT" && 
              user.isActive && 
              !user.isOwner &&
              !user.deletedAt // Additional check for deleted users
          );
          setAgentCount(agents.length);
        }
      } catch (err) {
        logger.error("[InviteAgentForm] Failed to load agent count", err);
      } finally {
        setLoadingCount(false);
      }
    };
    void loadAgentCount();
  }, [refreshTrigger]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setError(null);

    // Validate name if provided (optional but must be valid if provided)
    if (name.trim() && name.trim().length > 255) {
      setError("Name is too long (max 255 characters)");
      return;
    }

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    // Check if limit reached for FREE users (only block if already at limit)
    if (!isPro() && agentCount !== null && agentCount >= 2) {
      setError("Upgrade to Pro to add more agents. Free plan allows 2 agents.");
      openUpgradeModal();
      return;
    }

    setLoading(true);
    // Only AGENT role allowed for invites
    // Allow module access for all companies (Pro and Free)
    // Admin can grant access to agents regardless of subscription tier
    const result = await inviteAgentApi(
      name.trim() || undefined,
      email.trim(),
      "AGENT",
      moduleAccess,
      selectedPropertyIds,
      chatAccessScope
    );
    setLoading(false);

    if (result.error) {
      // Handle field-specific errors from backend
      if (result.fieldErrors) {
        // Show field-specific errors
        const fieldErrorMessages = Object.values(result.fieldErrors).join(". ");
        setError(fieldErrorMessages || result.error);
      } else {
        setError(result.error);
      }
      // Check if error is about upgrade
      if (result.error.includes("Upgrade to Pro") || result.error.includes("Free plan")) {
        openUpgradeModal();
      }
      return;
    }

    const inviteMessage = `Invite sent to ${result.data?.email}. Expires ${new Date(result.data?.inviteExpires || "").toLocaleDateString()}`;
    
    // Show upgrade message if needed
    if (result.data?.shouldShowUpgrade) {
      setStatus(inviteMessage);
      // Show upgrade modal after a short delay
      setTimeout(() => {
        openUpgradeModal();
      }, 1000);
    } else {
      setStatus(inviteMessage);
    }

    setName("");
    setEmail("");
    setModuleAccess({
      leadsAccess: false,
      analyticsAccess: false,
      propertiesAccess: false,
      knowledgeBaseAccess: false,
      visitorsAccess: false,
      companyAccess: false,
      billingAccess: false,
      settingsAccess: false,
    });
    setSelectedPropertyIds([]);
    setChatAccessScope("ALL_CHATS");
    
    // Update agent count
    if (agentCount !== null) {
      setAgentCount(agentCount + 1);
    }
    
    // Trigger refresh of team list
    if (onInviteSent) {
      onInviteSent();
    }
  };

  const isLimitReached = !isPro() && agentCount !== null && agentCount >= 2;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Invite agent</h2>
      <p className="mt-1 text-sm text-slate-500">
        Send an invite email to a teammate. They will set their password and activate their account.
      </p>

      <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
        <FormInput
          placeholder="Agent name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          label="Name (optional)"
        />

        <FormInput
          type="email"
          placeholder="agent@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          label="Email"
        />

        {/* Agent Access Control - Available for all companies (Pro and Free) */}
        <>
          <div className="mt-6 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Module Access</h3>
            <p className="text-xs text-slate-500 mb-4">
              Control which modules this agent can access. Chats and Messages are always enabled.
            </p>
            <div className="space-y-3">
              {[
                { key: "leadsAccess" as const, label: "Leads" },
                { key: "analyticsAccess" as const, label: "Analytics" },
                { key: "propertiesAccess" as const, label: "Properties" },
                { key: "knowledgeBaseAccess" as const, label: "Knowledge Base" },
                { key: "visitorsAccess" as const, label: "Visitors" },
                { key: "companyAccess" as const, label: "Company" },
                { key: "billingAccess" as const, label: "Billing" },
                { key: "settingsAccess" as const, label: "Account & security" },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={moduleAccess[key]}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setModuleAccess((prev) => ({ ...prev, [key]: checked }));
                      // When unchecking Properties module, clear all property selections
                      if (key === "propertiesAccess" && !checked) {
                        setSelectedPropertyIds([]);
                      }
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-slate-700">{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Property Access</h3>
            <p className="text-xs text-slate-500 mb-4">
              Select which properties/websites this agent can see data for. If none selected, agent will not see any property data.
            </p>
            {loadingProperties ? (
              <p className="text-sm text-slate-500">Loading properties...</p>
            ) : properties.length === 0 ? (
              <p className="text-sm text-slate-500">No properties available. Create a property first.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-3">
                {properties.map((property) => (
                  <label key={property.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPropertyIds.includes(property.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedPropertyIds((prev) => [...prev, property.id]);
                          // Auto-select Properties module when any property is selected
                          setModuleAccess((prev) => ({ ...prev, propertiesAccess: true }));
                        } else {
                          setSelectedPropertyIds((prev) => {
                            const next = prev.filter((id) => id !== property.id);
                            // Auto-deselect Properties module when no properties selected
                            if (next.length === 0) {
                              setModuleAccess((m) => ({ ...m, propertiesAccess: false }));
                            }
                            return next;
                          });
                        }
                      }}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-slate-700">
                      {property.name}
                      {property.domain && (
                        <span className="text-slate-500 ml-1">({property.domain})</span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-slate-200 pt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Chat Access</h3>
            <p className="text-xs text-slate-500 mb-4">
              Choose whether this agent can open every chat for the assigned properties or only chats assigned to them.
            </p>
            <div className="space-y-2">
              {[
                {
                  value: "ALL_CHATS" as const,
                  label: "All chats",
                  description: "Agent can open every chat from their approved properties.",
                },
                {
                  value: "ONLY_ASSIGNED_CHATS" as const,
                  label: "Only assigned chats",
                  description: "Agent can open only chats explicitly assigned to them.",
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3"
                >
                  <input
                    type="radio"
                    name="invite-agent-chat-access"
                    value={option.value}
                    checked={chatAccessScope === option.value}
                    onChange={() => setChatAccessScope(option.value)}
                    className="mt-0.5 h-4 w-4 border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-slate-800">{option.label}</span>
                    <span className="block text-xs text-slate-500">{option.description}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </>

        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </div>
        )}
        {status && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            {status}
          </div>
        )}

        <Button 
          type={isLimitReached ? "button" : "submit"}
          disabled={loading || loadingCount || isLimitReached} 
          className="w-full sm:w-auto"
        >
          {loading ? "Sending..." : isLimitReached ? "Upgrade to Pro" : "Send invite"}
        </Button>
        {isLimitReached && (
          <p className="text-xs text-slate-500 mt-1">
            Upgrade to Pro to add more agents. Free plan allows 2 agents.
          </p>
        )}
      </form>
    </div>
  );
}
