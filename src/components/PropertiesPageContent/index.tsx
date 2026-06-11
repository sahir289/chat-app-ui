"use client";

import { useState, useEffect } from "react";
import { PropertySnippetPanel } from "@/components/PropertySnippetPanel";
import { EmptyState } from "@/components/shared/EmptyState";
import { PropertiesList } from "@/components/properties/PropertiesList";
import { FormInput } from "@/components/shared/FormInput";
import { authJson, getCurrentUser } from "@/utils/authClient";
import { useToast } from "@/contexts/ToastContext";
import { useProperty } from "@/contexts/PropertyContext";
import type { Property } from "@/hooks/useProperties";
import { logger } from "@/utils/logger";
import { validateWebsiteName, validateDomain } from "@/utils/propertyValidation";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

type PropertyRow = Property;

export default function PropertiesPageContent() {
  const { error: showError, success } = useToast();
  const { properties, loading, error, refreshProperties } = useProperty();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<PropertyRow | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<PropertyRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [canDelete, setCanDelete] = useState(false);
  const [editProperty, setEditProperty] = useState<PropertyRow | null>(null);
  const [editingName, setEditingName] = useState("");
  const [editingDomain, setEditingDomain] = useState("");
  const [editing, setEditing] = useState(false);
  const [editFieldErrors, setEditFieldErrors] = useState<{ name: string | null; domain: string | null }>({
    name: null,
    domain: null,
  });

  useEffect(() => {
    const loadUserRole = async () => {
      try {
        const result = await getCurrentUser();
        if (result.data) {
          const role = result.data.role;
          // Only ADMIN and SUPER_ADMIN can delete properties
          setCanDelete(role === "ADMIN" || role === "SUPER_ADMIN");
        }
      } catch (err) {
        logger.error("[PropertiesPageContent] Failed to load user role", err);
        setCanDelete(false);
      }
    };
    void loadUserRole();
  }, []);

  return (
    <main className="h-full min-h-0 bg-slate-50 px-4 py-4 text-slate-900 sm:px-6 sm:py-5">
      <div className="mx-auto w-full">
        <section>
          <PropertySnippetPanel onPropertyCreated={refreshProperties} />
        </section>

        <section className="mt-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Your properties
          </h2>
          {loading && (
            <span className="text-xs text-slate-500">Loading…</span>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <p className="mt-2 text-sm text-slate-500">Loading properties...</p>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
            <p className="text-sm font-medium text-rose-800">Error: {error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 text-sm text-rose-600 hover:underline"
            >
              Retry
            </button>
          </div>
        ) : properties.length === 0 ? (
          <EmptyState
            title="No properties yet"
            message="Create a snippet above to add your first website property."
          />
        ) : (
          <PropertiesList
            properties={properties}
            copiedId={copiedId}
            setCopiedId={setCopiedId}
            onViewProperty={(property) => {
              setSelected(property);
              setIsPanelOpen(true);
            }}
            onDeleteProperty={(property) => {
              setDeleteConfirm(property);
            }}
            onError={showError}
            canDelete={canDelete}
          />
        )}
      </section>

      {/* Property detail panel */}
      {isPanelOpen && selected && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-3 sm:px-4"
          onClick={() => {
            setIsPanelOpen(false);
            setSelected(null);
          }}
        >
          <div 
            className="w-full max-w-lg rounded-xl sm:rounded-2xl bg-white shadow-xl max-h-[90vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-3 sm:px-4 py-2.5 sm:py-3 shrink-0">
              <div className="flex-1 min-w-0 pr-2">
                <h3 className="text-sm font-semibold text-slate-900 truncate">
                  {selected.name}
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  {selected.domain || "No domain set"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsPanelOpen(false);
                  setSelected(null);
                }}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 active:bg-slate-300 shrink-0"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 px-3 sm:px-4 py-3 text-sm overflow-y-auto flex-1">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Widget key
                </p>
                <p className="mt-1 font-mono text-xs text-slate-700 break-all">
                  {selected.widgetKey}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
                  Embed snippet
                </p>
                <pre className="max-h-40 overflow-auto rounded-lg bg-slate-900 px-3 py-2 text-[10px] sm:text-[11px] text-slate-100">
{`<script>
  (function () {
    var s = document.createElement("script");
    s.src = "${BACKEND_URL ? BACKEND_URL.replace(/\/+$/, "") : ""}/widget.js?widgetKey=${selected.widgetKey}";
    s.async = true;
    document.head.appendChild(s);
  })();
</script>`}
                </pre>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3 border-t border-slate-200 px-3 sm:px-4 py-2.5 sm:py-3 shrink-0 justify-end">
              <button
                type="button"
                onClick={() => {
                  setEditProperty(selected);
                  setEditingName(selected.name);
                  setEditingDomain(selected.domain || "");
                  setEditFieldErrors({ name: null, domain: null });
                  setIsPanelOpen(false);
                }}
                className="inline-flex items-center justify-center rounded-full border border-blue-200 bg-blue-50 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-blue-700 shadow-sm hover:border-blue-300 hover:bg-blue-100 active:bg-blue-200 flex-1 sm:flex-initial min-w-0"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPanelOpen(false);
                  setSelected(null);
                }}
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50 active:bg-slate-100 flex-1 sm:flex-initial min-w-0"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3 sm:px-4">
          <div className="w-full max-w-md rounded-xl sm:rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-4 sm:px-6 py-4 sm:py-5 overflow-y-auto flex-1">
              <div className="mb-4 flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100">
                  <svg
                    className="h-6 w-6 text-rose-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                    Delete Property?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 sm:p-4">
                <p className="text-xs sm:text-sm font-medium text-amber-900">
                  ⚠️ Warning: All associated data will be removed
                </p>
                <ul className="mt-2 space-y-1 text-[11px] sm:text-xs text-amber-800">
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5">•</span>
                    <span>All chats and messages for this property</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5">•</span>
                    <span>All leads collected from this property</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5">•</span>
                    <span>All AI training data and knowledge sources</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-xs font-semibold text-slate-700 truncate">
                  Property: <span className="font-normal">{deleteConfirm.name}</span>
                </p>
                {deleteConfirm.domain && (
                  <p className="mt-1 text-xs font-semibold text-slate-700 truncate">
                    Domain: <span className="font-normal">{deleteConfirm.domain}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 sm:gap-3 border-t border-slate-200 px-4 sm:px-6 py-3 sm:py-4 shrink-0">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 active:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    setDeleting(true);
                    const result = await authJson(`/api/properties/${deleteConfirm.id}`, "DELETE");
                    if (result.error) {
                      // If token expired, redirect will happen in authJson
                      if (result.error.includes("Session expired") || result.error.includes("Invalid or expired token")) {
                        return; // Redirect will happen automatically
                      }
                      showError(result.error || "Failed to delete property");
                      setDeleting(false);
                      return;
                    }
                    // Refresh properties to ensure sync with backend
                    await refreshProperties();
                    setDeleteConfirm(null);
                    if (selected?.id === deleteConfirm.id) {
                      setIsPanelOpen(false);
                      setSelected(null);
                    }
                    success("Property deleted successfully");
                  } catch (err) {
                    logger.error("Failed to delete property", err);
                    showError("Failed to delete property. Please try again.");
                  } finally {
                    setDeleting(false);
                  }
                }}
                disabled={deleting}
                className="inline-flex items-center rounded-lg bg-rose-600 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-rose-700 active:bg-rose-800 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? "Deleting..." : "Yes, Delete Property"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Property Modal */}
      {editProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-3 sm:px-4">
          <div className="w-full max-w-md rounded-xl sm:rounded-2xl bg-white shadow-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-200 shrink-0">
              <h3 className="text-base sm:text-lg font-semibold text-slate-900">
                Edit Property
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Update the website name and domain for this property.
              </p>
            </div>

            <div className="px-4 sm:px-6 py-4 sm:py-5 overflow-y-auto flex-1">
              <div className="space-y-4">
                <div>
                  <FormInput
                    id="edit-property-name"
                    label="Website name"
                    labelRequired
                    value={editingName}
                    onChange={(e) => {
                      setEditingName(e.target.value);
                      if (editFieldErrors.name) {
                        setEditFieldErrors((prev) => ({
                          ...prev,
                          name: validateWebsiteName(e.target.value),
                        }));
                      }
                    }}
                    onBlur={() => {
                      setEditFieldErrors((prev) => ({
                        ...prev,
                        name: validateWebsiteName(editingName),
                      }));
                    }}
                    placeholder="My Marketing Site"
                    error={editFieldErrors.name || undefined}
                    aria-invalid={editFieldErrors.name ? "true" : "false"}
                    aria-describedby={editFieldErrors.name ? "edit-property-name-error" : undefined}
                  />
                </div>

                <div>
                  <FormInput
                    id="edit-property-domain"
                    label="Domain (optional)"
                    value={editingDomain}
                    onChange={(e) => {
                      setEditingDomain(e.target.value);
                      if (editFieldErrors.domain) {
                        // Trim before validation to match backend behavior (validation doesn't trim)
                        const trimmed = e.target.value.trim();
                        setEditFieldErrors((prev) => ({
                          ...prev,
                          domain: validateDomain(trimmed || null),
                        }));
                      }
                    }}
                    onBlur={() => {
                      // Trim before validation to match backend behavior (validation doesn't trim)
                      const trimmed = editingDomain.trim();
                      setEditFieldErrors((prev) => ({
                        ...prev,
                        domain: validateDomain(trimmed || null),
                      }));
                    }}
                    placeholder="example.com"
                    error={editFieldErrors.domain || undefined}
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    aria-invalid={editFieldErrors.domain ? "true" : "false"}
                    aria-describedby={editFieldErrors.domain ? "edit-property-domain-error" : undefined}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 sm:gap-3 border-t border-slate-200 px-4 sm:px-6 py-3 sm:py-4 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditProperty(null);
                  setEditingName("");
                  setEditingDomain("");
                  setEditFieldErrors({ name: null, domain: null });
                }}
                disabled={editing}
                className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 active:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  // Validate fields
                  // Trim domain before validation to match backend behavior (validation doesn't trim)
                  const nameError = validateWebsiteName(editingName);
                  const domainError = validateDomain(editingDomain.trim() || null);

                  setEditFieldErrors({
                    name: nameError,
                    domain: domainError,
                  });

                  if (nameError || domainError) {
                    return;
                  }

                  // Check if anything changed
                  const nameChanged = editingName.trim() !== editProperty.name;
                  const domainChanged = (editingDomain.trim() || null) !== (editProperty.domain || null);

                  if (!nameChanged && !domainChanged) {
                    setEditProperty(null);
                    setEditingName("");
                    setEditingDomain("");
                    setEditFieldErrors({ name: null, domain: null });
                    return;
                  }

                  try {
                    setEditing(true);
                    const updateData: { name?: string; domain?: string | null } = {};
                    if (nameChanged) {
                      updateData.name = editingName.trim();
                    }
                    if (domainChanged) {
                      updateData.domain = editingDomain.trim() || null;
                    }

                    const result = await authJson(`/api/properties/${editProperty.id}`, "PATCH", updateData);

                    if (result.error) {
                      // If token expired, redirect will happen in authJson
                      if (result.error.includes("Session expired") || result.error.includes("Invalid or expired token")) {
                        return; // Redirect will happen automatically
                      }

                      // Check for name-related errors
                      if (
                        result.error.includes("name") && !result.error.includes("domain")
                      ) {
                        setEditFieldErrors((prev) => ({ ...prev, name: result.error }));
                        return;
                      }
                      // Check for domain-related errors
                      if (result.error.includes("domain")) {
                        setEditFieldErrors((prev) => ({ ...prev, domain: result.error }));
                        return;
                      }

                      showError(result.error || "Failed to update property");
                      return;
                    }

                    // Refresh properties to ensure sync with backend
                    await refreshProperties();
                    setEditProperty(null);
                    setEditingName("");
                    setEditingDomain("");
                    setEditFieldErrors({ name: null, domain: null });
                    success("Property updated successfully");
                  } catch (err) {
                    logger.error("Failed to update property", err);
                    showError("Failed to update property. Please try again.");
                  } finally {
                    setEditing(false);
                  }
                }}
                disabled={editing}
                className="inline-flex items-center rounded-lg bg-blue-600 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm hover:bg-blue-700 active:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editing ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </main>
  );
}