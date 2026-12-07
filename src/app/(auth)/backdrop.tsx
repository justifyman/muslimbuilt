import { Wordmark } from "@/components/layout/logo";

const NAV = ["Home", "Search", "Popular", "Discover", "Communities", "Projects", "Gallery", "Directory", "Collaborations", "Opportunities"];

function Bar({ className }: { className: string }) {
  return <span className={`block rounded-md bg-muted-foreground/15 ${className}`} />;
}

function PostSkeleton({ media, lines }: { media?: boolean; lines: number }) {
  return (
    <div className="flex gap-3 border-b px-4 py-4">
      <span className="size-10 shrink-0 rounded-full bg-muted-foreground/20" />
      <div className="grid flex-1 gap-2.5">
        <Bar className="h-3.5 w-48" />
        {Array.from({ length: lines }, (_, i) => (
          <Bar key={i} className={i === lines - 1 ? "h-3.5 w-2/3" : "h-3.5 w-full"} />
        ))}
        {media ? <span className="mt-1 block aspect-[16/9] w-full rounded-md bg-muted-foreground/10" /> : null}
        <div className="mt-1 flex gap-10">
          <Bar className="h-3 w-10" />
          <Bar className="h-3 w-10" />
          <Bar className="h-3 w-10" />
        </div>
      </div>
    </div>
  );
}

/**
 * A still, blurred picture of the app behind the login card, like the page you were
 * on before a sign-in modal opened. Purely decorative: hidden from assistive tech
 * and unreachable by keyboard or pointer.
 */
export function AppBackdrop() {
  return (
    <div aria-hidden inert className="pointer-events-none fixed inset-0 overflow-hidden blur-[3px] select-none">
      <div className="mx-auto flex h-full max-w-[1320px] lg:px-4">
        <div className="hidden w-[264px] shrink-0 flex-col gap-1 pr-4 lg:flex">
          <div className="flex h-14 items-center px-3">
            <Wordmark />
          </div>
          {NAV.map((label) => (
            <div key={label} className="flex h-12 items-center gap-4 px-3 text-[19px]">
              <span className="size-[22px] rounded-md bg-muted-foreground/25" />
              {label}
            </div>
          ))}
          <span className="mt-4 block h-[52px] w-[90%] rounded-md bg-primary" />
        </div>
        <div className="w-full max-w-[640px] min-w-0 lg:border-x">
          <div className="grid h-[53px] grid-cols-2 border-b text-[15px]">
            <span className="grid place-items-center font-bold">For you</span>
            <span className="grid place-items-center text-muted-foreground">Following</span>
          </div>
          <div className="flex gap-3 border-b px-4 py-4">
            <span className="size-10 shrink-0 rounded-full bg-muted-foreground/20" />
            <span className="pt-2 text-xl text-muted-foreground">What are you working on?</span>
          </div>
          <PostSkeleton lines={2} media />
          <PostSkeleton lines={3} />
          <PostSkeleton lines={1} media />
          <PostSkeleton lines={2} />
        </div>
        <div className="hidden w-[350px] shrink-0 gap-4 pt-3 pl-6 xl:grid xl:content-start">
          <span className="block h-11 rounded-md bg-muted-foreground/10" />
          <div className="grid gap-3 rounded-md border p-4">
            <Bar className="h-5 w-40" />
            <Bar className="h-3.5 w-full" />
            <Bar className="h-3.5 w-5/6" />
            <span className="mt-2 block h-10 rounded-md bg-foreground/80" />
          </div>
          <div className="grid gap-4 rounded-md border p-4">
            <Bar className="h-5 w-32" />
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="size-10 rounded-full bg-muted-foreground/20" />
                <div className="grid flex-1 gap-2">
                  <Bar className="h-3.5 w-28" />
                  <Bar className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
