import {
  Bell,
  BuildingFilled,
  BuildingOutline,
  CommentsFilled,
  CommentsOutline,
  FolderFilled,
  FolderOutline,
  HandshakeFilled,
  HandshakeOutline,
  Heart,
  HeartFilled,
  HouseFilled,
  ImagesFilled,
  ImagesOutline,
  LightbulbFilled,
  LightbulbOutline,
  UserFilled,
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

/** The left sidebar, in three quiet groups. Each item has an outline icon and a filled one for when it's active. */
export type SideItem = NavItem & { activeIcon: Icon };
export const SIDE_GROUPS: readonly (readonly SideItem[])[] = [
  [
    { href: "/", label: "Home", icon: House, activeIcon: HouseFilled },
    { href: "/search", label: "Search", icon: Search, activeIcon: Search },
  ],
  [
    { href: "/projects", label: "Projects", icon: FolderOutline, activeIcon: FolderFilled },
    { href: "/gallery", label: "Gallery", icon: ImagesOutline, activeIcon: ImagesFilled },
    { href: "/popular", label: "Forum", icon: CommentsOutline, activeIcon: CommentsFilled, match: ["/popular", "/communities", "/c/", "/post/", "/submit"] },
    { href: "/directory", label: "Directory", icon: BuildingOutline, activeIcon: BuildingFilled },
    { href: "/opportunities", label: "Opportunities", icon: LightbulbOutline, activeIcon: LightbulbFilled },
    { href: "/collaborations", label: "Collaborations", icon: HandshakeOutline, activeIcon: HandshakeFilled },
  ],
  [
    { href: "/notifications", label: "Activity", icon: Heart, activeIcon: HeartFilled, auth: true, key: "notifications" },
    { href: "/login", label: "Profile", icon: UserRound, activeIcon: UserFilled, key: "profile" },
  ],
];

/** What the centre column's header says on each page. */
export function columnTitle(pathname: string, tab?: string | null): { title: string; back?: string } {
  if (pathname === "/") return { title: tab === "following" ? "Following" : "For you" };
  const seg = pathname.split("/").filter(Boolean);
  const SECTION: Record<string, string> = {
    projects: "Projects",
    gallery: "Gallery",
    popular: "Forum",
    communities: "Communities",
    directory: "Directory",
    opportunities: "Opportunities",
    collaborations: "Collaborations",
    discover: "Discover",
    search: "Search",
    notifications: "Activity",
    saved: "Saved",
    settings: "Settings",
    submit: "New post",
    collections: "Collection",
  };
  const SINGULAR: Record<string, string> = {
    projects: "Project",
    gallery: "Work",
    directory: "Listing",
    opportunities: "Opportunity",
    collaborations: "Request",
  };
  const [first, second] = seg;
  if (first === "post") return { title: "Post", back: "/popular" };
  if (first === "c") return { title: second ? `c/${second}` : "Communities", back: seg.length > 2 ? `/c/${second}` : "/communities" };
  if (first === "u") return { title: "Profile", back: seg.length > 2 ? `/u/${second}` : undefined };
  if (seg.length === 1) return { title: SECTION[first] ?? "bayin" };
  if (second === "new" || second === "submit") return { title: `New ${(SINGULAR[first] ?? "post").toLowerCase()}`, back: `/${first}` };
  if (first === "settings") return { title: "Settings", back: "/settings" };
  if (first === "directory" && second === "mine") return { title: "Your listings", back: "/directory" };
  return { title: SINGULAR[first] ?? SECTION[first] ?? "bayin", back: `/${first}` };
}

/** The sidebar's first group, like Threads' For you / Search / Activity / Profile / Insights. */
export const PRIMARY_ITEMS: readonly SideItem[] = [
  { href: "/", label: "For you", icon: House, activeIcon: HouseFilled },
  { href: "/search", label: "Search", icon: Search, activeIcon: Search },
  { href: "/notifications", label: "Activity", icon: Heart, activeIcon: HeartFilled, key: "notifications" },
  { href: "/login", label: "Profile", icon: UserRound, activeIcon: UserFilled, key: "profile" },
  { href: "/discover", label: "Discover", icon: Compass, activeIcon: Compass },
];

/** "Other feeds": Following (no icon, as Threads has it), Saved, then each section. */
export const FEED_ITEMS: readonly (Omit<SideItem, "icon" | "activeIcon"> & { icon?: Icon; activeIcon?: Icon })[] = [
  { href: "/?tab=following", label: "Following" },
  { href: "/saved", label: "Saved", icon: Bookmark, activeIcon: Bookmark },
  { href: "/projects", label: "Projects", icon: FolderOutline, activeIcon: FolderFilled },
  { href: "/gallery", label: "Gallery", icon: ImagesOutline, activeIcon: ImagesFilled },
  { href: "/popular", label: "Forum", icon: CommentsOutline, activeIcon: CommentsFilled, match: ["/popular", "/communities", "/c/", "/post/", "/submit"] },
  { href: "/directory", label: "Directory", icon: BuildingOutline, activeIcon: BuildingFilled },
  { href: "/opportunities", label: "Opportunities", icon: LightbulbOutline, activeIcon: LightbulbFilled },
  { href: "/collaborations", label: "Collaborations", icon: HandshakeOutline, activeIcon: HandshakeFilled },
];
