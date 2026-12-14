import type { CaseStudyCopy } from "@/data/case-study-narratives";

function InlineCode({ text }: { text: string }) {
	return text.split(/(`[^`]+`)/g).map((part) =>
		part.startsWith("`") ? (
			<code key={part} className="break-words font-mono text-[0.9em]">
				{part.slice(1, -1)}
			</code>
		) : (
			part
		),
	);
}

export function CaseStudyNarrative({
	narrative,
	locale,
}: {
	narrative: CaseStudyCopy;
	locale: string;
}) {
	const appended = narrative.mode === "append";
	const Heading = appended ? "h3" : "h2";
	const sections = appended ? narrative.sections : narrative.sections.slice(1);
	return (
		<div className="space-y-10" data-case-study-narrative={narrative.mode}>
			{appended && (
				<h2 className="text-step-2 font-semibold tracking-[-0.01em]">{narrative.title}</h2>
			)}
			{sections.map((section) => (
				<section key={section.label} className="max-w-measure">
					<Heading className="text-step-2 font-semibold tracking-[-0.01em]">
						{section.label}
					</Heading>
					<p className="mt-4 leading-body text-text-muted">
						<InlineCode text={section.text} />
					</p>
				</section>
			))}
			{(narrative.proofUrls.length > 0 || narrative.articlePath) && (
				<nav
					aria-label={locale === "pt" ? "Código e referências" : "Code and references"}
					className="flex flex-col items-start gap-3 border-t border-border pt-6"
				>
					{narrative.proofUrls.map((url) => (
						<a
							key={url}
							href={url}
							className="min-h-11 break-all text-link underline underline-offset-4"
						>
							{url}
						</a>
					))}
					{narrative.articlePath && (
						<a
							href={`https://blog.home301server.com.br${narrative.articlePath}`}
							className="min-h-11 text-link underline underline-offset-4"
						>
							{locale === "pt" ? "Ler a análise técnica" : "Read the engineering article"}
						</a>
					)}
				</nav>
			)}
			<a
				href={`/${locale}${narrative.serviceAnchor}`}
				className="inline-flex min-h-11 items-center text-accent underline underline-offset-4"
			>
				{locale === "pt"
					? "Ver escopo e processo de contratação"
					: "See engagement scope and process"}
			</a>
		</div>
	);
}
