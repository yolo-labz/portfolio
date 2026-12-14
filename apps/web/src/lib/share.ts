import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

// The share surface is one artefact: `apps/web/src/app/opengraph-image.png` is a
// byte-for-byte copy of `.github/og-card.png`, the image the share-card policy
// (yolo-labz/.github `profile/assets/brand/share-cards.json`) declares for this repo.
// Serving that same file is what stops the site card and the GitHub preview drifting:
// the bytes on the wire equal the bytes the gate checks. It is the SITE card (the
// site's own sentence, docs/share-card-decision.md Option A), rendered by
// scripts/make-share-card.py — never copy the org card over it.
export const SHARE_IMAGE = {
	// The extension matters: the metadata route is served as a static asset, and the
	// extensionless /opengraph-image returns 404 on this deployment (verified live).
	url: "/opengraph-image.png",
	width: 1200,
	height: 630,
	alt: "Pedro Balbino, Compliance-Grade AI Architect: “AI stacks fail their first audit at three seams: prompt provenance, retrieval lineage, output attestation.” Beside it, the yolo-labz gremlin typing at a keyboard.",
} as const;

// x-default points at English: the root `/` redirects to `/en`, so it is the default locale.
export const LOCALE_ALTERNATES = { en: "/en", pt: "/pt", es: "/es", "x-default": "/en" } as const;

interface PageMeta {
	locale: string;
	path: string;
	title: string;
	description: string;
	image?: { url: string; width: number; height: number; alt: string } | null;
}

// Children override a parent's `openGraph` wholesale in Next's metadata merge, which is
// why every page family calls this instead of relying on the layout.
export function pageMeta({
	locale,
	path,
	title,
	description,
	image = locale === "es" ? SHARE_IMAGE : null,
}: PageMeta): Metadata {
	const url = `/${locale}${path}`;
	return {
		title,
		description,
		alternates: {
			canonical: url,
			languages: Object.fromEntries(
				Object.entries(LOCALE_ALTERNATES).map(([language, prefix]) => [
					language,
					`${prefix}${path}`,
				]),
			),
		},
		openGraph: { title, description, type: "website", url, images: image ? [image] : [] },
		twitter: {
			card: image ? "summary_large_image" : "summary",
			title,
			description,
			images: image
				? [{ url: image.url, width: image.width, height: image.height, alt: image.alt }]
				: [],
		},
	};
}

// About and thesis are the same page shape: a translated title/description on the
// family card. One helper instead of two near-identical generateMetadata bodies.
export async function localizedPageMeta({
	locale,
	path,
	namespace,
}: {
	locale: string;
	path: string;
	namespace: "About" | "Thesis";
}): Promise<Metadata> {
	const t = await getTranslations(namespace);
	return pageMeta({ locale, path, title: t("metaTitle"), description: t("metaDescription") });
}

// The whole generateMetadata prologue for a translated page family: unwrap params,
// pin the request locale, then translate. Keeping it here is what stops about/thesis
// from being the same twenty lines twice.
export async function metadataForParams(
	params: Promise<{ locale: string }>,
	path: string,
	namespace: "About" | "Thesis",
): Promise<Metadata> {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations(namespace);
	return pageMeta({ locale, path, title: t("metaTitle"), description: t("metaDescription") });
}
