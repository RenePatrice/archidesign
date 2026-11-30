"use client";

import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";
import { signIn, type FormState } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { submitNoReset } from "./submit-no-reset";
import { FieldError, Input, Label } from "@/components/ui/field";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signIn, null);
  return (
    <form onSubmit={submitNoReset(action)} className="mt-10 space-y-8">
      <div>
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required aria-describedby="email-error" />
        <FieldError id="email-error" message={state?.fieldErrors?.email?.[0]} />
      </div>
      <div>
        <Label htmlFor="password">Mot de passe</Label>
        <Input id="password" name="password" type="password" autoComplete="current-password" required aria-describedby="password-error" />
        <FieldError id="password-error" message={state?.fieldErrors?.password?.[0]} />
      </div>
      {state?.message ? (
        <p role="alert" className="text-sm font-medium text-terracotta-deep">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
        Se connecter
      </Button>
    </form>
  );
}
