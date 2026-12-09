-- Undoes 0006: timeline posts without a forum were dropped, so every post belongs to a community again.
ALTER TABLE "posts" ALTER COLUMN "community_id" SET NOT NULL;