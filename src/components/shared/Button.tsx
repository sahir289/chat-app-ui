import React from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-[#242424] text-white hover:bg-[#242424]/95 shadow-md hover:shadow-lg",
  secondary:
    "bg-[#292555]/6 text-[#292555] hover:bg-[#292555]/12 border border-[#292555]/15",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100",
  danger: "bg-red-600 text-white hover:bg-red-700 shadow-md hover:shadow-lg",
  success:
    "bg-emerald-600 text-white hover:bg-emerald-700 shadow-md hover:shadow-lg",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-[13px] leading-none rounded-lg",
  md: "px-4.5 py-2.5 text-sm leading-none rounded-xl",
  lg: "px-6 py-3 text-[15px] leading-none rounded-xl",
};

export const Button = React.memo<ButtonProps>(function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  isLoading = false,
  disabled,
  suppressHydrationWarning,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center font-semibold tracking-[-0.015em] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#242424] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      suppressHydrationWarning={suppressHydrationWarning ?? true}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : null}
      {children}
    </button>
  );
});
