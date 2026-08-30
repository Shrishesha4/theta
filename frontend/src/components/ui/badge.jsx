import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "./cn";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors select-none",
  {
    variants: {
      variant: {
        default: "bg-muted text-muted-foreground border-border",
        secondary: "bg-secondary text-secondary-foreground border-border",
        primary: "bg-primary text-primary-foreground border-primary font-semibold",
        accent: "bg-muted text-foreground border-border font-mono text-[10px]",
        success: "bg-emerald-950/60 text-emerald-300 border-emerald-800/60 font-medium dark:bg-emerald-950/60 dark:text-emerald-300",
        warning: "bg-amber-950/60 text-amber-300 border-amber-800/60 font-medium dark:bg-amber-950/60 dark:text-amber-300",
        destructive: "bg-rose-950/60 text-rose-300 border-rose-800/60 font-medium dark:bg-rose-950/60 dark:text-rose-300",
        outline: "text-muted-foreground border-border",
        software: "bg-muted text-foreground border-border font-mono",
        hardware: "bg-secondary text-secondary-foreground border-border font-mono",
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);

export function Badge({
  className,
  variant,
  ...props
}) {
  return (
    <span
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}
