import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { getCaseStudy } from "@/data/case-study-narratives";
import { projects } from "@/data/projects";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
	return projects.map((p) => ({ slug: p.slug }));
}

export default async function ProjectOGImage({
	params,
}: {
	params: Promise<{ locale: string; slug: string }>;
}) {
	const { locale, slug } = await params;
	const project = projects.find((p) => p.slug === slug);
	const t = await getTranslations({ locale, namespace: "Projects" });
	const narrative = getCaseStudy(locale, slug);
	const replacement = narrative?.mode === "replace" ? narrative : undefined;
	const tagline = replacement?.sections[0]?.text ?? (project ? t(`${slug}.tagline`) : "");

	return new ImageResponse(
		<div
			style={{
				background: "#1e1e2e",
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
				justifyContent: "flex-end",
				padding: "60px 80px",
				borderLeft: "10px solid #00c77a",
			}}
		>
			<div style={{ display: "flex", flexDirection: "column" }}>
				<div
					style={{
						fontSize: 52,
						fontWeight: 700,
						color: "#cdd6f4",
						lineHeight: 1.2,
					}}
				>
					{replacement?.title ?? project?.title ?? "Project"}
				</div>
				<div
					style={{
						fontSize: 24,
						color: "#a6adc8",
						marginTop: 16,
						lineHeight: 1.4,
					}}
				>
					{tagline}
				</div>
				<div
					style={{
						fontSize: 18,
						color: "#00c77a",
						marginTop: 24,
					}}
				>
					pedrobalbino.dev
				</div>
			</div>
		</div>,
		{ ...size },
	);
}
