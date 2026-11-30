import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-2xl border border-ink/12 bg-blanc px-4 py-3.5 text-base text-ink shadow-[0_1px_2px_rgb(27_36_32/0.04)] placeholder:text-ink/35 transition-[border-color,box-shadow] focus:border-forest focus:shadow-[0_0_0_4px_rgb(31_74_58/0.12)] focus:outline-none aria-[invalid=true]:border-[#b5483a]";

export function Label({ htmlFor, children, required, className }: { htmlFor: string; children: ReactNode; required?: boolean; className?: string }) {
  return (
    <label htmlFor={htmlFor} className={cn("mb-2 block text-[0.85rem] font-medium text-ink", className)}>
      {children}
      {required ? (
        <span className="text-forest" aria-hidden>
          {" "}
          *
        </span>
      ) : null}
    </label>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-sm font-medium text-[#b5483a]">
      {message}
    </p>
  );
}

export function Input({ className, ...rest }: ComponentProps<"input">) {
  return <input className={cn(control, className)} {...rest} />;
}

export function Textarea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-32 resize-y", className)} {...rest} />;
}

export function Select({ className, children, ...rest }: ComponentProps<"select">) {
  return (
    <select className={cn(control, "cursor-pointer appearance-none bg-[length:12px] bg-[right_1.1rem_center] bg-no-repeat pr-10", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%23242522' stroke-width='1.5'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E\")" }} {...rest}>
      {children}
    </select>
  );
}

/** Off-screen honeypot field; bots fill it, humans don't. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor="company_website">Ne pas remplir</label>
      <input id="company_website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}
