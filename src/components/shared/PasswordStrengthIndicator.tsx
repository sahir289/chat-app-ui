"use client";

import React from "react";
import { checkPasswordRequirements } from "@/utils/passwordStrength";
import { CheckCircle2, XCircle } from "lucide-react";

interface PasswordStrengthIndicatorProps {
  password: string;
  show: boolean;
  className?: string;
}

export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  password,
  show,
  className = "",
}) => {
  const requirements = checkPasswordRequirements(password);

  // Only show when password field is focused and has content
  const shouldShow = show && password && password.trim().length > 0;

  if (!shouldShow) {
    return null;
  }

  return (
    <div className={`absolute top-full left-0 right-0 z-50 mt-1 ${className}`}>
      {/* Arrow pointing up */}
      <div className="absolute -top-1 left-5 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[6px] border-l-transparent border-r-transparent border-b-slate-200"></div>
      <div className="absolute -top-0.5 left-5 w-0 h-0 border-l-[5px] border-r-[5px] border-b-[5px] border-l-transparent border-r-transparent border-b-white"></div>
      
      {/* Popup card */}
      <div className="rounded-md border border-slate-200 bg-white p-3 shadow-md">
        <h4 className="text-xs font-medium text-slate-700">
          Password must meet the following requirements:
        </h4>
        <ul className="space-y-1.5">
          {requirements.map((requirement, index) => (
            <li key={index} className="flex items-center gap-2">
              {requirement.met ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="w-3.5 h-3.5 text-red-600 shrink-0" />
              )}
              <span
                className={`text-xs ${
                  requirement.met ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {requirement.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

