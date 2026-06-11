"use client";

import { logger } from "@/utils/logger";
import { useState, useEffect } from "react";
import { Button } from "../shared/Button";
import { authGet, authJson } from "../../utils/authClient";
import { useProperties } from "../../hooks/useProperties";
import { useToast } from "../../contexts/ToastContext";

interface EditAgentModalProps {
  agentId: string;
  agentName: string;
  agentEmail: string;
  isOpen: boolean;
  onClose: () => void;
  onUpdated?: () => void;
}

type ChatAccessScope = "ALL_CHATS" | "ONLY_ASSIGNED_CHATS";

const defaultModuleAccess = {
  leadsAccess: false,
  analyticsAccess: false,
  propertiesAccess: false,
  knowledgeBaseAccess: false,
  visitorsAccess: false,
  companyAccess: false,
  billingAccess: false,
  settingsAccess: false,
};

interface AgentAccessData {
  moduleAccess: {
    leadsAccess: boolean;
    analyticsAccess: boolean;
    propertiesAccess: boolean;
    knowledgeBaseAccess: boolean;
    visitorsAccess: boolean;
    companyAccess: boolean;
    billingAccess: boolean;
    settingsAccess: boolean;
  } | null;
  chatAccessScope: ChatAccessScope;
  propertyIds: string[];
  properties: Array<{ id: string; name: string; domain: string | null }>;
}

export function EditAgentModal({
  agentId,
  agentName,
  agentEmail,
  isOpen,
  onClose,
  onUpdated,
}: EditAgentModalProps) {
  const { properties, loading: loadingProperties } = useProperties();
  const { success, error: showError } = useToast();
  const [loading, setLoading] = useState(false);
  const [loadingAccess, setLoadingAccess] = useState(false);
  const [moduleAccess, setModuleAccess] = useState(defaultModuleAccess);
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>([]);
  const [chatAccessScope, setChatAccessScope] = useState<ChatAccessScope>("ALL_CHATS");

  // Load agent access data
  useEffect(() => {
    if (isOpen && agentId) {
      const loadAccess = async () => {
        try {
          setLoadingAccess(true);
          setModuleAccess(defaultModuleAccess);
          setSelectedPropertyIds([]);
          setChatAccessScope("ALL_CHATS");
          const result = await authGet<AgentAccessData>(`/api/team/${agentId}/access`);
          if (result.error) {
            throw new Error(result.error);
          }
          if (result.data) {
            if (result.data.moduleAccess) {
              setModuleAccess(result.data.moduleAccess);
            }
            setChatAccessScope(result.data.chatAccessScope || "ALL_CHATS");
            setSelectedPropertyIds(result.data.propertyIds || []);
          }
        } catch (err) {
          logger.error("[EditAgentModal] Failed to load agent access", err);
          showError(err instanceof Error ? err.message : "Failed to load agent access");
        } finally {
          setLoadingAccess(false);
        }
      };
      void loadAccess();
    }
  }, [isOpen, agentId, showError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await authJson<AgentAccessData>(
        `/api/team/${agentId}/access`,
        "PATCH",
        {
          moduleAccess,
          chatAccessScope,
          propertyIds: selectedPropertyIds,
        }
      );

      if (result.error) {
        throw new Error(result.error);
      }

      success("Agent access updated successfully");
      onClose();
      if (onUpdated) {
        onUpdated();
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Failed to update agent access");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Edit Agent Access</h2>
              <p className="text-sm text-slate-500 mt-1">
                {agentName} ({agentEmail})
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Close"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {loadingAccess ? (
            <div className="py-8 text-center text-slate-500">Loading agent access...</div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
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

              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Property Access</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Select which properties/websites this agent can see data for. If none selected,
                  agent will not see any property data.
                </p>
                {loadingProperties ? (
                  <p className="text-sm text-slate-500">Loading properties...</p>
                ) : properties.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No properties available. Create a property first.
                  </p>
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
                              setModuleAccess((prev) => ({ ...prev, propertiesAccess: true }));
                            } else {
                              setSelectedPropertyIds((prev) => {
                                const next = prev.filter((id) => id !== property.id);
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

              <div>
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
                        name="edit-agent-chat-access"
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

              <div className="flex gap-3 pt-4 border-t border-slate-200">
                <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading || loadingAccess}>
                  {loading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

