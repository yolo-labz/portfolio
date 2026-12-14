import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProjectDetail } from "@/components/project/project-detail";
import { ContactCTA } from "@/components/sections/contact-cta";
import { getCaseStudy } from "@/data/case-study-narratives";
import { projects } from "@/data/projects";
import { SITE_URL } from "@/lib/constants";
import { pageMeta } from "@/lib/share";

interface Props {
	params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
	return projects.map((project) => ({
		slug: project.slug,
	}));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { locale, slug } = await params;
	const project = projects.find((p) => p.slug === slug);
	if (!project) return {};

	// Localized prose (tagline) lives in the "Projects" namespace, keyed by slug.
	const t = await getTranslations({ locale, namespace: "Projects" });
	const narrative = getCaseStudy(locale, slug);
	const replacement = narrative?.mode === "replace" ? narrative : undefined;

	// Project pages keep their own generated card; only the family card is a file.
	return pageMeta({
		locale,
		path: `/projects/${project.slug}`,
		title: `${replacement?.title ?? project.title} | Pedro Balbino`,
		description: replacement?.sections[0]?.text ?? t(`${slug}.tagline`),
		image: {
			url: `/${locale}/projects/${project.slug}/opengraph-image`,
			width: 1200,
			height: 630,
			alt: `${project.title}, decision record card`,
		},
	});
}

export default async function ProjectPage({ params }: Props) {
	const { locale, slug } = await params;
	setRequestLocale(locale);
	const project = projects.find((p) => p.slug === slug);

	if (!project) notFound();

	const t = await getTranslations({ locale, namespace: "Projects" });
	const narrative = getCaseStudy(locale, slug);
	const replacement = narrative?.mode === "replace" ? narrative : undefined;

	const projectJsonLd = {
		"@context": "https://schema.org",
		"@type": "CreativeWork",
		name: replacement?.title ?? project.title,
		description: replacement?.sections[0]?.text ?? t(`${slug}.description`),
		url: replacement
			? `${SITE_URL}/${locale}/projects/${project.slug}`
			: `${SITE_URL}/projects/${project.slug}`,
		author: {
			"@type": "Person",
			name: "Pedro Henrique Souza Balbino",
		},
	};

	const jsonLdHtml = JSON.stringify(projectJsonLd).replace(/</g, "\\u003c");

	return (
		<>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml }} />
			<ProjectDetail project={project} />
			<ContactCTA />
		</>
	);
}
