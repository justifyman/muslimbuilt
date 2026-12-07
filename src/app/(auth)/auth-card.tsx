/** Unconfigured Google / Discord buttons show (disabled) while developing, and are left out in production. */
export const showUnconfiguredProviders = process.env.NODE_ENV !== "production";

/** The centred card the login and signup pages sit in. */
export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="w-full max-w-[420px] rounded-md border bg-background p-6 shadow-2xl sm:p-8">
      <div className="mb-6 text-center">
        <h1 className="text-[28px] leading-tight font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-[15px] text-muted-foreground">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
