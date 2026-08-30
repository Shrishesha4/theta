import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "./cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-xs font-semibold ring-offset-background transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:opacity-90 font-semibold shadow-xs active:scale-[0.98]",
        secondary: "bg-secondary text-secondary-foreground hover:opacity-90 border border-border active:scale-[0.98]",
        outline: "bg-transparent hover:bg-muted text-foreground border border-border active:scale-[0.98]",
        ghost: "bg-transparent hover:bg-muted/80 text-foreground/80 hover:text-foreground",
        destructive: "bg-rose-600 hover:bg-rose-500 text-white font-semibold shadow-xs active:scale-[0.98]",
        accent: "bg-primary text-primary-foreground hover:opacity-90 font-semibold shadow-xs active:scale-[0.98]",
        link: "text-foreground underline-offset-4 hover:underline p-0 h-auto"
      },
      size: {
        default: "h-9 px-4 py-2 gap-2",
        sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
        xs: "h-7 px-2.5 text-[11px] rounded-lg gap-1",
        lg: "h-11 px-6 text-sm rounded-xl gap-2.5",
        icon: "h-9 w-9 p-0 rounded-xl"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);

export const Button = React.forwardRef(({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled = false,
  children,
  type = 'button',
  ...props
}, ref) => {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : type}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-3.5 w-3.5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </Comp>
  );
});

Button.displayName = "Button";
export { cn };
