import type { Metadata } from "next";
import { getArticles } from "@/lib/contentful/articles";
import { toPillarListItems } from "@/lib/contentful/pillarList";
import PillarIndex from "@/components/PillarIndex";

export const revalidate = 10;

export const metadata: Metadata = {
  title: "Covers",
  description: "14STROKE16 Covers",
};

export default async function ArticlesPage() {
  const articles = await getArticles();
  const items = toPillarListItems(articles, "/articles");

  return <PillarIndex allLabel="All Articles" pillar="Covers" items={items} />;
}
