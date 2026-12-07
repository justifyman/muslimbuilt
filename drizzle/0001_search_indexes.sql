-- Supabase keeps extensions in their own schema (its Security Advisor flags them in public).
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'extensions') THEN
    CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;
  ELSE
    CREATE EXTENSION IF NOT EXISTS pg_trgm;
  END IF;
END $$;--> statement-breakpoint
SET LOCAL search_path = public, extensions;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "posts_title_trgm" ON "posts" USING gin ("title" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "gallery_title_trgm" ON "gallery_items" USING gin ("title" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "listings_name_trgm" ON "listings" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "projects_title_trgm" ON "projects" USING gin ("title" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "users_display_name_trgm" ON "users" USING gin ("display_name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "communities_name_trgm" ON "communities" USING gin ("name" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "opportunities_title_trgm" ON "opportunities" USING gin ("title" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "collabs_title_trgm" ON "collaborations" USING gin ("title" gin_trgm_ops);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "posts_tags_gin" ON "posts" USING gin ("tags");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "gallery_tags_gin" ON "gallery_items" USING gin ("tags");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "listings_tags_gin" ON "listings" USING gin ("tags");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "projects_tags_gin" ON "projects" USING gin ("tags");
