import { setRequestLocale } from "next-intl/server";
import { CaseFiles } from "@/components/home/case-files";
import { FleetCases } from "@/components/home/fleet-cases";
import { WorkIndex } from "@/components/home/work-index";
import { ContactCTA } from "@/components/sections/contact-cta";
import { OrganizationShowcase } from "@/components/sections/organization-showcase";
import { ProductProof } from "@/components/sections/product-proof";
import { ServicesLadder } from "@/components/sections/services-ladder";

// Experience first (the index of work), Persuade after (case files, services, the
// close). The layout already provides <main>; this page is a fragment of sections.
export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
	const { locale } = await params;
	setRequestLocale(locale);

	return (
		<>
			<WorkIndex />
			<CaseFiles />
			<FleetCases />
			{(locale === "en" || locale === "pt") && <ProductProof locale={locale} />}
			<OrganizationShowcase />
			<ServicesLadder />
			<ContactCTA />
		</>
	);
}
