import type { Metadata } from "next";
import { Suspense } from "react";
import { CommunityForm } from "@/components/forms/community-form";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { COMMUNITY_COLORS } from "@/lib/constants";
import { slugify } from "@/lib/utils";

export const metadata: Metadata = { title: "Create a community" };

export default function NewCommunityPage({ searchParams }: PageProps<"/communities/new">) {
  return (
    <>
      <PageHeader className="mb-6" title="Create a community" description="Start a space for your craft. You'll be its first moderator." />
      <Suspense fallback={<FormSkeleton />}>
        <NewCommunity searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function NewCommunity({ searchParams }: { searchParams: PageProps<"/communities/new">["searchParams"] }) {
  await requireViewer("/communities/new");
  const sp = await searchParams;
  const name = typeof sp.name === "string" ? sp.name.slice(0, 50) : "";
  return (
    <CommunityForm
      initial={{
        name,
        slug: slugify(name).slice(0, 40),
        description: "",
        category: null,
        color: COMMUNITY_COLORS[0]!,
        iconUrl: null,
        bannerUrl: null,
        rules: [{ title: "Be kind and constructive", description: "Critique the work, not the person." }],
      }}
    />
  );
}
