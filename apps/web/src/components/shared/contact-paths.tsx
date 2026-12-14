"use client";

import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { contactEvent } from "@/lib/analytics";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/constants";

const copy = {
	en: {
		role: "Discuss an engineering role",
		project: "Discuss a project with my company",
		backend: "Backend CV (English)",
		ai: "Applied AI CV (English)",
		location: "Recife, Brazil · America/Recife (UTC-03:00)",
		roleSubject: "[role] Engineering role",
		projectSubject: "[project] Project inquiry",
		roleBody:
			"Company:\nRole and responsibilities:\nLocation / work arrangement:\nEngagement type:\nCompensation range:\nRelevant link:\n",
		projectBody:
			"Company:\nProblem and current system:\nExpected result:\nTarget date:\nBudget range:\nRelevant link:\n",
	},
	pt: {
		role: "Conversar sobre uma vaga de engenharia",
		project: "Conversar sobre um projeto com minha empresa",
		backend: "Currículo backend (inglês)",
		ai: "Currículo de IA aplicada (inglês)",
		location: "Recife, Brasil · America/Recife (UTC-03:00)",
		roleSubject: "[role] Vaga de engenharia",
		projectSubject: "[project] Consulta sobre projeto",
		roleBody:
			"Empresa:\nVaga e responsabilidades:\nLocal / modelo de trabalho:\nTipo de contratação:\nFaixa de remuneração:\nLink relevante:\n",
		projectBody:
			"Empresa:\nProblema e sistema atual:\nResultado esperado:\nPrazo desejado:\nFaixa de orçamento:\nLink relevante:\n",
	},
} as const;

export function ContactPaths({ compact = false }: { compact?: boolean }) {
	const locale = useLocale();
	const pathname = usePathname();
	if (locale !== "en" && locale !== "pt") return null;
	const t = copy[locale];
	const source = new URL(pathname || `/${locale}`, SITE_URL).href;
	const mail = (subject: string, body: string) =>
		`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`${body}\nSource: ${source}\n`)}`;
	return (
		<div className={compact ? "mt-3" : "mt-6"} data-contact-paths={compact ? "hero" : "contact"}>
			<div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
				<a
					href={mail(t.roleSubject, t.roleBody)}
					data-inquiry-kind="role"
					className={`${contactEvent(compact ? "hero-role" : "contact-role", "email")} inline-flex min-h-11 items-center py-2 text-accent underline underline-offset-4 hover:text-accent-hover`}
				>
					{t.role}
				</a>
				<a
					href={mail(t.projectSubject, t.projectBody)}
					data-inquiry-kind="project"
					className={`${contactEvent(compact ? "hero-project" : "contact-project", "email")} inline-flex min-h-11 items-center py-2 text-accent underline underline-offset-4 hover:text-accent-hover`}
				>
					{t.project}
				</a>
			</div>
			{!compact && (
				<>
					<p className="mt-4 text-sm text-text-muted">{t.location}</p>
					<div className="mt-2 flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
						<a
							href="/cv/Pedro-Balbino-Backend-2026-12-13.pdf"
							className="inline-flex min-h-11 items-center py-2 text-link underline underline-offset-4"
						>
							{t.backend}
						</a>
						<a
							href="/cv/Pedro-Balbino-Applied-AI-2026-12-13.pdf"
							className="inline-flex min-h-11 items-center py-2 text-link underline underline-offset-4"
						>
							{t.ai}
						</a>
					</div>
				</>
			)}
		</div>
	);
}
