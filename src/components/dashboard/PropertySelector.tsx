"use client";

import React, { useMemo } from "react";
import { Building2 } from "lucide-react";
import { Select } from "antd";
import type { SelectProps } from "antd";
import { Badge } from "../shared/Badge";

interface PropertyOption {
  id: string;
  name: string;
  domain?: string | null;
}

interface PropertySelectorProps {
  properties: PropertyOption[];
  value?: string;
  onChange: (id: string) => void;
}

export const PropertySelector: React.FC<PropertySelectorProps> = ({
  properties,
  value,
  onChange,
}) => {
  const options = useMemo<SelectProps["options"]>(
    () =>
      properties.map((property) => ({
        value: property.id,
        label: property.name,
        name: property.name,
        domain: property.domain,
        searchText: `${property.name} ${property.domain ?? ""}`.trim().toLowerCase(),
      })),
    [properties],
  );

  if (properties.length === 0) {
    return (
      <Badge variant="outline" className="text-xs">
        No properties yet
      </Badge>
    );
  }

  const selectedProperty = properties.find((p) => p.id === value) ?? properties[0];

  return (
    <div className="w-full min-w-0">
      <Select
        aria-label="Select workspace"
        className="w-full min-w-0 [&_.ant-select-selector]:!h-9 [&_.ant-select-selector]:!rounded-lg [&_.ant-select-selector]:!border-slate-200 [&_.ant-select-selector]:!px-2 [&_.ant-select-selector]:!py-0 [&_.ant-select-selector]:!shadow-sm hover:[&_.ant-select-selector]:!border-[var(--color-primary)] focus:[&_.ant-select-selector]:!border-[var(--color-primary)] [&_.ant-select-selection-item]:!leading-9"
        classNames={{ popup: { root: "!rounded-lg" } }}
        value={selectedProperty.id}
        options={options}
        onChange={(id) => onChange(id)}
        optionRender={(option) => {
          const item = option.data as {
            name?: string;
            domain?: string | null;
          };
          return (
            <div className="flex min-w-0 items-center gap-2 py-0.5">
              <Building2 className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-slate-700">
                  {item.name ?? option.label}
                </div>
                {item.domain && (
                  <div className="truncate text-xs text-slate-500">{item.domain}</div>
                )}
              </div>
            </div>
          );
        }}
        getPopupContainer={(trigger) => trigger.parentElement ?? document.body}
        listHeight={280}
        size="middle"
        title={
          selectedProperty.domain
            ? `${selectedProperty.name} (${selectedProperty.domain})`
            : selectedProperty.name
        }
      />
    </div>
  );
};


