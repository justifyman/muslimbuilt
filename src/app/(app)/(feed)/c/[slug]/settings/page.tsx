import { ArrowLeft } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ModeratorManager } from "@/components/communities/moderator-manager";
import { CommunityForm } from "@/components/forms/community-form";
import { FormSection } from "@/components/forms/field";
import { EmptyState } from "@/components/shared/empty-state";
import { FormSkeleton } from "@/components/shared/form-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { requireViewer } from "@/lib/auth";
import { getCommunity } from "@/lib/queries/communities";

export const metadata: Metadata = { title: "Community settings" };

export default function CommunitySettingsPage({ params }: PageProps<"/c/[slug]/settings">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Settings params={params} />
    </Suspense>
  );
}

async function Settings({ params }: { params: PageProps<"/c/[slug]/settings">["params"] }) {
  const { slug } = await params;
  const viewer = await requireViewer(`/c/${slug}/settings`);
  const c = await getCommunity(slug, viewer.id);
  if (!c) notFound();
  if (c.viewerRole !== "moderator" && viewer.role !== "admin") {
    return <EmptyState title="Moderators only" description="You need to be a moderator of this community to change its settings." />;
  }
  return (
    <>
      <Link href={`/c/${c.slug}`} className="mb-3 flex w-fit items-center gap-2 text-[15px] font-semibold hover:underline">
        <ArrowLeft className="size-4" /> c/{c.slug}
      </Link>
      <PageHeader title="Mod tools" description={`Manage ${c.name}'s details, rules and moderators.`} />
      <div className="grid gap-4">
        <CommunityForm
          communityId={c.id}
          initial={{
            name: c.name,
            slug: c.slug,
            description: c.description,
            category: c.category,
            color: c.color,
            iconUrl: c.iconUrl,
            bannerUrl: c.bannerUrl,
            rules: c.rules,
          }}
        />
        <FormSection title="Moderators" description="Moderators can edit this community and remove posts and comments.">
          <ModeratorManager communityId={c.id} moderators={c.moderators} />
        </FormSection>
      </div>
    </>
  );
}
