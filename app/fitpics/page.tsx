import type { Metadata } from "next";
import { getFitPics } from "@/lib/contentful/fitpics";
import { toFitPicListItems } from "@/lib/contentful/pillarList";
import PillarIndex from "@/components/PillarIndex";

export const revalidate = 10;

export const metadata: Metadata = {
  title: "Fit Pic",
  description: "14STROKE16 Fit Pic",
};

export default async function FitPicsPage() {
  const fitpics = await getFitPics();
  const items = toFitPicListItems(fitpics);

  return <PillarIndex allLabel="All Fit Pics" pillar="Fit Pic" items={items} />;
}
