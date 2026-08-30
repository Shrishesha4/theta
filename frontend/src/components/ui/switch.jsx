import * as React from "react";
import * as SwitchPrimitives from "@radix-ui/react-switch";
import { cn } from "./cn";

const Switch = React.forwardRef(({
  className,
  label,
  description,
  disabled = false,
  checked,
  onCheckedChange,
  ...props
}, ref) => {
  return (
    <label className={cn("flex items-center justify-between cursor-pointer gap-3 select-none", disabled && "opacity-50 cursor-not-allowed", className)}>
      {(label || description) && (
        <div className="flex flex-col">
          {label && <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">{label}</span>}
          {description && <span className="text-[11px] text-stone-500 dark:text-stone-400 leading-snug">{description}</span>}
        </div>
      )}
      <SwitchPrimitives.Root
        ref={ref}
        disabled={disabled}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={cn(
          "peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-amber-600 data-[state=unchecked]:bg-stone-200 dark:data-[state=unchecked]:bg-stone-800",
          className
        )}
        {...props}
      >
        <SwitchPrimitives.Thumb
          className={cn(
            "pointer-events-none block h-5 w-5 rounded-full bg-white dark:bg-stone-950 shadow-md ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
          )}
        />
      </SwitchPrimitives.Root>
    </label>
  );
});
Switch.displayName = SwitchPrimitives.Root.displayName;

export { Switch };
