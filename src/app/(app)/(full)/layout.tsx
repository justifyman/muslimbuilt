import { FullShell } from "@/components/layout/shells";

/** The gallery: the whole width of the window, for a wall of work. */
export default function FullLayout({ children }: LayoutProps<"/">) {
  return <FullShell>{children}</FullShell>;
}
