import {
  Bell,
  Bookmark,
  Briefcase,
  Compass,
  Handshake,
  ImagePlus,
  Images,
  LayoutGrid,
  MessagesSquare,
  Note,
  Package,
  Search,
  Store,
  UserRound,
  Users,
  type Icon,
} from "@/components/icons";

export type NavItem = {
  href: string;
  label: string;
  icon: Icon;
  match?: readonly string[];
  /** Only shown to signed-in people. */
  auth?: boolean;
  /** Items whose link or badge depends on the viewer. */
  key?: "notifications" | "profile";
};

export const FORUM_MATCH = ["/popular", "/communities", "/c/", "/post/", "/submit"];
/** The home page is the directory, so a listing's own page (/directory/…) marks it too. */
export const DIRECTORY_MATCH = ["/directory"];

/**
 * The left column, top to bottom, as Peerlist lists its sections: the directory (the home page)
 * first, then the forums and everything else.
 */
export const SIDE_LINKS: readonly NavItem[] = [
  { href: "/", label: "Directory", icon: LayoutGrid, match: DIRECTORY_MATCH },
  { href: "/popular", label: "Forums", icon: MessagesSquare, match: ["/popular", "/c/", "/post/", "/submit"] },
  { href: "/search", label: "Search", icon: Search },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/projects", label: "Projects", icon: Package },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/collaborations", label: "Collaborations", icon: Handshake },
  { href: "/communities", label: "Communities", icon: Users, match: ["/communities"] },
  { href: "/discover", label: "Discover", icon: Compass },
];

/** Yours: shown under the sections once you're signed in. */
export const YOU_LINKS: readonly NavItem[] = [
  { href: "/notifications", label: "Notifications", icon: Bell, auth: true, key: "notifications" },
  { href: "/saved", label: "Saved", icon: Bookmark, auth: true, match: ["/saved", "/collections"] },
  { href: "/u", label: "Profile", icon: UserRound, auth: true, key: "profile" },
];

/** Everything, for the phone drawer. */
export const NAV_ITEMS: readonly NavItem[] = [
  ...SIDE_LINKS.map((item) => (item.href === "/popular" ? { ...item, match: FORUM_MATCH } : item)),
  ...YOU_LINKS,
];

/** What you can make, as Peerlist's ⌘K menu lists Create Post, New Project, Post a Job and the rest. */
export const CREATE_ITEMS = [
  { href: "/directory/submit", label: "Submit a listing", description: "Add yourself, a studio or product", icon: Store },
  { href: "/submit", label: "Create post", description: "Ask, discuss or show work in a forum", icon: Note },
  { href: "/gallery/new", label: "Share to the gallery", description: "Artwork, photos, designs, video", icon: ImagePlus },
  { href: "/projects/new", label: "New project", description: "Showcase work, finished or not", icon: Package },
  { href: "/collaborations/new", label: "Find collaborators", description: "Post what you need help with", icon: Handshake },
  { href: "/opportunities/new", label: "Post an opportunity", description: "Jobs, grants, competitions…", icon: Briefcase },
  { href: "/communities/new", label: "Create a community", description: "Start a space for your field", icon: Users },
] as const;

export function isActive(pathname: string, item: { href: string; match?: readonly string[] }) {
  if (item.href === "/" && pathname === "/") return true;
  if (item.match) return item.match.some((m) => pathname === m || pathname.startsWith(m.endsWith("/") ? m : `${m}/`));
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
