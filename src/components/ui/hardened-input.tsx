import * as React from "react"
import { cn } from "@/lib/utils"

export interface HardenedInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  fieldType?: 'email' | 'password' | 'text';
}

/**
 * Hardened input component designed to prevent autofill and cross-page prefill
 * Uses browser autofill guards and defensive attributes
 */
const HardenedInput = React.forwardRef<HTMLInputElement, HardenedInputProps>(
  ({ className, type, fieldType = 'text', name, value, onChange, ...props }, ref) => {
    const uniqueName = `${fieldType}-${Math.random().toString(36).substr(2, 9)}`;
    const inputKey = `hardened-${fieldType}-${Date.now()}`;
    
    return (
      <div className="relative">
        {/* Multiple autofill guards - hidden dummy inputs to trap browser autofill */}
        <input
          type="text"
          name="fake-username-trap"
          autoComplete="username"
          tabIndex={-1}
          className="sr-only opacity-0 absolute -top-20 left-0 h-0 w-0 p-0 m-0 border-0"
          defaultValue=""
          readOnly
        />
        <input
          type="password"
          name="fake-password-trap"
          autoComplete="current-password"
          tabIndex={-1}
          className="sr-only opacity-0 absolute -top-20 left-0 h-0 w-0 p-0 m-0 border-0"
          defaultValue=""
          readOnly
        />
        <input
          type="email"
          name="fake-email-trap"
          autoComplete="email"
          tabIndex={-1}
          className="sr-only opacity-0 absolute -top-20 left-0 h-0 w-0 p-0 m-0 border-0"
          defaultValue=""
          readOnly
        />
        
        {/* Actual input with maximum hardening */}
        <input
          key={inputKey}
          type={type}
          name={name || uniqueName}
          value={value || ""}
          onChange={onChange}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          autoSave="off"
          spellCheck="false"
          inputMode={fieldType === 'email' ? 'email' : undefined}
          data-lpignore="true"
          data-form-type="other"
          data-1p-ignore="true"
          defaultValue=""
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          ref={ref}
          {...props}
        />
      </div>
    )
  }
)
HardenedInput.displayName = "HardenedInput"

export { HardenedInput }