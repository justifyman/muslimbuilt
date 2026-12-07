/** Initial form values. Kept out of the "use client" form modules so server pages can import real values. */
import type { Media, SocialLinks } from "@/db/schema";
import type { CollabFormValues } from "./collab-form";
import type { ListingFormValues } from "./listing-form";
import type { OpportunityFormValues } from "./opportunity-form";
import type { ProfileFormValues } from "./profile-form";
import type { ProjectFormValues } from "./project-form";

export const emptyListing: ListingFormValues = {
  name: "",
  tagline: "",
  description: "",
  category: "",
  logo: null,
  cover: null,
  website: "",
  links: {},
  location: "",
  tags: [],
};

export const emptyProject: ProjectFormValues = {
  title: "",
  summary: "",
  description: "",
  cover: null,
  images: [],
  category: "",
  tags: [],
  status: "in_progress",
  links: [],
  contributors: [],
};

export const emptyCollab: CollabFormValues = {
  title: "",
  description: "",
  roles: [],
  collabType: "creative",
  compensation: "paid",
  locationType: "remote",
  location: "",
  contactMethod: "in_app",
  contactValue: "",
  projectId: null,
};

export const emptyOpportunity: OpportunityFormValues = {
  title: "",
  organization: "",
  type: "",
  summary: "",
  description: "",
  eligibility: "",
  deadline: "",
  location: "",
  isRemote: true,
  compensation: "",
  applyUrl: "",
  cover: null,
  tags: [],
};

const asMedia = (url: string | null): Media | null => (url ? { url, width: 1, height: 1 } : null);
export const profileInitial = (u: {
  displayName: string;
  username: string;
  headline: string;
  bio: string;
  location: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  website: string | null;
  links: SocialLinks;
  skills: string[];
  interests: string[];
}): ProfileFormValues => ({
  displayName: u.displayName,
  username: u.username,
  headline: u.headline,
  bio: u.bio,
  location: u.location ?? "",
  avatar: asMedia(u.avatarUrl),
  cover: asMedia(u.coverUrl),
  website: u.website ?? "",
  links: u.links,
  skills: u.skills,
  interests: u.interests,
});
