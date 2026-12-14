import { createHash } from "node:crypto";
import { expect, test } from "@playwright/test";

for (const [locale, category] of [
	["en", "Backend and AI engineering"],
	["pt", "Engenharia de backend e IA"],
] as const) {
	test(`${locale} keeps approved positioning and distinct contact paths`, async ({
		page,
		request,
	}) => {
		await page.goto(`/${locale}`);
		await expect(page).toHaveTitle(`Pedro Balbino | ${category}`);
		await expect(
			page.locator('head meta[property="og:image"], head meta[name="twitter:image"]'),
		).toHaveCount(0);
		await expect(page.locator('head meta[name="twitter:card"]')).toHaveAttribute(
			"content",
			"summary",
		);
		const graph = await page
			.locator('script[type="application/ld+json"]')
			.evaluateAll((elements) =>
				elements.flatMap((element) => JSON.parse(element.textContent || "{}")["@graph"] || []),
			);
		expect(graph.find((entity) => entity["@type"] === "Person")?.jobTitle).toBe(category);
		for (const location of ["hero", "contact"]) {
			const paths = page.locator(`[data-contact-paths="${location}"]`);
			for (const kind of ["role", "project"]) {
				const href = await paths.locator(`a[data-inquiry-kind="${kind}"]`).getAttribute("href");
				expect(href).toBeTruthy();
				const target = new URL(href || "");
				expect(target.protocol).toBe("mailto:");
				expect(target.pathname).toBe("pedrobalbino@proton.me");
				expect(target.searchParams.get("subject")?.startsWith(`[${kind}]`)).toBe(true);
				expect(target.searchParams.get("body")).toContain("\n");
				expect(target.searchParams.get("body")).toContain(
					`Source: ${new URL(page.url()).origin}/${locale}`,
				);
				expect(target.searchParams.get("body")).not.toContain("\\n");
			}
		}
		for (const [file, hash] of [
			[
				"Pedro-Balbino-Backend-2026-12-13.pdf",
				"a6212aa60b1066a922ec5de24d464d1fcff704759633a73d41cba645a7943198",
			],
			[
				"Pedro-Balbino-Applied-AI-2026-12-13.pdf",
				"03a225305086adee95260219634e1290832a11732ba4a236840305cc6b8652fd",
			],
		]) {
			await expect(page.locator(`#contact a[href="/cv/${file}"]`)).toHaveCount(1);
			const response = await request.get(`/cv/${file}`);
			expect(response.status()).toBe(200);
			expect(response.headers()["content-type"]).toContain("application/pdf");
			expect(
				createHash("sha256")
					.update(await response.body())
					.digest("hex"),
			).toBe(hash);
		}
	});
}
test("Spanish retains its existing content and sharing metadata", async ({ page }) => {
	await page.goto("/es");
	await expect(page).toHaveTitle("Pedro Balbino | Compliance-Grade AI Architect");
	await expect(page.locator("[data-contact-paths]")).toHaveCount(0);
	await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute(
		"content",
		/\/opengraph-image.png$/,
	);
});
