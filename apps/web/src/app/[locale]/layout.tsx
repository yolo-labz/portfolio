import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { pickClientMessages } from "@/i18n/client-messages";
import { ClientIntlProvider } from "@/i18n/client-provider";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/constants";
import { inter, jetbrainsMono } from "@/lib/fonts";
import { pageMeta } from "@/lib/share";
import "../globals.css";
import Script from "next/script";

export async function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	const { locale } = await params;
	const profile = await getTranslations({ locale, namespace: "About" });
	return {
		metadataBase: new URL(SITE_URL),
		...pageMeta({
			locale,
			path: "",
			title:
				locale === "es"
					? "Pedro Balbino | Compliance-Grade AI Architect"
					: `Pedro Balbino | ${profile("category")}`,
			description:
				locale === "es"
					? "Compliance-grade AI architecture for regulated LATAM & global workloads: production RAG, agent systems, and MCP integrations with audit trails, decision provenance, and cost ceilings designed in from day one."
					: profile("metaDescription"),
		}),
	};
}

export const viewport: Viewport = {
	themeColor: "#1e1e2e",
};

export function generateStaticParams() {
	return routing.locales.map((locale) => ({ locale }));
}

const legacyJsonLd = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "WebSite",
			url: SITE_URL,
			name: "Pedro Balbino",
			description:
				"Production RAG, agent systems, and MCP integrations for regulated LATAM & global workloads: audit trails, decision provenance, and cost ceilings designed in from day one.",
		},
		{
			"@type": "Person",
			name: "Pedro Henrique Souza Balbino",
			jobTitle: "Compliance-Grade AI Architect",
			url: SITE_URL,
			knowsAbout: [
				"Retrieval-Augmented Generation",
				"Model Context Protocol",
				"LLM agent systems",
				"AI compliance",
				"Audit-trail design",
				"LGPD",
				"pgvector",
				"Go",
				"TypeScript",
				"Python",
				"Rust",
				"Terraform",
				"AWS",
			],
			sameAs: ["https://github.com/phsb5321", "https://linkedin.com/in/balbinopedro"],
		},
	],
};

export default async function LocaleLayout({
	children,
	params,
}: {
	children: React.ReactNode;
	params: Promise<{ locale: string }>;
}) {
	// Validate the incoming [locale] segment, then enable static rendering.
	const { locale } = await params;
	if (!hasLocale(routing.locales, locale)) {
		notFound();
	}
	setRequestLocale(locale);
	const t = await getTranslations("Layout");
	const profile = await getTranslations("About");
	const jsonLd =
		locale === "es"
			? legacyJsonLd
			: {
					"@context": "https://schema.org",
					"@graph": [
						{ ...legacyJsonLd["@graph"][0], description: profile("metaDescription") },
						{
							...legacyJsonLd["@graph"][1],
							jobTitle: profile("category"),
							knowsAbout: [
								"Backend engineering",
								"Applied AI",
								"Retrieval-Augmented Generation",
								"LLM agents",
								"API integration",
								"PostgreSQL",
								"pgvector",
								"Go",
								"TypeScript",
								"Python",
							],
						},
					],
				};
	// Approved catalogue strings only; preserve the script-boundary escaping.
	const jsonLdHtml = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
	// Only the namespaces the client components read cross the boundary; the rest
	// of the catalogue stays on the server (see i18n/client-messages.ts).
	const clientMessages = pickClientMessages(await getMessages());

	return (
		<html lang={locale} className={`${inter.variable} ${jetbrainsMono.variable}`}>
			<body>
				{/* Plausible CE, self-hosted, no cookies (same instance and script as the blog). The
				    script ignores localhost, so dev, CI and Lighthouse runs record nothing. */}
				<Script
					defer
					strategy="afterInteractive"
					data-domain={new URL(SITE_URL).hostname}
					src="https://plausible.home301server.com.br/js/script.outbound-links.tagged-events.js"
				/>
				<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml }} />
				<a
					href="#main-content"
					className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-bg focus:outline-none"
				>
					{t("skipToContent")}
				</a>
				<ClientIntlProvider locale={locale} messages={clientMessages}>
					<Header />
					<main id="main-content">{children}</main>
					<Footer />
				</ClientIntlProvider>
			</body>
		</html>
	);
}
