import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { AppBackdrop } from "./backdrop";

const FOOTER = [
  { href: "/", label: "Home" },
  { href: "/discover", label: "Discover" },
  { href: "/gallery", label: "Gallery" },
  { href: "/directory", label: "Directory" },
];

/** Login and signup open as a modal over a blurred glimpse of the app. */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="relative min-h-dvh">
      <AppBackdrop />
      <div aria-hidden className="fixed inset-0 bg-black/35 dark:bg-black/65" />
      <div className="relative flex min-h-dvh flex-col items-center justify-center gap-6 px-4 py-10">
        <Logo className="rounded-md bg-background px-3 py-2 shadow-lg" />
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
