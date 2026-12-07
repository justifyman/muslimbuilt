import { Globe } from "@/components/icons";
import { BehanceIcon, DribbbleIcon, GithubIcon, InstagramIcon, LinkedinIcon, XBrandIcon as XIcon, YoutubeIcon } from "@/components/icons";
import type { SocialLinks as Links } from "@/db/schema";
import { cn, hostname } from "@/lib/utils";

const ICONS = {
  twitter: XIcon,
  instagram: InstagramIcon,
  linkedin: LinkedinIcon,
  github: GithubIcon,
  behance: BehanceIcon,
  dribbble: DribbbleIcon,
  youtube: YoutubeIcon,
} as const;

const LABELS = { twitter: "X / Twitter", instagram: "Instagram", linkedin: "LinkedIn", github: "GitHub", behance: "Behance", dribbble: "Dribbble", youtube: "YouTube" } as const;

export function SocialLinks({ website, links, className }: { website?: string | null; links: Links; className?: string }) {
  const entries = Object.entries(links).filter(([, v]) => !!v) as [keyof typeof ICONS, string][];
  if (!website && !entries.length) return null;
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {website ? (
        <a href={website} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 rounded-md border bg-card px-3 py-1 text-sm hover:bg-muted">
          <Globe className="size-3.5" /> {hostname(website)}
        </a>
      ) : null}
      {entries.map(([k, url]) => {
        const Icon = ICONS[k] ?? Globe;
        return (
          <a
            key={k}
            href={url}
            target="_blank"
            rel="noopener noreferrer nofollow"
            title={LABELS[k]}
            aria-label={LABELS[k]}
            className="grid size-8 place-items-center rounded-md border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Icon className="size-3.5" />
          </a>
        );
      })}
    </div>
  );
}
