import { forwardRef } from "react";

/**
 * Text input designed to work directly with react-hook-form's register().
 * Forwards ref so RHF can attach its listeners.
 */
const Input = forwardRef(({ label, error, id, className = "", ...props }, ref) => {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink">
          {label}
        </label>
      )}
      <input
        id={id}
        ref={ref}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink
          placeholder:text-slate-400 transition-colors
          ${error ? "border-red-400 focus-visible:ring-red-500" : "border-border"}
          ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
});

Input.displayName = "Input";

export default Input;
