/** The centred card the login and signup pages sit in. */
export function AuthCard({ title, subtitle, children }: { title: React.ReactNode; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="w-full max-w-[420px] rounded-2xl border bg-background p-6 shadow-[0_24px_60px_rgba(0,0,0,0.18)] sm:p-8">
      {/* Peerlist's sign-in: a tight semibold headline over a quiet grey line. */}
      <div className="mb-6 text-center">
        <h1 className="text-[28px] leading-8 font-semibold tracking-[-0.03em] text-foreground">{title}</h1>
        <p className="mt-2 text-[14px] text-muted-foreground">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}
