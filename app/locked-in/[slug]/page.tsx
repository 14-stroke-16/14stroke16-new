import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import { getLockedInBySlug, getLockedInSlugs } from "@/lib/contentful/pillars";
import ArticleContent from "@/components/ArticleContent";
import PreviewBanner from "@/components/PreviewBanner";

export const revalidate = 10;

export async function generateStaticParams() {
  const slugs = await getLockedInSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getLockedInBySlug(slug);
  if (!item) return {};
  return { title: item.fields.title, description: item.fields.excerpt };
}

// Locked In page. Shares the Article shape, so it uses the same full article
// renderer as Covers.
export default async function LockedInPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  const item = await getLockedInBySlug(slug, isEnabled);
  if (!item) notFound();

  return (
    <div>
      {isEnabled && <PreviewBanner />}
      <ArticleContent article={item} category="Locked In" />
    </div>
  );
}
