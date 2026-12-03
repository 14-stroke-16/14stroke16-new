import { fetchEntry } from "./fetch";
import type { AboutPage } from "./types";

/**
 * The About Us page (singleton, content type: "aboutPage"). `include: 2`
 * resolves the linked image assets plus the additionalContent blocks and their
 * own nested assets (block → image/video asset). Fail-safe: returns null if the
 * type/entry isn't present or published, so the route can fall back to a stub
 * rather than error during the rebuild.
 */
export async function getAboutPage(preview = false): Promise<AboutPage | null> {
  try {
    return await fetchEntry<AboutPage>(
      { content_type: "aboutPage", include: 2 },
      preview,
    );
  } catch {
    return null;
  }
}
