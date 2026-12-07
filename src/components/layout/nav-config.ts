import {
  Bell,
  Bookmark,
  Briefcase,
  Compass,
  FolderKanban,
  Handshake,
  House,
  ImagePlus,
  Images,
  LayoutGrid,
  MessagesSquare,
  PenSquare,
  Rocket,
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

/** The top bar's main links, Product Hunt-style. */
export const HEADER_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/popular", label: "Forum", icon: MessagesSquare, match: ["/popular", "/communities", "/c/", "/post/", "/submit"] },
  { href: "/directory", label: "Directory", icon: LayoutGrid },
];

/** Behind the top bar's "More" menu. */
export const MORE_ITEMS: readonly NavItem[] = [
  { href: "/collaborations", label: "Collaborations", icon: Handshake },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/discover", label: "Discover creators", icon: Compass },
  { href: "/communities", label: "Communities", icon: Users, match: ["/communities", "/c/"] },
];

/** Everything, for the phone drawer. */
export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/search", label: "Search", icon: Search },
  { href: "/notifications", label: "Notifications", icon: Bell, auth: true, key: "notifications" },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/popular", label: "Forum", icon: MessagesSquare, match: ["/popular", "/post/", "/submit"] },
  { href: "/communities", label: "Communities", icon: Users, match: ["/communities", "/c/"] },
  { href: "/directory", label: "Directory", icon: LayoutGrid },
  { href: "/collaborations", label: "Collaborations", icon: Handshake },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/saved", label: "Saved", icon: Bookmark, match: ["/saved", "/collections"] },
  { href: "/u", label: "Profile", icon: UserRound, auth: true, key: "profile" },
];

export const CREATE_ITEMS = [
  { href: "/submit", label: "Create a post", description: "Discussion, showcase, idea or question", icon: PenSquare },
  { href: "/gallery/new", label: "Share to the gallery", description: "Artwork, photos, designs, video", icon: ImagePlus },
  { href: "/directory/submit", label: "Submit a listing", description: "Add yourself, a studio or product", icon: Store },
  { href: "/projects/new", label: "Start a project", description: "Showcase work — finished or not", icon: Rocket },
  { href: "/collaborations/new", label: "Find collaborators", description: "Post what you need help with", icon: Handshake },
  { href: "/opportunities/new", label: "Post an opportunity", description: "Jobs, grants, competitions…", icon: Briefcase },
  { href: "/communities/new", label: "Create a community", description: "Start a space for your field", icon: Users },
] as const;

export function isActive(pathname: string, item: { href: string; match?: readonly string[] }) {
  if (item.match) return item.match.some((m) => pathname === m || pathname.startsWith(m.endsWith("/") ? m : `${m}/`) || pathname === m);
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
