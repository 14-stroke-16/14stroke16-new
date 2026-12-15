import type { Metadata } from "next";
import { getLockedIns } from "@/lib/contentful/pillars";
import { toPillarListItems } from "@/lib/contentful/pillarList";
import PillarIndex from "@/components/PillarIndex";

export const revalidate = 10;

export const metadata: Metadata = {
  title: "Locked In",
  description: "14STROKE16 Locked In",
};

export default async function LockedInPage() {
  const lockedIns = await getLockedIns();
  const items = toPillarListItems(lockedIns, "/locked-in");

  return (
    <PillarIndex allLabel="All Locked In" pillar="Locked In" items={items} />
  );
}
