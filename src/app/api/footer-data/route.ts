import { NextResponse } from "next/server";
import { getCatalogLastUpdated } from "@/lib/serverData";
import { getPublishedSnapshotVerifiedAt } from "@/lib/staticSnapshots";

export async function GET() {
  const [lastUpdated, snapshotVerifiedAt] = await Promise.all([
    getCatalogLastUpdated(),
    getPublishedSnapshotVerifiedAt(),
  ]);

  return NextResponse.json({
    lastUpdated: lastUpdated?.toISOString() ?? null,
    snapshotVerifiedAt: snapshotVerifiedAt ?? null,
  });
}