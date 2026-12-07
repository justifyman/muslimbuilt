import { cn, initials } from "@/lib/utils";

export function CommunityIcon({
  community,
  className,
}: {
  community: { name: string; iconUrl: string | null; color: string };
  className?: string;
}) {
  if (community.iconUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={community.iconUrl} alt="" className={cn("size-8 shrink-0 rounded-full object-cover", className)} />
    );
  }
  return (
    <span
      className={cn("grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold text-white", className)}
      style={{ backgroundColor: community.color }}
      aria-hidden
    >
      {initials(community.name).slice(0, 2)}
    </span>
  );
}
