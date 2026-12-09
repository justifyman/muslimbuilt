import { RailShell } from "@/components/layout/shells";

/** Home and the sections: the main column and the right-hand column. */
export default function WideLayout({ children }: LayoutProps<"/">) {
  return <RailShell>{children}</RailShell>;
}
