import {
  Banknote,
  BookMarked,
  Briefcase,
  Building2,
  CheckCircle2,
  CircleHelp,
  Code2,
  Frame,
  GraduationCap,
  Hammer,
  HandCoins,
  Landmark,
  Lightbulb,
  MessagesSquare,
  PenTool,
  Rocket,
  School,
  Sparkles,
  Trophy,
  UserRound,
  Users,
  Wrench,
  type Icon as LucideIcon,
} from "@/components/icons";
import type {
  GalleryCategory,
  ListingCategory,
  OpportunityType,
  PostType,
  ProjectStatus,
} from "@/db/schema";

type Meta = { label: string; icon: LucideIcon; className: string; description?: string };

/** Every type/category/status badge shares one neutral style; colour is reserved for actions. */
const BADGE = "bg-muted text-foreground";

/** Each post type as a Peerlist channel tag, shown as "#show", "#ask" beside the author. */
export const POST_CHANNEL: Record<PostType, string> = {
  discussion: "discuss",
  showcase: "show",
  idea: "idea",
  project: "launch",
  question: "ask",
  resource: "resource",
};

export const POST_TYPE_META: Record<PostType, Meta> = {
  discussion: {
    label: "Discussion",
    icon: MessagesSquare,
    className: BADGE,
    description: "Start a conversation",
  },
  showcase: {
    label: "Showcase",
    icon: Sparkles,
    className: BADGE,
    description: "Share something you made",
  },
  idea: {
    label: "Idea",
    icon: Lightbulb,
    className: BADGE,
    description: "Float an early idea",
  },
  project: {
    label: "Project",
    icon: Rocket,
    className: BADGE,
    description: "Update on a project",
  },
  question: {
    label: "Question",
    icon: CircleHelp,
    className: BADGE,
    description: "Ask the community",
  },
  resource: {
    label: "Resource",
    icon: BookMarked,
    className: BADGE,
    description: "Share something useful",
  },
};

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  artwork: "Artwork",
  calligraphy: "Calligraphy",
  photography: "Photography",
  "graphic-design": "Graphic Design",
  architecture: "Architecture",
  "ui-ux": "UI / UX",
  illustration: "Illustration",
  typography: "Typography",
  video: "Video",
  experimental: "Experiments",
};

export const LISTING_CATEGORY_META: Record<ListingCategory, Meta & { plural: string }> = {
  creator: {
    label: "Creator",
    plural: "Creators",
    icon: UserRound,
    className: BADGE,
    description: "Independent artists, designers, writers and makers",
  },
  studio: {
    label: "Studio",
    plural: "Designers & Studios",
    icon: PenTool,
    className: BADGE,
    description: "Design studios and small creative teams",
  },
  agency: {
    label: "Agency",
    plural: "Creative Agencies",
    icon: Building2,
    className: BADGE,
    description: "Full-service agencies for brands and campaigns",
  },
  product: {
    label: "Product",
    plural: "Products & Startups",
    icon: Rocket,
    className: BADGE,
    description: "Apps, products and startups built by Muslims",
  },
  organization: {
    label: "Organization",
    plural: "Organizations & Initiatives",
    icon: Landmark,
    className: BADGE,
    description: "Non-profits, collectives and community initiatives",
  },
  resource: {
    label: "Resource",
    plural: "Tools & Resources",
    icon: Wrench,
    className: BADGE,
    description: "Fonts, toolkits, courses and libraries",
  },
};

export const PROJECT_STATUS_META: Record<ProjectStatus, Meta> = {
  idea: { label: "Idea", icon: Lightbulb, className: BADGE },
  in_progress: { label: "In progress", icon: Hammer, className: BADGE },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    className: BADGE,
  },
};

export const PROJECT_CATEGORIES = [
  "Design",
  "Art",
  "Film & Video",
  "Photography",
  "Writing",
  "Architecture",
  "Software",
  "Hardware",
  "Research",
  "Business",
  "Education",
  "Fashion",
  "Audio & Podcasts",
  "Other",
] as const;

export const OPPORTUNITY_TYPE_META: Record<OpportunityType, Meta> = {
  competition: { label: "Competition", icon: Trophy, className: BADGE },
  hackathon: { label: "Hackathon", icon: Code2, className: BADGE },
  grant: { label: "Grant", icon: HandCoins, className: BADGE },
  scholarship: {
    label: "Scholarship",
    icon: GraduationCap,
    className: BADGE,
  },
  job: { label: "Job", icon: Briefcase, className: BADGE },
  internship: { label: "Internship", icon: School, className: BADGE },
  exhibition: { label: "Exhibition", icon: Frame, className: BADGE },
  mentorship: { label: "Mentorship", icon: Users, className: BADGE },
  funding: { label: "Funding", icon: Banknote, className: BADGE },
};

export const COLLAB_TYPE_LABELS = {
  cofounder: "Co-founder",
  freelance: "Freelance",
  partnership: "Partnership",
  creative: "Creative collab",
  "open-source": "Open source",
  mentorship: "Mentorship",
} as const;

export const COMPENSATION_LABELS = {
  paid: "Paid",
  unpaid: "Unpaid",
  volunteer: "Volunteer",
  equity: "Equity",
} as const;

export const LOCATION_TYPE_LABELS = {
  remote: "Remote",
  onsite: "On-site",
  hybrid: "Hybrid",
} as const;

export const CONTACT_METHOD_LABELS = {
  in_app: "Through muslimbuilt (express interest)",
  email: "Email",
  link: "Application link",
} as const;

/** Creative fields used for interests, community categories and onboarding. */
export const CREATIVE_FIELDS = [
  "Graphic Design",
  "Illustration",
  "Islamic Art",
  "Calligraphy",
  "Typography",
  "Photography",
  "Film & Video",
  "Animation & Motion",
  "3D",
  "Architecture",
  "Interior Design",
  "UI/UX",
  "Product Design",
  "Web Development",
  "Software Engineering",
  "Game Development",
  "Data & AI",
  "Writing",
  "Poetry",
  "Journalism",
  "Research",
  "Science & Engineering",
  "Entrepreneurship",
  "Marketing",
  "Fashion",
  "Crafts",
  "Education",
  "Audio & Podcasts",
] as const;

export const SKILL_SUGGESTIONS = [
  "Branding",
  "Logo design",
  "Illustration",
  "Arabic calligraphy",
  "Geometric patterns",
  "Photography",
  "Photo editing",
  "Video editing",
  "Cinematography",
  "Motion graphics",
  "3D modelling",
  "Figma",
  "UX research",
  "Frontend",
  "Backend",
  "Mobile apps",
  "Machine learning",
  "Copywriting",
  "Translation",
  "Storytelling",
  "Architecture",
  "Product strategy",
  "Marketing",
  "Fundraising",
  "Public speaking",
  "Teaching",
];

export const COMMUNITY_COLORS = [
  "#2f4fd1",
  "#0f766e",
  "#b45309",
  "#be123c",
  "#7c3aed",
  "#0369a1",
  "#15803d",
  "#c2410c",
  "#334155",
  "#a21caf",
];

export const NOTIFICATION_VERBS = {
  follow: "started following you",
  comment: "commented on",
  reply: "replied to your comment on",
  like: "liked",
  collab_interest: "is interested in",
  contributor: "added you as a contributor to",
  moderator: "made you a moderator of",
} as const;

// ─── Uploads ─────────────────────────────────────────────────────────────────
export { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, toMB, VIDEO_TYPES } from "./upload-limits";
