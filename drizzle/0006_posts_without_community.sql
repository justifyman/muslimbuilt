-- Ordinary posts on the timeline have no forum; posts in a forum keep their community.
ALTER TABLE "posts" ALTER COLUMN "community_id" DROP NOT NULL;