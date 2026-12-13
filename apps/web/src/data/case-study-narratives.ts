import data from "./case-study-narratives.json";

export interface CaseStudyCopy {
	mode: "replace" | "append";
	title: string;
	sections: { label: string; text: string }[];
	proofUrls: string[];
	articlePath: string | null;
	serviceAnchor: string;
}

const narratives = data.cases as Record<string, Record<string, CaseStudyCopy>>;

export function getCaseStudy(locale: string, slug: string): CaseStudyCopy | undefined {
	if (locale !== "en" && locale !== "pt") return undefined;
	return narratives[slug]?.[locale];
}
