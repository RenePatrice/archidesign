import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const control = "mt-1 w-full border border-charbon/15 bg-blanc px-3 py-2 text-sm focus:border-terracotta focus:outline-none";

function Wrap({ id, label, hint, error, children, className }: { id: string; label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-xs font-bold uppercase tracking-[0.12em] text-encre">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1 text-xs text-encre">{hint}</p> : null}
      {error ? (
        <p role="alert" className="mt-1 text-xs font-semibold text-terracotta-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type Base = { name: string; label: string; hint?: string; error?: string; className?: string; required?: boolean };

export function TextField({ name, label, hint, error, className, required, defaultValue, type = "text", placeholder }: Base & { defaultValue?: string | number | null; type?: string; placeholder?: string }) {
  return (
    <Wrap id={name} label={label} hint={hint} error={error} className={className}>
      <input id={name} name={name} type={type} required={required} placeholder={placeholder} defaultValue={defaultValue ?? ""} aria-invalid={!!error} className={control} />
    </Wrap>
  );
}

export function TextAreaField({ name, label, hint, error, className, required, defaultValue, rows = 5 }: Base & { defaultValue?: string | null; rows?: number }) {
  return (
    <Wrap id={name} label={label} hint={hint} error={error} className={className}>
      <textarea id={name} name={name} rows={rows} required={required} defaultValue={defaultValue ?? ""} aria-invalid={!!error} className={cn(control, "font-[inherit] leading-relaxed")} />
    </Wrap>
  );
}

export function SelectField({ name, label, hint, error, className, defaultValue, options }: Base & { defaultValue?: string; options: readonly { value: string; label: string }[] }) {
  return (
    <Wrap id={name} label={label} hint={hint} error={error} className={className}>
      <select id={name} name={name} defaultValue={defaultValue} className={control}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Wrap>
  );
}

export function CheckboxField({ name, label, hint, error, defaultChecked }: Omit<Base, "className" | "required"> & { defaultChecked?: boolean }) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 size-4 accent-terracotta" />
        <span>
          <span className="font-semibold">{label}</span>
          {hint ? <span className="block text-xs text-encre">{hint}</span> : null}
        </span>
      </label>
      {error ? (
        <p role="alert" className="mt-1 text-xs font-semibold text-terracotta-deep">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function FormMessage({ state }: { state: { ok: boolean; message?: string } | null }) {
  if (!state?.message) return null;
  return (
    <p role="status" className={cn("border-l-2 px-4 py-3 text-sm", state.ok ? "border-olive bg-olive/10 text-olive-deep" : "border-terracotta-deep bg-terracotta/10 text-terracotta-deep")}>
      {state.message}
    </p>
  );
}

/** Titled block inside an editor. */
export function FormSection({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("bg-blanc p-6 shadow-[0_1px_0_rgb(36_37_34/0.06)]", className)}>
      <h2 className="font-sans text-xs font-bold uppercase tracking-[0.16em] text-encre">{title}</h2>
      {description ? <p className="mt-1 text-xs text-encre">{description}</p> : null}
      <div className="mt-5 space-y-6">{children}</div>
    </section>
  );
}

/** Two-column editor: content on the left, sticky settings + save on the right. */
export function EditorLayout({ main, aside }: { main: ReactNode; aside: ReactNode }) {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-6">{main}</div>
      <aside className="space-y-6 xl:sticky xl:top-6">{aside}</aside>
    </div>
  );
}
