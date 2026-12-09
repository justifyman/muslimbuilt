import { LogoBadge, Wordmark } from "@/components/layout/logo";

const NAV = ["Directory", "Forums", "Search", "Gallery", "Projects", "Opportunities", "Collaborations", "Communities"];

function Bar({ className }: { className: string }) {
  return <span className={`block rounded bg-muted-foreground/15 ${className}`} />;
}

/** A directory row as the home page draws it: the icon, name, tagline and topics, and the upvote box. */
function ListingSkeleton({ name }: { name: string }) {
  return (
    <div className="flex items-center gap-4 px-4 py-4">
      <span className="size-12 shrink-0 rounded-xl bg-muted-foreground/20" />
      <div className="min-w-0 flex-1">
        <Bar className={`h-4 ${name}`} />
        <Bar className="mt-2 h-3.5 w-3/4" />
        <Bar className="mt-2 h-3 w-28" />
      </div>
      <span className="size-9 rounded-lg border" />
      <span className="size-14 rounded-xl border" />
    </div>
  );
}

/**
 * A still, blurred picture of the app behind the login card, like the page you were on before a
 * sign-in modal opened: the left column, the directory, and the right-hand cards. Purely
 * decorative: hidden from assistive tech and unreachable by keyboard or pointer.
 */
export function AppBackdrop() {
  return (
    <div aria-hidden inert className="pointer-events-none fixed inset-0 overflow-hidden blur-[3px] select-none">
      <div className="mx-auto flex h-full max-w-[1280px] min-[1296px]:border-x">
        <div className="hidden w-[248px] shrink-0 border-r lg:block">
          <div className="flex h-16 items-center gap-2 border-b px-5">
            <LogoBadge />
            <Wordmark />
          </div>
          <div className="grid gap-1 px-3 py-4">
            {NAV.map((label, i) => (
              <span key={label} className={`flex h-10 items-center gap-3 rounded-lg px-3 text-[14px] font-medium ${i === 0 ? "bg-secondary text-foreground" : "text-muted-foreground"}`}>
                <span className="size-5 rounded-md bg-muted-foreground/20" /> {label}
              </span>
            ))}
          </div>
        </div>
        <div className="min-w-0 flex-1 xl:border-r">
          <div className="flex h-16 items-center gap-2 border-b px-4">
            <span className="text-[18px] font-semibold">Directory</span>
            <span className="ml-auto h-9 w-36 rounded-lg bg-primary" />
          </div>
          <div className="grid gap-3 border-b px-4 py-3">
            <span className="h-9 w-full rounded-lg border" />
            <span className="flex gap-2">
              <span className="h-8 w-12 rounded-full bg-foreground" />
              {[24, 36, 28, 32, 20].map((w) => (
                <span key={w} className="h-8 rounded-full border" style={{ width: w * 4 }} />
              ))}
            </span>
          </div>
          <div className="px-4 pt-6 pb-1 text-[18px] font-semibold">Top in the directory</div>
          <div>
            {["w-36", "w-44", "w-28", "w-40", "w-32", "w-48"].map((w) => (
              <ListingSkeleton key={w} name={w} />
            ))}
          </div>
        </div>
        <div className="hidden w-[340px] shrink-0 xl:block">
          <div className="flex h-16 items-center gap-2 border-b px-4">
            <span className="h-9 flex-1 rounded-lg border" />
            <span className="h-9 w-16 rounded-lg border" />
          </div>
          <div className="grid gap-4 px-4 pt-5">
            {[0, 1].map((c) => (
              <div key={c} className="rounded-xl border">
                <div className="h-12 border-b px-4 pt-4">
                  <Bar className="h-3.5 w-36" />
                </div>
                <div className="grid gap-4 p-4">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="size-8 rounded-full bg-muted-foreground/20" />
                      <div className="grid flex-1 gap-2">
                        <Bar className="h-3.5 w-28" />
                        <Bar className="h-3 w-20" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
