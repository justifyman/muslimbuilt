import { NotFoundContent } from "@/components/shared/not-found-content";

export default function AppNotFound() {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-[1200px] min-w-0 px-4 pt-6 pb-20">
      <div className="py-10">
        <NotFoundContent />
      </div>
    </main>
  );
}
