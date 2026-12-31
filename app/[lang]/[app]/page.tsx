import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getApp, getAllAppSlugs } from "@/lib/apps";
import { getLegalDoc } from "@/lib/mdx";
import { AppLandingHero } from "@/components/sections/AppLandingHero";
import { ShowcaseStrip } from "@/components/sections/ShowcaseStrip";
import { FeatureSpotlight } from "@/components/sections/FeatureSpotlight";
import { FeatureGrid } from "@/components/sections/FeatureGrid";
import { CtaBanner } from "@/components/sections/CtaBanner";
import { AppLegal } from "@/components/sections/AppLegal";
import { getDictionary, hasLocale, locales, type Locale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

interface PageProps {
  params: Promise<{ lang: string; app: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllAppSlugs();
  return locales.flatMap((lang) => slugs.map((app) => ({ lang, app })));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { lang, app: slug } = await params;
  if (!hasLocale(lang)) return {};

  const app = getApp(slug, lang);
  if (!app) return { title: "Not Found" };

  // Smart App Banner in Safari on iPhone and iPad, only for an app that is live in the App Store.
  const appStoreId =
    app.appStore?.status === "available"
      ? app.appStore.url.match(/\/id(\d+)/)?.[1]
      : undefined;

  return {
    title: app.name,
    description: `${app.tagline} — ${app.description}`,
    alternates: pageAlternates(lang, `/${slug}`),
    ...(appStoreId && { itunes: { appId: appStoreId } }),
  };
}

export default async function AppPage({ params }: PageProps) {
  const { lang, app: slug } = await params;
  if (!hasLocale(lang)) notFound();

  const dict = await getDictionary(lang as Locale);
  const app = getApp(slug, lang);
  if (!app) notFound();

  const spotlightFeatures = app.features.slice(0, 3);
  const gridFeatures = app.features.slice(3);

  return (
    <div>
      <AppLandingHero app={app} dict={dict} />
      {app.showcase.length > 0 && (
        <ShowcaseStrip
          showcase={app.showcase}
          appName={app.name}
          framedScreenshots={app.framedScreenshots}
          dict={dict}
        />
      )}
      {spotlightFeatures.length > 0 && (
        <FeatureSpotlight
          features={spotlightFeatures}
          screenshots={app.screenshots}
          appName={app.name}
          framedScreenshots={app.framedScreenshots}
        />
      )}
      {gridFeatures.length > 0 && (
        <FeatureGrid features={gridFeatures} dict={dict} />
      )}
      <CtaBanner app={app} dict={dict} />
      <AppLegal
        appSlug={app.slug}
        appName={app.name}
        lang={lang}
        supportEmail={app.supportEmail}
        termsTitle={getLegalDoc(app.slug, "terms", lang)?.frontmatter.title}
        dict={dict}
      />
    </div>
  );
}
