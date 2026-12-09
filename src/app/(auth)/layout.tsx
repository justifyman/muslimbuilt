import Link from "next/link";
import { LogoBadge, Wordmark } from "@/components/layout/logo";
import { AppBackdrop } from "./backdrop";

const FOOTER = [
  { href: "/", label: "Directory" },
  { href: "/popular", label: "Forums" },
  { href: "/gallery", label: "Gallery" },
  { href: "/discover", label: "Discover" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

/** Login and signup open as a modal over a blurred glimpse of the app. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative min-h-dvh">
      <AppBackdrop />
      <div aria-hidden className="fixed inset-0 bg-black/35" />
      <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-10">
        <Link href="/" aria-label="muslimbuilt home" className="inline-flex items-center gap-2 rounded-full bg-background py-1.5 pr-4 pl-1.5 shadow-lg outline-none focus-visible:ring-3 focus-visible:ring-ring">
          <LogoBadge />
          <Wordmark className="text-[20px]" />
        </Link>
        <main className="flex w-full justify-center">{children}</main>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-medium text-foreground/85">
          {FOOTER.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-foreground hover:underline">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
