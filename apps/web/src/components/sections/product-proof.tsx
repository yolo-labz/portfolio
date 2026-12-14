import english from "../../../messages/product-proof/en.json";
import portuguese from "../../../messages/product-proof/pt.json";

export function ProductProof({ locale }: { locale: string }) {
	if (locale !== "en" && locale !== "pt") return null;

	const copy = locale === "pt" ? portuguese : english;

	return (
		<section
			id="product-proof"
			aria-labelledby="product-proof-heading"
			className="border-t border-border px-6 py-20 sm:py-28"
		>
			<div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12 lg:gap-12">
				<h2
					id="product-proof-heading"
					className="text-step-4 leading-tight font-semibold tracking-heading text-balance lg:col-span-5"
				>
					{copy.title}
				</h2>
				<div className="min-w-0 space-y-6 lg:col-span-7">
					{copy.paragraphs.map((paragraph) => (
						<p key={paragraph} className="max-w-measure text-base leading-body text-text-muted">
							{paragraph}
						</p>
					))}
					<div className="space-y-2">
						{copy.proofs.map((proof) => (
							<p key={proof.href} className="max-w-measure text-base leading-body text-text-muted">
								{proof.lead}
								<a
									href={proof.href}
									className="inline-block min-h-11 max-w-full break-all py-2 text-link underline underline-offset-4"
								>
									{proof.href}
								</a>
								.
							</p>
						))}
					</div>
				</div>
			</div>
		</section>
	);
}
