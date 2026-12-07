"use client";

import { ArrowRight, DiscordIcon, GoogleIcon, Loader2 } from "@/components/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { login, signup } from "@/lib/actions/auth";
import { cn, slugify } from "@/lib/utils";
import { Field } from "./field";

/** What the sign-in pages know about each provider; see providerStatuses() in lib/oauth. */
export type AuthProvider = { id: "google" | "discord"; label: string; configured: boolean; missing: string[] };

const PROVIDER_ICON = { google: GoogleIcon, discord: DiscordIcon } as const;

function Alert({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-md bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive" role="alert">
      {children}
    </p>
  );
}

/**
 * "Continue with Google / Discord". In production a provider without credentials
 * is left out entirely; in development it shows disabled, naming the missing variables.
 */
export function OAuthButtons({
  providers,
  next,
  from,
  showUnconfigured,
}: {
  providers: AuthProvider[];
  next?: string;
  from: "login" | "signup";
  showUnconfigured: boolean;
}) {
  const visible = providers.filter((p) => p.configured || showUnconfigured);
  if (!visible.length) return null;
  const missing = visible.flatMap((p) => p.missing);
  return (
    <div className="grid gap-3">
      {visible.map((p) => {
        const Icon = PROVIDER_ICON[p.id];
        const params = new URLSearchParams({ from, ...(next && next !== "/" ? { next } : {}) });
        const content = (
          <>
            <Icon className={cn("size-5", p.id === "discord" && "text-[#5865F2]")} />
            Continue with {p.label}
          </>
        );
        return p.configured ? (
          <Button key={p.id} asChild variant="outline" size="lg" className="h-12 w-full gap-3 text-[15px] font-semibold">
            {/* A plain link: the route redirects to the provider, which a client-side navigation can't follow. */}
            <a href={`/api/auth/${p.id}?${params}`}>{content}</a>
          </Button>
        ) : (
          <Button key={p.id} type="button" variant="outline" size="lg" disabled className="h-12 w-full gap-3 text-[15px] font-semibold">
            {content}
          </Button>
        );
      })}
      {missing.length ? (
        <p className="text-center text-[13px] text-muted-foreground">
          Not configured yet (shown in development only): set <span className="font-mono text-xs">{missing.join(", ")}</span>.
        </p>
      ) : null}
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground" role="separator">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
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
        <Input id="identifier" name="identifier" autoComplete="username" placeholder="you@example.com" required className="h-11 text-[15px]" />
      </Field>
      <Field label="Password" htmlFor="password" error={fieldErrors.password}>
        <Input id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password" required className="h-11 text-[15px]" />
      </Field>
      {error && !Object.keys(fieldErrors).length ? <Alert>{error}</Alert> : null}
      <Button type="submit" size="lg" className="mt-1 h-12 w-full text-[15px] font-bold" disabled={pending}>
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
          className="h-11 text-[15px]"
          onChange={(e) => {
            if (!touchedUsername) setUsername(slugify(e.target.value).replace(/-/g, "_").slice(0, 24));
          }}
        />
      </Field>
      <Field label="Username" htmlFor="username" error={fieldErrors.username} hint="Your profile will live at bayin/u/username">
        <div className="relative">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[15px] text-muted-foreground">@</span>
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
            className="h-11 pl-7 text-[15px]"
          />
        </div>
      </Field>
      <Field label="Email" htmlFor="email" error={fieldErrors.email}>
        <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="h-11 text-[15px]" />
      </Field>
      <Field label="Password" htmlFor="password" error={fieldErrors.password} hint="At least 8 characters">
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className="h-11 text-[15px]" />
      </Field>
      {error && !Object.keys(fieldErrors).length ? <Alert>{error}</Alert> : null}
      <Button type="submit" size="lg" className="mt-1 h-12 w-full text-[15px] font-bold" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null} Create account {pending ? null : <ArrowRight />}
      </Button>
    </form>
  );
}

/** Login and signup share one card: providers, then "or", then the email form. */
export function AuthPanel({
  mode,
  providers,
  showUnconfigured,
  next,
  error,
}: {
  mode: "login" | "signup";
  providers: AuthProvider[];
  showUnconfigured: boolean;
  next?: string;
  error?: string | null;
}) {
  const hasButtons = providers.some((p) => p.configured || showUnconfigured);
  const q = next && next !== "/" ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <div className="grid gap-5">
      {error ? <Alert>{error}</Alert> : null}
      <OAuthButtons providers={providers} next={next} from={mode} showUnconfigured={showUnconfigured} />
      {hasButtons ? <OrDivider /> : null}
      {mode === "login" ? <LoginForm next={next} /> : <SignupForm next={next} />}
      <p className="text-center text-[15px] text-muted-foreground">
        {mode === "login" ? (
          <>
            New to bayin?{" "}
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
