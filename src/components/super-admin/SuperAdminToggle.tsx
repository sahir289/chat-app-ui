"use client";

import type { ReactNode } from "react";

type SuperAdminToggleProps = {
    checked: boolean;
    disabled?: boolean;
    onChange: () => void;
    label?: ReactNode;
    activeLabel?: ReactNode;
    inactiveLabel?: ReactNode;
};

export function SuperAdminToggle({
    checked,
    disabled = false,
    onChange,
    label,
    activeLabel,
    inactiveLabel,
}: SuperAdminToggleProps) {
    return (
        <label className="relative inline-flex cursor-pointer items-center gap-3">
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                disabled={disabled}
                className="peer sr-only"
            />
            <div className="relative h-6 w-11 rounded-full bg-slate-200 transition-colors after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-slate-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-[var(--color-primary)] peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[color-mix(in_srgb,var(--color-primary)_24%,white)] peer-disabled:cursor-not-allowed peer-disabled:opacity-60" />
            {label || activeLabel || inactiveLabel ? (
                <span className="text-sm font-medium text-slate-700">
                    {label}
                    {activeLabel || inactiveLabel ? (
                        <span className="ml-2 text-xs text-slate-500">
                            {checked ? activeLabel : inactiveLabel}
                        </span>
                    ) : null}
                </span>
            ) : null}
        </label>
    );
}
