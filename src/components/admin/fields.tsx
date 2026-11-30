"use client";

import { startTransition, type FormEvent, type ReactNode } from "react";
import Alert from "react-bootstrap/Alert";
import Form from "react-bootstrap/Form";

/**
 * React 19 resets uncontrolled fields after a `<form action>` completes, which
 * would wipe the input on a validation error. Dispatching from onSubmit inside
 * a transition keeps the values.
 */
export function submitNoReset(dispatch: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}

type Base = { name: string; label: string; hint?: string; error?: string; required?: boolean; className?: string };

export function TextInput({
  name,
  label,
  hint,
  error,
  required,
  className,
  defaultValue,
  type = "text",
  placeholder,
  autoComplete,
}: Base & { defaultValue?: string | number | null; type?: string; placeholder?: string; autoComplete?: string }) {
  return (
    <Form.Group className={className ?? "mb-3"} controlId={name}>
      <Form.Label className="fw-semibold small">
        {label}
        {required ? <span className="text-danger"> *</span> : null}
      </Form.Label>
      <Form.Control
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        defaultValue={defaultValue ?? ""}
        isInvalid={!!error}
      />
      {hint && !error ? <Form.Text muted>{hint}</Form.Text> : null}
      <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
    </Form.Group>
  );
}

export function TextArea({ name, label, hint, error, required, className, defaultValue, rows = 4 }: Base & { defaultValue?: string | null; rows?: number }) {
  return (
    <Form.Group className={className ?? "mb-3"} controlId={name}>
      <Form.Label className="fw-semibold small">
        {label}
        {required ? <span className="text-danger"> *</span> : null}
      </Form.Label>
      <Form.Control as="textarea" name={name} rows={rows} required={required} defaultValue={defaultValue ?? ""} isInvalid={!!error} />
      {hint && !error ? <Form.Text muted>{hint}</Form.Text> : null}
      <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
    </Form.Group>
  );
}

export function SelectInput({
  name,
  label,
  className,
  defaultValue,
  options,
  hint,
}: Base & { defaultValue?: string; options: readonly { value: string; label: string }[] }) {
  return (
    <Form.Group className={className ?? "mb-3"} controlId={name}>
      <Form.Label className="fw-semibold small">{label}</Form.Label>
      <Form.Select name={name} defaultValue={defaultValue}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Form.Select>
      {hint ? <Form.Text muted>{hint}</Form.Text> : null}
    </Form.Group>
  );
}

export function Switch({ name, label, hint, error, defaultChecked }: Omit<Base, "required" | "className"> & { defaultChecked?: boolean }) {
  return (
    <div className="mb-3">
      <Form.Check type="switch" id={name} name={name} label={<span className="fw-semibold">{label}</span>} defaultChecked={defaultChecked} isInvalid={!!error} />
      {hint ? <div className="form-text ms-5 mt-0">{hint}</div> : null}
      {error ? <div className="invalid-feedback d-block">{error}</div> : null}
    </div>
  );
}

export function FormAlert({ state }: { state: { ok: boolean; message?: string } | null }) {
  if (!state?.message) return null;
  return (
    <Alert variant={state.ok ? "success" : "danger"} className="py-2 small" role="status">
      {state.message}
    </Alert>
  );
}

export function CardSection({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`card ${className ?? "mb-4"}`}>
      <div className="card-body">
        <div className="text-eyebrow">{title}</div>
        {description ? <p className="small text-body-secondary mt-1 mb-0">{description}</p> : null}
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

/** Two-column editor: content left, sticky settings + save right. */
export function EditorLayout({ main, aside }: { main: ReactNode; aside: ReactNode }) {
  return (
    <div className="row g-4">
      <div className="col-xl-8">{main}</div>
      <div className="col-xl-4">
        <div className="position-sticky" style={{ top: "4.5rem" }}>
          {aside}
        </div>
      </div>
    </div>
  );
}
