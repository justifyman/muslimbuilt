import { Building2, CalendarDays, Coins, ExternalLink, Globe2, MapPin, Pencil, Trash2 } from "@/components/icons";
import { FeaturedBadge } from "@/components/directory/listing-card";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FeatureToggle } from "@/components/directory/feature-toggle";
import { Deadline, OpportunityCard, OpportunityTypeBadge } from "@/components/opportunities/opportunity-card";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { Markdown } from "@/components/shared/markdown";
import { SaveButton } from "@/components/shared/save-button";
import { ShareButton } from "@/components/shared/share-button";
import { TagList } from "@/components/shared/tag-list";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import { deleteOpportunity, setOpportunityFeatured } from "@/lib/actions/opportunities";
import { getOpportunity, listOpportunities } from "@/lib/queries/opportunities";
import { formatDate, hostname } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/opportunities/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const o = await getOpportunity(slug, null);
  return o ? { title: `${o.title} — ${o.organization}`, description: o.summary } : { title: "Not found" };
}

export default function OpportunityPage({ params }: PageProps<"/opportunities/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="grid">
          <Skeleton className="h-[28rem] rounded-md" />
          <Skeleton className="h-64 rounded-md" />
        </div>
      }
    >
      <OppView params={params} />
    </Suspense>
  );
}

async function OppView({ params }: { params: PageProps<"/opportunities/[slug]">["params"] }) {
  const [{ slug }, viewer] = await Promise.all([params, getViewer()]);
  const viewerId = viewer?.id ?? null;
  const o = await getOpportunity(slug, viewerId);
  if (!o) notFound();
  const isOwner = !!viewerId && viewerId === o.postedById;
  const isAdmin = viewer?.role === "admin";
  const closed = o.daysLeft !== null && o.daysLeft < 0;
  const similar = (await listOpportunities({ viewerId, type: o.type, limit: 4 })).opportunities.filter((x) => x.id !== o.id).slice(0, 3);

  return (
    <div className="grid">
      <div className="grid">
        <article className="panel min-w-0 overflow-hidden">
          {o.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={o.cover.url} alt="" className="aspect-[3/1] w-full border-b object-cover" style={{ backgroundColor: o.cover.color }} />
          ) : null}
          <div className="px-4 py-5">
            <div className="flex flex-wrap items-center gap-2">
              <OpportunityTypeBadge type={o.type} />
              {o.featured ? <FeaturedBadge /> : null}
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight">{o.title}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
              <Building2 className="size-4" /> {o.organization}
            </p>
            <p className="mt-4 text-lg leading-relaxed">{o.summary}</p>
            <TagList tags={o.tags} className="mt-4" />
            {o.description ? (
              <section className="mt-8 border-t pt-6">
                <h2 className="mb-3 text-[16px] font-semibold">About</h2>
                <Markdown>{o.description}</Markdown>
              </section>
            ) : null}
            <section className="mt-8 border-t pt-6">
              <h2 className="mb-3 text-[16px] font-semibold">Eligibility</h2>
              {o.eligibility ? <Markdown>{o.eligibility}</Markdown> : <p className="text-sm text-muted-foreground">No specific requirements listed — check the application page for details.</p>}
            </section>
            <div className="mt-8 flex flex-wrap items-center gap-1 border-t pt-4">
              <SaveButton type="opportunity" id={o.id} saved={o.saved} />
              <ShareButton path={`/opportunities/${o.slug}`} title={o.title} />
              <span className="flex-1" />
              {isAdmin ? <FeatureToggle featured={o.featured} action={setOpportunityFeatured.bind(null, o.id)} /> : null}
              {isOwner || isAdmin ? (
                <>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/opportunities/${o.slug}/edit`}>
                      <Pencil /> Edit
                    </Link>
                  </Button>
                  <ConfirmAction
                    title="Delete this opportunity?"
                    action={deleteOpportunity.bind(null, o.id)}
                    successMessage="Opportunity deleted"
                    trigger={
                      <Button variant="ghost" size="sm" className="text-destructive">
                        <Trash2 /> Delete
                      </Button>
                    }
                  />
                </>
              ) : null}
            </div>
          </div>
        </article>

        <aside className="grid h-fit min-w-0">
          <div className="panel grid gap-4 px-4 py-5">
            <div>
              <p className="eyebrow text-muted-foreground">Deadline</p>
              {o.deadline ? (
                <>
                  <p className="mt-1 flex items-center gap-1.5 text-lg font-semibold">
                    <CalendarDays className="size-4 text-muted-foreground" /> {formatDate(o.deadline, { dateStyle: "long", timeZone: "UTC" })}
                  </p>
                  <Deadline deadline={o.deadline} daysLeft={o.daysLeft} className="mt-0.5" />
                </>
              ) : (
                <p className="mt-1 font-medium">Rolling — apply any time</p>
              )}
            </div>
            <dl className="grid gap-2.5 text-sm">
              {o.compensation ? (
                <div className="flex items-start gap-2">
                  <Coins className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <dd className="font-medium">{o.compensation}</dd>
                </div>
              ) : null}
              {o.location ? (
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <dd>{o.location}</dd>
                </div>
              ) : null}
              <div className="flex items-start gap-2">
                <Globe2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <dd>{o.isRemote ? "Open to remote applicants" : "In person"}</dd>
              </div>
            </dl>
            {closed ? (
              <Button size="lg" className="w-full rounded-md" disabled>
                Applications closed
              </Button>
            ) : (
              <Button asChild size="lg" className="h-auto min-h-10 w-full rounded-md py-2.5 whitespace-normal">
                <a href={o.applyUrl} target="_blank" rel="noopener noreferrer nofollow">
                  Apply now <ExternalLink />
                </a>
              </Button>
            )}
            <p className="text-center text-xs break-all text-muted-foreground">
              You&apos;ll apply on {hostname(o.applyUrl)}. muslimbuilt isn&apos;t involved in selection.
            </p>
          </div>
          {o.poster ? (
            <Link href={`/u/${o.poster.username}`} className="flex items-center gap-3 panel px-4 py-4 text-sm transition-colors hover:bg-muted/50">
              <UserAvatar user={o.poster} className="size-9" />
              <span className="min-w-0">
                <span className="block text-[12px] text-muted-foreground">Shared by</span>
                <span className="block truncate font-medium">{o.poster.displayName}</span>
              </span>
            </Link>
          ) : null}
          {similar.length ? (
            <div className="-mx-4 grid divide-y">
              <p className="eyebrow text-muted-foreground">Similar opportunities</p>
              {similar.map((s) => (
                <OpportunityCard key={s.id} opp={s} />
              ))}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
