-- Starting votes for listings (set by scripts/directory-apps.mts --votes); upvote_count is the real votes plus these.
ALTER TABLE "listings" ADD COLUMN "seeded_upvotes" integer DEFAULT 0 NOT NULL;