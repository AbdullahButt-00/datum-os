import { ButtonHTMLAttributes, forwardRef } from "react";
import { clsx } from "clsx";

type Variant = "primary" | "secondary" | "ghost" | "danger";

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }>(
  ({ className, variant = "primary", ...props }, ref) => (
    <button
      ref={ref}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line disabled:opacity-50 disabled:pointer-events-none",
        variant === "primary" && "bg-blueprint text-paper hover:bg-ink",
        variant === "secondary" && "bg-transparent border border-blueprint text-blueprint hover:bg-blueprint hover:text-paper",
        variant === "ghost" && "bg-transparent text-blueprint hover:bg-paper2",
        variant === "danger" && "bg-risk text-paper hover:opacity-90",
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
