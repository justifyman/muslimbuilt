import { SiteHeader } from "@/components/layout/site-header";

/** Every app page: the top bar, then the page. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <SiteHeader />
      {children}
    </>
  );
}
