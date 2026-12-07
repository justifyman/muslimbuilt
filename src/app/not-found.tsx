import type { Metadata } from "next";
import { Logo } from "@/components/layout/logo";
import { NotFoundContent } from "@/components/shared/not-found-content";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="min-h-dvh px-5 py-8">
      <div className="mx-auto max-w-lg">
        <Logo />
      </div>
      <div className="py-16">
        <NotFoundContent />
      </div>
    </div>
  );
}
