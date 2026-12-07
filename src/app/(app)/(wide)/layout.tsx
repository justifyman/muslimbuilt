/** Visual pages (gallery, directory, projects, profiles) use the full width. */
export default function WideLayout({ children }: LayoutProps<"/">) {
  return <main className="mx-auto min-h-dvh w-full max-w-[1200px] min-w-0 px-4 pt-6 pb-20">{children}</main>;
}
