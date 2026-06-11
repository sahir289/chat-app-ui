import { authFetch } from "./authClient";

import { logger } from "@/utils/logger";
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export type ExportFormat = "csv" | "pdf" | "excel";

/**
 * Export leads for Super Admin in the specified format
 */
export async function exportSuperAdminLeads(
  format: ExportFormat,
  companyId?: string | null,
  propertyId?: string | null,
  startDate?: string | null,
  endDate?: string | null
): Promise<void> {
  try {
    const queryParams = new URLSearchParams({
      format,
    });

    if (companyId) {
      queryParams.append("companyId", companyId);
    }

    if (propertyId) {
      queryParams.append("propertyId", propertyId);
    }

    if (startDate) {
      queryParams.append("startDate", startDate);
    }

    if (endDate) {
      queryParams.append("endDate", endDate);
    }

    const url = `${BACKEND_URL}/api/super-admin/leads/export?${queryParams.toString()}`;

    const response = await authFetch(url, {
      method: "GET",
    });

    if (!response.ok) {
      // Try to parse error as JSON, but handle non-JSON responses
      let errorMessage = `Failed to export leads: ${response.statusText}`;

      // Handle rate limit errors with user-friendly messages
      if (response.status === 429) {
        errorMessage = "Too many export requests. Please wait a moment and try again.";
      } else if (response.status === 403) {
        errorMessage = "Access denied. You may have reached your export limit or need to upgrade your plan.";
      }

      try {
        const errorData = await response.json();
        // Backend returns errors with 'message' field, not 'error'
        if (errorData?.message) {
          errorMessage = errorData.message;
        } else if (errorData?.error) {
          errorMessage = errorData.error;
        }
      } catch {
        // If response is not JSON, try to get text
        try {
          const text = await response.text();
          if (text?.trim()) {
            errorMessage = text;
          }
        } catch {
          // Keep the default error message
        }
      }
      throw new Error(errorMessage);
    }

    // Get filename from Content-Disposition header or generate one
    const contentDisposition = response.headers.get("Content-Disposition");
    let filename = `leads_${new Date().toISOString().split("T")[0]}`;

    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="(.+)"/);
      if (filenameMatch) {
        filename = filenameMatch[1];
      }
    } else {
      // Fallback: add extension based on format
      const extensions = {
        csv: ".csv",
        pdf: ".pdf",
        excel: ".xlsx",
      };
      filename += extensions[format];
    }

    // Get blob and create download link
    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    logger.error("[exportSuperAdminLeads] Error:", error);
    throw error;
  }
}

