"use client";

import { ArrowRight, Loader2 } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login, signup } from "@/lib/actions/auth";
import { slugify } from "@/lib/utils";
import { Field } from "./field";

function Alert({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive" role="alert">
      {children}
    </p>
  );
}

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(async () => {
          const res = await login({ identifier: String(fd.get("identifier")), password: String(fd.get("password")), next });
          if (!res.ok) {
            setError(res.error);
            setFieldErrors(res.fieldErrors ?? {});
            return;
          }
          router.push(res.url ?? "/");
          router.refresh();
        });
      }}
    >
      <Field label="Email or username" htmlFor="identifier" error={fieldErrors.identifier}>
        <Input id="identifier" name="identifier" autoComplete="username" placeholder="you@example.com" required className="h-11 text-[14px]" />
      </Field>
      <Field label="Password" htmlFor="password" error={fieldErrors.password}>
        <Input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required className="h-11 text-[14px]" />
      </Field>
      {error && !Object.keys(fieldErrors).length ? <Alert>{error}</Alert> : null}
      <Button type="submit" size="lg" variant="dark" className="mt-1 h-11 w-full text-[14px] font-semibold" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null} Log in {pending ? null : <ArrowRight />}
      </Button>
    </form>
  );
}

export function SignupForm({ next }: { next?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [username, setUsername] = useState("");
  const [touchedUsername, setTouchedUsername] = useState(false);

  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(async () => {
          const res = await signup({
            displayName: String(fd.get("displayName")),
            username: String(fd.get("username")),
            email: String(fd.get("email")),
            password: String(fd.get("password")),
            next,
          });
          if (!res.ok) {
            setError(res.error);
            setFieldErrors(res.fieldErrors ?? {});
            return;
          }
          router.push(res.url ?? "/onboarding");
          router.refresh();
        });
      }}
    >
      <Field label="Name" htmlFor="displayName" error={fieldErrors.displayName}>
        <Input
          id="displayName"
          name="displayName"
          autoComplete="name"
          placeholder="Your name"
          required
          className="h-11 text-[14px]"
          onChange={(e) => {
            if (!touchedUsername) setUsername(slugify(e.target.value).replace(/-/g, "_").slice(0, 24));
          }}
        />
      </Field>
      <Field label="Username" htmlFor="username" error={fieldErrors.username} hint="Your profile will live at muslimbuilt/u/username">
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[14px] text-muted-foreground">@</span>
          <Input
            id="username"
            name="username"
            value={username}
            onChange={(e) => {
              setTouchedUsername(true);
              setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""));
            }}
            autoComplete="username"
            required
            minLength={3}
            maxLength={24}
            className="h-11 pl-7 text-[14px]"
          />
        </div>
      </Field>
      <Field label="Email" htmlFor="email" error={fieldErrors.email}>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="h-11 text-[14px]" />
      </Field>
      <Field label="Password" htmlFor="password" error={fieldErrors.password} hint="At least 8 characters">
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className="h-11 text-[14px]" />
      </Field>
      {error && !Object.keys(fieldErrors).length ? <Alert>{error}</Alert> : null}
      <Button type="submit" size="lg" variant="dark" className="mt-1 h-11 w-full text-[14px] font-semibold" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null} Create account {pending ? null : <ArrowRight />}
      </Button>
      <p className="text-center text-[12px] leading-4 text-muted-foreground">
        By creating an account, you agree to the{" "}
        <Link href="/terms" className="font-medium text-foreground hover:underline">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="font-medium text-foreground hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}

/** Login and signup share one card: the email form, then a link to the other one. */
export function AuthPanel({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const q = next && next !== "/" ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <div className="grid gap-5">
      {mode === "login" ? <LoginForm next={next} /> : <SignupForm next={next} />}
      <p className="text-center text-[14px] text-muted-foreground">
        {mode === "login" ? (
          <>
            New to muslimbuilt?{" "}
            <Link href={`/signup${q}`} className="font-semibold text-primary hover:underline">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href={`/login${q}`} className="font-semibold text-primary hover:underline">
              Log in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
