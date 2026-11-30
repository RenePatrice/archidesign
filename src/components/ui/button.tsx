import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "dark" | "outline" | "outline-light" | "ghost";
type Size = "md" | "lg" | "sm";

const base =
  "group inline-flex items-center justify-center gap-3 font-semibold tracking-wide transition-[background-color,color,border-color,transform] duration-300 ease-[var(--ease-archi)] disabled:pointer-events-none disabled:opacity-50 select-none";

const variants: Record<Variant, string> = {
  primary: "bg-terracotta text-ivoire hover:bg-terracotta-deep",
  dark: "bg-charbon text-ivoire hover:bg-charbon-soft",
  outline: "border border-charbon/25 text-charbon hover:border-charbon hover:bg-charbon hover:text-ivoire",
  "outline-light": "border border-ivoire/30 text-ivoire hover:border-ivoire hover:bg-ivoire hover:text-charbon",
  ghost: "text-charbon hover:text-terracotta",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-[0.8rem]",
  md: "min-h-12 px-6 text-sm",
  lg: "min-h-14 px-8 text-[0.95rem]",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

function Arrow() {
  return (
    <ArrowUpRight
      aria-hidden
      className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
    />
  );
}

type LinkButtonProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

export function LinkButton({ variant, size, arrow = true, className, children, ...rest }: LinkButtonProps) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      <span>{children}</span>
      {arrow ? <Arrow /> : null}
    </Link>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size; arrow?: boolean };

export function Button({ variant, size, arrow = false, className, children, ...rest }: ButtonProps) {
  return (
    <button className={buttonClass(variant, size, className)} {...rest}>
      <span className="inline-flex items-center gap-2">{children}</span>
      {arrow ? <Arrow /> : null}
    </button>
  );
}

/** Underlined text link with arrow, used inside editorial blocks. */
export function TextLink({ className, children, ...rest }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "group inline-flex items-center gap-2 border-b border-current pb-1 text-sm font-semibold tracking-wide transition-colors hover:text-terracotta",
        className,
      )}
      {...rest}
    >
      {children}
      <Arrow />
    </Link>
  );
}
