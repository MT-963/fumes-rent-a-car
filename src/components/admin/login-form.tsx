"use client";
import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/_actions/auth";
import { Button } from "@/components/ui/button";
import { Field, Input } from "./ui";
import { useAdmin } from "./admin-context";

export function LoginForm() {
  const { t } = useAdmin();
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-8 space-y-5" noValidate={false}>
      {state.error && (
        <p role="alert" className="rounded-xs border border-danger/30 bg-danger/8 px-4 py-3 text-sm text-danger">
          {t.login[state.error]}
        </p>
      )}
      <Field label={t.login.email} htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} dir="ltr" />
      </Field>
      <Field label={t.login.password} htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required dir="ltr" />
      </Field>
      <Button type="submit" variant="night" size="lg" className="w-full" disabled={pending}>
        {pending ? t.login.submitting : t.login.submit}
      </Button>
    </form>
  );
}
