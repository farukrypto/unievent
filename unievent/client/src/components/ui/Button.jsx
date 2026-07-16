import { Loader2 } from "lucide-react";

const VARIANT_STYLES = {
  primary:
    "bg-primary-600 text-white hover:bg-primary-700 focus-visible:ring-primary-600",
  accent:
    "bg-accent-600 text-white hover:bg-accent-700 focus-visible:ring-accent-600",
  outline:
    "bg-white text-ink border border-border hover:bg-surface focus-visible:ring-primary-600",
  ghost: "bg-transparent text-ink hover:bg-surface focus-visible:ring-primary-600",
  danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-600",
};

const SIZE_STYLES = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

/**
 * Base button used across the app. Handles loading state (disables +
 * shows spinner) so async actions never leave the button in a broken state.
 */
const Button = ({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) => {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold
        transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60
        ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${className}`}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
};

export default Button;
