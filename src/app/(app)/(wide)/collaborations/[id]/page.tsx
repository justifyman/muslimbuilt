import { ArrowLeft, Briefcase, ExternalLink, FolderKanban, Mail, MapPin, Pencil, Trash2, Users } from "@/components/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CompensationBadge } from "@/components/collabs/collab-card";
import { InterestButton, StatusToggle } from "@/components/collabs/interest-button";
import { ConfirmAction } from "@/components/shared/confirm-action";
import { FollowButton } from "@/components/shared/follow-button";
import { Markdown } from "@/components/shared/markdown";
import { SaveButton } from "@/components/shared/save-button";
import { ShareButton } from "@/components/shared/share-button";
import { TimeAgo } from "@/components/shared/time-ago";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getViewer } from "@/lib/auth";
import { deleteCollab, setCollabStatus } from "@/lib/actions/collabs";
import { COLLAB_TYPE_LABELS, LOCATION_TYPE_LABELS } from "@/lib/constants";
import { getCollab, getCollabInterests } from "@/lib/queries/collabs";
import { getProfile } from "@/lib/queries/users";
import { excerpt, hostname } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/collaborations/[id]">): Promise<Metadata> {
  const { id } = await params;
  const c = await getCollab(id, null);
  return c ? { title: c.title, description: excerpt(c.description, 160) } : { title: "Not found" };
}

export default function CollabPage({ params }: PageProps<"/collaborations/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Skeleton className="h-96 rounded-md" />
          <Skeleton className="h-64 rounded-md" />
        </div>
      }
    >
      <CollabView params={params} />
    </Suspense>
  );
}

async function CollabView({ params }: { params: PageProps<"/collaborations/[id]">["params"] }) {
  const [{ id }, viewer] = await Promise.all([params, getViewer()]);
  const viewerId = viewer?.id ?? null;
  const c = await getCollab(id, viewerId);
  if (!c) notFound();
  const isOwner = viewerId === c.authorId;
  const isAdmin = viewer?.role === "admin";
  const closed = c.status === "closed";
  const [author, interests] = await Promise.all([
    getProfile(c.author.username, viewerId),
    isOwner ? getCollabInterests(c.id) : Promise.resolve([]),
  ]);

  return (
    <div className="grid gap-6">
      <Link href="/collaborations" className="flex w-fit items-center gap-2 text-[15px] font-semibold hover:underline">
        <ArrowLeft className="size-4" /> Collaborations
      </Link>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="grid min-w-0 content-start gap-6">
          <article className="rounded-md border bg-card p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="rounded-md bg-accent px-2.5 py-0.5 font-medium text-accent-foreground">{COLLAB_TYPE_LABELS[c.collabType]}</span>
              <CompensationBadge value={c.compensation} />
              {closed ? <span className="rounded-md bg-muted px-2.5 py-0.5 font-medium text-muted-foreground">Closed</span> : null}
              <span className="text-muted-foreground">
                Posted <TimeAgo date={c.createdAt} />
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">{c.title}</h1>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4" /> {LOCATION_TYPE_LABELS[c.locationType]}
                {c.location ? ` · ${c.location}` : ""}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="size-4" /> {c.interestCount} interested
              </span>
              {c.project ? (
                <Link href={`/projects/${c.project.slug}`} className="flex items-center gap-1.5 hover:text-foreground">
                  <FolderKanban className="size-4" /> {c.project.title}
                </Link>
              ) : null}
            </div>
            <div className="mt-5">
              <p className="mb-2 text-[15px] font-bold">Looking for</p>
              <div className="flex flex-wrap gap-1.5">
                {c.roles.map((r) => (
                  <Link key={r} href={`/collaborations?q=${encodeURIComponent(r)}`} className="rounded-md border px-2.5 py-1 text-sm hover:bg-muted">
                    {r}
                  </Link>
                ))}
              </div>
            </div>
            <div className="mt-6 border-t pt-6">
              <Markdown>{c.description}</Markdown>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-1 border-t pt-4">
              <SaveButton type="collaboration" id={c.id} saved={c.saved} />
              <ShareButton path={`/collaborations/${c.id}`} title={c.title} />
              <span className="flex-1" />
              {isOwner ? <StatusToggle collabId={c.id} status={c.status} action={setCollabStatus} /> : null}
              {isOwner || isAdmin ? (
                <>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/collaborations/${c.id}/edit`}>
                      <Pencil /> Edit
                    </Link>
                  </Button>
                  <ConfirmAction
                    title="Delete this request?"
                    description="It will be removed along with everyone's expressions of interest."
                    action={deleteCollab.bind(null, c.id)}
                    successMessage="Request deleted"
                    trigger={
                      <Button variant="ghost" size="sm" className="text-destructive">
                        <Trash2 /> Delete
                      </Button>
                    }
                  />
                </>
              ) : null}
            </div>
          </article>

          {isOwner ? (
            <section id="interested" className="scroll-mt-20 rounded-md border bg-card p-6 sm:p-8">
              <h2 className="text-lg font-semibold tracking-tight">
                Interested <span className="text-muted-foreground">({interests.length})</span>
              </h2>
              <p className="text-sm text-muted-foreground">Only you can see this list. Reach out via their profile links.</p>
              {interests.length ? (
                <ul className="mt-4 grid gap-3">
                  {interests.map((i) => (
                    <li key={i.id} className="rounded-md border p-4">
                      <div className="flex items-center gap-3">
                        <Link href={`/u/${i.username}`} className="flex min-w-0 flex-1 items-center gap-3">
                          <UserAvatar user={i} className="size-10" />
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{i.displayName}</span>
                            <span className="block truncate text-[13px] text-muted-foreground">{i.headline || `@${i.username}`}</span>
                          </span>
                        </Link>
                        <span className="text-[13px] text-muted-foreground">
                          <TimeAgo date={i.createdAt} />
                        </span>
                      </div>
                      <p className="mt-3 text-sm whitespace-pre-line">{i.message}</p>
                      {i.skills.length ? (
                        <div className="mt-3 flex flex-wrap gap-1">
                          {i.skills.slice(0, 6).map((s) => (
                            <span key={s} className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                              {s}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
                  No one yet. Share the request in a community to reach more people.
                </p>
              )}
            </section>
          ) : null}
        </div>

        <aside className="grid h-fit min-w-0 gap-4 lg:sticky lg:top-20">
          {!isOwner ? (
            <div className="grid gap-3 rounded-md border bg-card p-4">
              <p className="text-[15px] font-bold">Get in touch</p>
              {c.contactMethod === "in_app" ? (
                <InterestButton collabId={c.id} title={c.title} interested={c.interested} signedIn={!!viewerId} closed={closed} />
              ) : closed ? (
                <Button size="lg" className="w-full rounded-md" disabled>
                  No longer accepting applications
                </Button>
              ) : c.contactMethod === "link" && c.contactValue ? (
                <Button asChild size="lg" className="h-auto min-h-10 w-full rounded-md py-2.5 whitespace-normal">
                  <a href={c.contactValue} target="_blank" rel="noopener noreferrer nofollow">
                    <ExternalLink /> Apply now
                  </a>
                </Button>
              ) : null}
              {!closed && c.contactMethod === "link" && c.contactValue ? (
                <p className="text-center text-xs break-all text-muted-foreground">Opens {hostname(c.contactValue)}</p>
              ) : null}
              {closed || c.contactMethod !== "email" || !c.contactValue ? null : (
                viewerId ? (
                  <Button asChild size="lg" className="h-auto min-h-10 w-full rounded-md py-2.5 whitespace-normal">
                    <a href={`mailto:${c.contactValue}?subject=${encodeURIComponent(`Re: ${c.title}`)}`}>
                      <Mail /> <span className="min-w-0 break-all">{c.contactValue}</span>
                    </a>
                  </Button>
                ) : (
                  <Button asChild size="lg" className="w-full rounded-md">
                    <Link href={`/login?next=/collaborations/${c.id}`}>
                      <Mail /> Log in to see the email
                    </Link>
                  </Button>
                )
              )}
            </div>
          ) : null}
          <div className="rounded-md border bg-card p-4">
            <p className="mb-3 text-[15px] font-bold">Posted by</p>
            <Link href={`/u/${c.author.username}`} className="flex items-center gap-3">
              <UserAvatar user={c.author} className="size-11" />
              <span className="min-w-0">
                <span className="block truncate font-medium">{c.author.displayName}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{author?.headline || `@${c.author.username}`}</span>
              </span>
            </Link>
            {author?.location ? (
              <p className="mt-3 flex items-center gap-1.5 text-[13px] text-muted-foreground">
                <MapPin className="size-3.5" /> {author.location}
              </p>
            ) : null}
            {author && author.skills.length ? (
              <div className="mt-3 flex flex-wrap gap-1">
                {author.skills.slice(0, 5).map((s) => (
                  <span key={s} className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                    {s}
                  </span>
                ))}
              </div>
            ) : null}
            {viewerId && !isOwner && author ? <FollowButton userId={c.authorId} following={author.isFollowing} className="mt-3 w-full" /> : null}
          </div>
          <Link href="/collaborations/new" className="flex items-center gap-3 rounded-md border border-dashed p-4 text-sm text-muted-foreground hover:border-primary/40 hover:text-foreground">
            <Briefcase className="size-5" /> Need help with your own project? Post a request.
          </Link>
        </aside>
      </div>
    </div>
  );
}
