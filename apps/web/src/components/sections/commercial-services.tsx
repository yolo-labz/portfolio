import services from "@/data/commercial-services.json";

const labels = {
	en: {
		details: "Deliverables, sequence and acceptance",
		deliverables: "What you receive",
		process: "How we work",
		acceptance: "Acceptance",
		pricing: "Pricing approach",
		evidence: "Relevant work",
		more: "Additional proof",
	},
	pt: {
		details: "Entregas, sequência e aceite",
		deliverables: "O que você recebe",
		process: "Como trabalhamos",
		acceptance: "Aceite",
		pricing: "Como o trabalho é orçado",
		evidence: "Trabalho relevante",
		more: "Evidência adicional",
	},
} as const;

export function CommercialServices({ locale }: { locale: "en" | "pt" }) {
	const content = services[locale];
	const t = labels[locale];
	return (
		<section
			id="services"
			aria-labelledby="services-heading"
			className="scroll-mt-14 border-t border-border px-6 py-20 sm:py-28"
		>
			<div className="mx-auto max-w-6xl">
				<h2
					id="services-heading"
					className="max-w-measure text-step-4 font-semibold leading-tight tracking-heading text-balance"
				>
					{content.title}
				</h2>
				<p className="mt-5 max-w-measure text-step-1 leading-body text-text-muted">
					{content.intro}
				</p>
				<div className="mt-10 border-t border-border">
					{content.offers.map((offer) => (
						<article
							id={offer.id}
							key={offer.id}
							className="scroll-mt-20 border-b border-border py-10 lg:grid lg:grid-cols-12 lg:gap-12"
						>
							<div className="lg:col-span-5">
								<h3 className="text-step-2 font-semibold leading-tight text-balance">
									{offer.title}
								</h3>
								<p className="mt-4 text-base leading-body text-text-muted">{offer.buyer}</p>
								<a
									href={offer.ctaUrl}
									className="mt-5 inline-flex min-h-11 items-center py-2 text-accent underline underline-offset-4 hover:text-accent-hover"
								>
									{offer.cta}
								</a>
							</div>
							<div className="mt-6 lg:col-span-7 lg:mt-0">
								<p className="text-base leading-body">{offer.problem}</p>
								<p className="mt-4 text-sm leading-body text-text-muted">
									<a
										href={offer.evidenceUrl}
										className="inline-flex min-h-11 items-center py-2 text-link underline underline-offset-4"
									>
										{offer.evidence}
									</a>
								</p>
								{"secondaryEvidenceUrl" in offer && (
									<a
										href={offer.secondaryEvidenceUrl}
										className="inline-flex min-h-11 items-center py-2 text-sm text-link underline underline-offset-4"
									>
										{t.more}
									</a>
								)}
								<details className="mt-5 border-t border-border pt-4">
									<summary className="min-h-11 cursor-pointer py-2 text-accent">
										{t.details}
									</summary>
									<dl className="mt-4 space-y-5">
										{(["deliverables", "process", "acceptance", "pricing"] as const).map((key) => (
											<div key={key}>
												<dt className="font-semibold">{t[key]}</dt>
												<dd className="mt-1 text-base leading-body text-text-muted">
													{offer[key]}
												</dd>
											</div>
										))}
									</dl>
								</details>
							</div>
						</article>
					))}
				</div>
			</div>
		</section>
	);
}
