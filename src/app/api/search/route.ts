import { NextResponse } from "next/server";
import { suggest } from "@/lib/queries/search";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json(null);
  return NextResponse.json(await suggest(q.slice(0, 80)));
}
