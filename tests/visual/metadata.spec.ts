import { expect, test } from "@playwright/test";

const locales = ["en", "pt", "es"] as const;
const paths = ["", "/about", "/thesis", "/projects/wa"] as const;

for (const path of paths) {
	for (const locale of locales) {
		test(`${locale}${path || "/"} metadata keeps the page in every language`, async ({ page }) => {
			const response = await page.goto(`/${locale}${path}`);
			expect(response?.status()).toBe(200);

			const origin = new URL(page.url()).origin;
			await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute(
				"href",
				`${origin}/${locale}${path}`,
			);
			await expect(page.locator('head link[rel="alternate"][hreflang]')).toHaveCount(4);

			for (const language of locales) {
				await expect(
					page.locator(`head link[rel="alternate"][hreflang="${language}"]`),
				).toHaveAttribute("href", `${origin}/${language}${path}`);
			}
			await expect(
				page.locator('head link[rel="alternate"][hreflang="x-default"]'),
			).toHaveAttribute("href", `${origin}/en${path}`);
			await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute(
				"content",
				`${origin}/${locale}${path}`,
			);
		});
	}
}
