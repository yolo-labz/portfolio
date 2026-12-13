import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactCTA } from "@/components/sections/contact-cta";
import { ExperienceTimeline } from "@/components/sections/experience-timeline";
import { SkillsMatrix } from "@/components/sections/skills-matrix";
import { metadataForParams } from "@/lib/share";

export function generateMetadata({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<Metadata> {
	return metadataForParams(params, "/about", "About");
}

type ClaimStatus = "backed" | "unbacked-anonymized-pending";

// Structural rows: url + evidenceType + status stay in the page. The human-readable
// `claim` label is localized — pulled from the "About.claims" message array, indexed
// parallel to this map (keep the two in the same order).
interface ClaimEvidence {
	evidenceType: string;
	url: string;
	status: ClaimStatus;
}

const claimEvidenceMap: ClaimEvidence[] = [
	{
		evidenceType: "public-pr",
		url: "https://github.com/yolo-labz/quality-gates/pull/7",
		status: "backed",
	},
	{
		evidenceType: "public-commit",
		url: "https://github.com/yolo-labz/anthropic-throttle-proxy/commit/f64a47136675dd79440c7d1b5378672eeccd0791",
		status: "backed",
	},
	{
		evidenceType: "contribution-study",
		url: "https://portfolio.home301server.com.br/en/projects/event-driven-retail",
		status: "backed",
	},
	{
		evidenceType: "contribution-study",
		url: "https://portfolio.home301server.com.br/en/projects/multilingual-rag",
		status: "backed",
	},
	{
		evidenceType: "contribution-study",
		url: "https://portfolio.home301server.com.br/en/projects/compliance-tax-agent",
		status: "backed",
	},
	{
		evidenceType: "proof-of-concept-study",
		url: "https://portfolio.home301server.com.br/en/projects/legal-domain-rag",
		status: "backed",
	},
];

// Preserve the original Spanish evidence order until its localized claims are reviewed.
const spanishClaimEvidenceMap: ClaimEvidence[] = [
	{
		evidenceType: "public-repo",
		url: "https://github.com/yolo-labz/claude-classroom-submit",
		status: "backed",
	},
	{
		evidenceType: "public-repo",
		url: "https://github.com/yolo-labz/claude-mac-chrome",
		status: "backed",
	},
	{
		evidenceType: "public-repo",
		url: "https://github.com/yolo-labz/linkedin-chrome-copilot",
		status: "backed",
	},
	{
		evidenceType: "public-repo",
		url: "https://github.com/yolo-labz/wa",
		status: "backed",
	},
	{
		evidenceType: "public-repo",
		url: "https://github.com/yolo-labz/kokoro-speakd",
		status: "backed",
	},
	{
		evidenceType: "public-repo",
		url: "https://github.com/yolo-labz/fand",
		status: "backed",
	},
	{
		evidenceType: "anonymized-writeup",
		url: "https://blog.home301server.com.br/tags/nixos/",
		status: "unbacked-anonymized-pending",
	},
	{
		evidenceType: "anonymized-writeup",
		url: "https://blog.home301server.com.br/posts/2026-04-26-compliance-grade-rag-tier1-banking",
		status: "unbacked-anonymized-pending",
	},
	{
		evidenceType: "anonymized-writeup",
		url: "https://blog.home301server.com.br/posts/2026-05-17-event-driven-retail-bff-broker-dispatcher",
		status: "unbacked-anonymized-pending",
	},
	{
		evidenceType: "anonymized-writeup",
		url: "https://blog.home301server.com.br/posts/2026-05-31-aws-bedrock-lambda-legal-rag",
		status: "unbacked-anonymized-pending",
	},
	{
		evidenceType: "anonymized-writeup",
		url: "https://blog.home301server.com.br/posts/2026-06-14-multilingual-edu-chatbot",
		status: "unbacked-anonymized-pending",
	},
	{
		evidenceType: "anonymized-writeup",
		url: "https://blog.home301server.com.br/",
		status: "unbacked-anonymized-pending",
	},
	{
		evidenceType: "public-repo",
		url: "https://github.com/yolo-labz/deps-train",
		status: "backed",
	},
	{
		evidenceType: "blog-post",
		url: "https://blog.home301server.com.br/posts/2026-05-13-slsa-sigstore-solo-dev-supply-chain",
		status: "backed",
	},
	{
		evidenceType: "blog-post",
		url: "https://blog.home301server.com.br/posts/2026-07-11-git-rulesets-hooks-defense-in-depth",
		status: "backed",
	},
	{
		evidenceType: "blog-post",
		url: "https://blog.home301server.com.br/posts/2026-05-14-nixos-fleet-multi-agent-worktree-guards",
		status: "backed",
	},
];

function statusPill(status: ClaimStatus, labels: { backed: string; pending: string }) {
	if (status === "backed") {
		return (
			<span className="inline-flex items-center text-xs font-medium text-accent">
				{labels.backed}
			</span>
		);
	}
	return (
		<span className="inline-flex items-center text-xs font-medium text-warn">{labels.pending}</span>
	);
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
	const { locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("About");

	const localizedClaimEvidenceMap = locale === "es" ? spanishClaimEvidenceMap : claimEvidenceMap;

	// Localized claim labels follow the selected evidence map in the same order.
	const claims = t.raw("claims") as string[];
	const statusLabels = { backed: t("statusBacked"), pending: t("statusPending") };

	return (
		<>
			<section className="mx-auto w-full max-w-6xl px-6 pt-24 pb-20 sm:pt-28">
				<header className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
					<h1 className="text-step-5 leading-[1.1] font-semibold tracking-display text-balance lg:col-span-7">
						{t("category")}
					</h1>
					{/* One paragraph only: at 1280 the H1 sets three lines, so a second
					    paragraph here left ~370 px of dead column under it. The proof
					    paragraph now opens the claim section, where it belongs. */}
					<p className="max-w-measure text-step-1 leading-body text-text lg:col-span-5 lg:pt-2">
						{t("diagnostic")}
					</p>
				</header>

				<div className="mt-16 space-y-6">
					<div className="grid gap-6 lg:grid-cols-12 lg:gap-12">
						<div className="lg:col-span-5">
							<h2 className="text-step-3 font-semibold tracking-heading">
								{t("claimEvidenceHeading")}
							</h2>
							<p className="mt-2 max-w-measure text-sm text-text-muted">
								{t("claimEvidenceIntro")}
							</p>
						</div>
						<p className="max-w-measure text-base leading-body text-text-muted lg:col-span-6 lg:col-start-7">
							{t("summary")}
						</p>
					</div>

					<div className="border-y border-border">
						<div className="overflow-x-auto">
							<table className="w-full border-collapse text-left text-sm">
								<thead className="border-b border-border text-xs text-text-muted">
									<tr>
										<th scope="col" className="py-3 pr-5">
											{t("tableHeaderClaim")}
										</th>
										<th scope="col" className="py-3 pr-5">
											{t("tableHeaderEvidence")}
										</th>
										<th scope="col" className="py-3 pr-5">
											{t("tableHeaderStatus")}
										</th>
									</tr>
								</thead>
								<tbody>
									{localizedClaimEvidenceMap.map((row, i) => (
										<tr
											key={row.url + claims[i]}
											className="border-b border-border align-top last:border-b-0"
										>
											<td className="py-4 pr-5 text-text">{claims[i]}</td>
											<td className="py-4 pr-5">
												{row.status === "backed" ? (
													<a
														href={row.url}
														target="_blank"
														rel="noopener noreferrer"
														className="inline-flex min-h-11 items-center break-all font-mono text-xs text-link underline underline-offset-4"
													>
														{row.url.replace(/^https?:\/\//, "")}
													</a>
												) : (
													<span className="font-mono text-xs text-text-muted">
														{t("evidenceAnonymized")}
													</span>
												)}
												<div className="mt-1 font-mono text-xs uppercase tracking-wide text-text-muted">
													{row.evidenceType}
												</div>
											</td>
											<td className="py-4 pr-5">{statusPill(row.status, statusLabels)}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				</div>

				<ExperienceTimeline />
				<SkillsMatrix />
			</section>
			<ContactCTA />
		</>
	);
}
