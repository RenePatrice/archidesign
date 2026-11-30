import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "accent" | "dark" | "outline" | "outline-light" | "light" | "ghost";
type Size = "md" | "lg" | "sm";

const base =
  "group inline-flex items-center justify-center gap-2.5 rounded-full font-medium tracking-[0.01em] transition-[background-color,color,border-color,box-shadow,transform] duration-300 ease-[var(--ease-archi)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 select-none";

const variants: Record<Variant, string> = {
  primary: "bg-forest text-paper shadow-[0_10px_30px_-12px_rgb(31_74_58/0.6)] hover:bg-forest-deep",
  accent: "bg-sun text-ink shadow-[0_10px_30px_-12px_rgb(201_138_36/0.7)] hover:bg-sun-deep",
  dark: "bg-ink text-paper hover:bg-forest-deep",
  outline: "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-paper",
  "outline-light": "border border-paper/35 text-paper hover:border-paper hover:bg-paper hover:text-ink",
  light: "bg-paper text-ink hover:bg-blanc",
  ghost: "text-ink hover:text-forest",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-[0.82rem]",
  md: "min-h-12 px-6 text-[0.92rem]",
  lg: "min-h-14 px-7 text-base",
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

/** Text link with arrow, used inside editorial blocks. */
export function TextLink({ className, children, ...rest }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "group inline-flex items-center gap-2 text-[0.92rem] font-medium text-forest underline decoration-forest/30 decoration-1 underline-offset-[6px] transition-colors hover:decoration-forest",
        className,
      )}
      {...rest}
    >
      {children}
      <Arrow />
    </Link>
  );
}
