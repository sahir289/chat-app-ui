"use client";

import { CloudUpload, RefreshCw } from "lucide-react";
import { Button as AntButton } from "antd";
import { CRM_PRIMARY_BUTTON_CLASS, CRM_SECONDARY_BUTTON_CLASS } from "./constants";
import type { CrmPrimaryButtonStyle } from "./types";

type CrmSyncToolbarProps = {
  primaryButtonStyle: CrmPrimaryButtonStyle;
  canSyncLeads: boolean;
  isBackfilling: boolean;
  onRefresh: () => void;
  onSyncNow: () => void;
};

export function CrmSyncToolbar({
  primaryButtonStyle,
  canSyncLeads,
  isBackfilling,
  onRefresh,
  onSyncNow,
}: CrmSyncToolbarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0" />
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
        <AntButton
          type="default"
          icon={<RefreshCw className="h-4 w-4" />}
          className={CRM_SECONDARY_BUTTON_CLASS}
          onClick={onRefresh}
          title="Reload integrations, mappings, and sync logs"
        >
          Refresh
        </AntButton>
        <span title={!canSyncLeads ? "Connect a CRM to sync leads" : undefined}>
          <AntButton
            type="primary"
            icon={<CloudUpload className="h-4 w-4" />}
            className={CRM_PRIMARY_BUTTON_CLASS}
            style={primaryButtonStyle}
            loading={isBackfilling}
            onClick={onSyncNow}
            disabled={!canSyncLeads || isBackfilling}
          >
            Sync Now
          </AntButton>
        </span>
      </div>
    </div>
  );
}
