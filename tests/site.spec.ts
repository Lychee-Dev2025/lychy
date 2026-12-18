import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const width of [320, 360, 375, 390, 430, 768, 1024, 1440, 1920]) {
  test(`Layout, images, and repeated scrolling at ${width}px`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    for (let repeat = 0; repeat < 2; repeat++) {
      for (const id of [
        "projects",
        "services",
        "process",
        "about",
        "testimonials",
        "contact",
        "home",
      ]) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        await expect(page.locator(`#${id}`)).toBeVisible();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= window.innerWidth,
          ),
        ).toBe(true);
      }
    }
    await page.evaluate(async () => {
      await Promise.all(
        Array.from(document.images).map((image) =>
          image.decode().catch(() => null),
        ),
      );
    });
    expect(
      await page
        .locator("img")
        .evaluateAll((images) =>
          images.every(
            (image) =>
              image instanceof HTMLImageElement &&
              image.complete &&
              image.naturalWidth > 0,
          ),
        ),
    ).toBe(true);
    expect(errors).toEqual([]);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.locator(".studio-intro")).toHaveCount(0);
    await page.waitForTimeout(900);
    if ([390, 1440].includes(width))
      await page.screenshot({
        path: `docs/screenshots/home-${width}.png`,
        fullPage: true,
      });
  });
}
test("Portfolio filters, all six projects, navigation, focus restoration", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Websites", exact: true }).click();
  await expect(page.locator("#projects .project-card")).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Karak Chai", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "SaaS platforms", exact: true })
    .click();
  await expect(page.locator("#projects .project-card")).toHaveCount(2);
  await page.getByRole("button", { name: "Mobile apps", exact: true }).click();
  await expect(page.locator("#projects .project-card")).toHaveCount(3);
  const all = page.getByRole("button", { name: "Explore all 6 projects" });
  await all.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator(".project-card")).toHaveCount(6);
  await dialog
    .getByRole("button", {
      name: "Al Mehdi Online School",
      exact: true,
    })
    .click();
  await expect(
    dialog.getByRole("heading", { name: "Al Mehdi Online School" }),
  ).toBeVisible();
  await page.screenshot({ path: "docs/screenshots/project-dialog.png" });
  for (let i = 0; i < 6; i++) {
    await expect(dialog.locator('a[target="_blank"]')).toHaveAttribute(
      "href",
      /^https:\/\/www.behance.net\//,
    );
    await dialog.getByRole("button", { name: "Next", exact: true }).click();
  }
  await dialog.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(
    dialog.getByRole("heading", { name: "Karak Chai" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(all).toBeFocused();
});
test("Mobile navigation, services, contact fallback and keyboard dialog containment", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await page
    .locator("#mobile-menu")
    .getByRole("link", { name: "Services" })
    .click();
  await expect(page.locator("#mobile-menu")).toHaveCount(0);
  for (const service of [
    "App Development",
    "Web Development",
    "UI/UX Design",
    "Graphic Design",
    "Maintenance",
    "SEO Strategy",
  ]) {
    const opener = page.getByRole("button", {
      name: `Discuss ${service}`,
      exact: true,
    });
    await opener.click();
    await expect(page.getByRole("combobox")).toHaveValue(service);
    if (service === "App Development")
      await page.screenshot({ path: "docs/screenshots/contact-mobile.png" });
    await expect(
      page.getByRole("link", { name: "hello@lychy.dev", exact: true }).last(),
    ).toBeVisible();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(() => !!document.activeElement?.closest("dialog")),
      ).toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(opener).toBeFocused();
  }
});
test("AI unavailable, successful response, failed request and contact alternative", async ({
  page,
}) => {
  await page.route("**/api/chat", (route) =>
    route.fulfill({ json: { available: false } }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Open Lychy AI chat" }).click();
  await expect(
    page.getByText("CURRENTLY UNAVAILABLE", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Contact Lychy", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Let’s build something great." }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  let fail = false;
  await page.route("**/api/chat", (route) =>
    route.fulfill({
      status: fail ? 503 : 200,
      json:
        route.request().method() === "GET"
          ? { available: true }
          : fail
            ? { error: "Unavailable" }
            : { text: "Test fixture response." },
    }),
  );
  await page.getByRole("button", { name: "Open Lychy AI chat" }).click();
  await page
    .getByRole("textbox", { name: "Your question" })
    .fill("What services do you offer?");
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(page.getByText("Test fixture response.")).toBeVisible();
  fail = true;
  await page
    .getByRole("textbox", { name: "Your question" })
    .fill("And pricing?");
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Your question" }),
  ).toHaveValue("And pricing?");
});
test("Testimonials and reduced-motion content", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const name of [
    "Hasnain Ali",
    "Muhammad Qais Abbas",
    "Wajid Ahmed",
    "Laiba Ahmar",
  ]) {
    await expect(page.locator(".author")).toContainText(name);
    await page.getByRole("button", { name: "Next testimonial" }).click();
  }
  await page.getByRole("button", { name: "Previous testimonial" }).click();
  await expect(page.locator(".author")).toContainText("Laiba Ahmar");
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    ),
  ).toBe("auto");
  await expect(page.locator(".stat").first()).toContainText("25");
  expect(errors).toEqual([]);
});
test("Accessibility: page and contact dialog", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".hero-art")).toHaveCSS("opacity", "1");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  for (const id of ["services", "about", "testimonials", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    expect(
      (await new AxeBuilder({ page }).include(`#${id}`).analyze()).violations,
    ).toEqual([]);
  }
  await page
    .getByRole("button", { name: "Start a Project", exact: true })
    .click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test.describe("Prerendered fallback", () => {
  test.use({ javaScriptEnabled: false });
  test("Content and email remain accessible without JavaScript", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator(".heading-line > span").first()).toHaveCSS(
      "transform",
      "none",
    );
    await page.locator("#services").scrollIntoViewIfNeeded();
    await expect(
      page.getByRole("heading", { name: "Web Development", exact: true }),
    ).toBeVisible();
    await expect(
      page.locator('footer a[href="mailto:hello@lychy.dev"]'),
    ).toHaveAttribute("href", "mailto:hello@lychy.dev");
  });
});
