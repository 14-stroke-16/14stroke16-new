import type { Metadata } from "next";
import { getFeatures } from "@/lib/contentful/pillars";
import { toPillarListItems } from "@/lib/contentful/pillarList";
import PillarIndex from "@/components/PillarIndex";

export const revalidate = 10;

export const metadata: Metadata = {
  title: "Features",
  description: "14STROKE16 Features",
};

export default async function FeaturesPage() {
  const features = await getFeatures();
  const items = toPillarListItems(features, "/features");

  return <PillarIndex allLabel="All Features" pillar="Feature" items={items} />;
}
