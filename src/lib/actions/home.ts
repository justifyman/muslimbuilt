"use server";

import { z } from "zod";
import { getViewer } from "@/lib/auth";
import { HOME_TABS } from "@/lib/home";
import { getHomePage } from "@/lib/queries/home";

const schema = z.object({
  tab: z.enum(HOME_TABS.map((t) => t.value) as [string, ...string[]]),
  page: z.number().int().min(1).max(500),
});

/** The next page of the homepage list, for infinite scrolling. */
export async function loadHomePage(input: { tab: string; page: number }) {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { items: [], nextPage: null };
  const viewer = await getViewer();
  return getHomePage({ tab: parsed.data.tab as (typeof HOME_TABS)[number]["value"], page: parsed.data.page, viewerId: viewer?.id ?? null });
}
