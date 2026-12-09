import { RailShell } from "@/components/layout/shells";

/** Forum pages: the main column and the right-hand column. */
export default function FeedLayout({ children }: LayoutProps<"/">) {
  return <RailShell>{children}</RailShell>;
}
