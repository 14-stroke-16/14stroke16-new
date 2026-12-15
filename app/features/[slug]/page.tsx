import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { draftMode } from "next/headers";
import { getFeatureBySlug, getFeatureSlugs } from "@/lib/contentful/pillars";
import ArticleContent from "@/components/ArticleContent";
import PreviewBanner from "@/components/PreviewBanner";

export const revalidate = 10;

export async function generateStaticParams() {
  const slugs = await getFeatureSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getFeatureBySlug(slug);
  if (!item) return {};
  return { title: item.fields.title, description: item.fields.excerpt };
}

// Feature page. Features share the Article shape, so they use the same full
// article renderer as Covers.
export default async function FeaturePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  const item = await getFeatureBySlug(slug, isEnabled);
  if (!item) notFound();

  return (
    <div>
      {isEnabled && <PreviewBanner />}
      <ArticleContent article={item} category="Feature" />
    </div>
  );
}
