import { expect, test, type Locator } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });

test("The first visit plays the intro and a reload goes straight to the hero", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-intro", "playing");
  await expect(page.getByRole("button", { name: "Skip intro" })).toBeVisible();
  await expect(page.locator(".studio-intro canvas")).toBeInViewport();
  await expect(html).toHaveAttribute("data-intro", "reveal");
  await expect(page.locator(".studio-intro")).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("lychy-intro"))).toBe(
    "seen",
  );

  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(html).toHaveAttribute("data-intro", "reveal", { timeout: 1000 });
  await expect(page.locator(".studio-intro")).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
});

test("Keyboard visitors can dismiss the opening and reach the skip link", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-intro", "playing");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Skip intro" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".studio-intro")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveAttribute("data-intro");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
});

test.describe("Touch navigation", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("Skip, open from the trigger, dismiss with Escape and follow an anchor", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-intro", "playing");
    await page.getByRole("button", { name: "Skip intro" }).tap();
    await expect(page.locator(".studio-intro")).toHaveCount(0);
    const trigger = page.locator(".menu-toggle");
    const menu = page.locator("#mobile-menu");
    await trigger.tap();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(menu.getByRole("link", { name: "Home" })).toBeFocused();
    await expect
      .poll(() =>
        menu.evaluate((panel) => {
          const button = document
            .querySelector('[aria-controls="mobile-menu"]')!
            .getBoundingClientRect();
          const rect = panel.getBoundingClientRect();
          const [x, y] = getComputedStyle(panel)
            .transformOrigin.split(" ")
            .map(parseFloat);
          return Math.hypot(
            rect.left + x - button.left - button.width / 2,
            rect.top + y - button.top - button.height / 2,
          );
        }),
      )
      .toBeLessThan(2);
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.tap();
    await menu.getByRole("link", { name: "Process" }).tap();
    await expect(page).toHaveURL(/#process$/);
    await expect(menu).toHaveCount(0);
    await expect(page.locator("#process h2")).toBeInViewport();
  });
});

test("The active navigation pill follows anchors and browser history", async ({
  page,
}) => {
  await page.goto("/#home");
  const links = page.locator(".desktop-links");
  const work = links.getByRole("link", { name: "Work" });
  await expect(page.locator(".studio-intro")).toHaveCount(0);
  for (const id of ["projects", "services"]) {
    const current = links.locator('a[href="#' + id + '"]');
    await current.click();
    await page.mouse.move(0, 0);
    await expect(current).toHaveAttribute("aria-current", "location");
    await expect(page.locator("header")).toHaveClass(/scrolled/);
    await expect(page.locator("#" + id + " h2")).toBeInViewport();
    await expect
      .poll(() =>
        current.evaluate((link) => {
          const pill = link
            .parentElement!.querySelector(".nav-glide")!
            .getBoundingClientRect();
          const active = link.getBoundingClientRect();
          return (
            Math.abs(pill.width - active.width) +
            Math.abs(pill.left - active.left)
          );
        }),
      )
      .toBeLessThan(3);
  }
  await page.goBack();
  await expect(page).toHaveURL(/#projects$/);
  await expect(work).toHaveAttribute("aria-current", "location");
});

test("Search handles empty results, keyboard navigation, projects and service anchors", async ({
  page,
}) => {
  await page.goto("/#home");
  const trigger = page.getByRole("button", { name: "Search website" });
  const search = page.getByRole("search");
  const input = search.getByRole("searchbox");
  await trigger.click();
  await expect(input).toBeFocused();
  await input.fill("nonexistent-project-742");
  await expect(search).toContainText("No matches");
  await expect(search.getByRole("link")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();

  await page.keyboard.press("Control+k");
  await expect(input).toBeFocused();
  await input.fill("FREIGHT live");
  await input.press("ArrowDown");
  await expect(
    search.getByRole("link", { name: /FreightPower/ }),
  ).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(input).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(search).toHaveCount(0);
  await expect(
    page.getByRole("dialog", { name: "FreightPower" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();

  await trigger.click();
  await input.fill("prototypes");
  await search.getByRole("link", { name: /UI\/UX Design/ }).click();
  await expect(page).toHaveURL(/#service-ui$/);
  await expect(page.locator("#service-ui h3")).toBeInViewport();
});

test("Motion settings persist, respect live system changes and can be restored", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const toggle = page.getByRole("switch", { name: "Motion effects" });
  const html = page.locator("html");
  await expect(page.locator(".studio-intro")).toHaveCount(0);
  await expect(html).toHaveAttribute("data-motion", "off");
  await expect(html).toHaveCSS("scroll-behavior", "auto");
  await expect(toggle).toBeDisabled();
  await expect(toggle).not.toBeChecked();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(toggle).toBeEnabled();
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(html).toHaveAttribute("data-motion", "off");
  await page.reload();
  await expect(toggle).not.toBeChecked();
  await expect(page.locator(".orb-glass canvas")).not.toHaveAttribute(
    "data-ready",
    "true",
  );
  await expect(page.locator(".orb-glass img")).toBeVisible();
  const action = page.locator(".hero-actions .primary");
  await action.hover({ position: { x: 25, y: 22 } });
  await expect(action).toHaveCSS("transform", "none");
  await toggle.press("Space");
  await expect(toggle).toBeChecked();
  await expect(html).toHaveAttribute("data-motion", "on");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(toggle).toBeDisabled();
  await expect(html).toHaveAttribute("data-motion", "off");
});

function translation(button: Locator) {
  return button.evaluate((el) => {
    const value = getComputedStyle(el).transform;
    return value === "none" ? 0 : Math.abs(new DOMMatrix(value).m41);
  });
}

test("Mouse movement attracts the primary action and tilts the project card, then both settle", async ({
  page,
}) => {
  await page.goto("/#home");
  const action = page.locator(".hero-actions .primary");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  await action.dispatchEvent("pointermove", {
    pointerType: "touch",
    clientX: 20,
    clientY: 20,
  });
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  expect(await translation(action)).toBeLessThan(0.1);
  await action.hover({ position: { x: 25, y: 22 } });
  await expect.poll(() => translation(action)).toBeGreaterThan(1);
  await page.mouse.move(0, 0);
  await expect.poll(() => translation(action)).toBeLessThan(0.1);

  const card = page.locator("article.portfolio-item").first();
  const tilted = () =>
    card.evaluate((el) => {
      const transform = getComputedStyle(el).transform;
      if (transform === "none") return false;
      const matrix = new DOMMatrix(transform);
      return Math.abs(matrix.m13) + Math.abs(matrix.m23) > 0.001;
    });
  await card.hover({ position: { x: 45, y: 65 } });
  await expect.poll(tilted).toBe(true);
  await page.mouse.move(0, 0);
  await expect.poll(tilted).toBe(false);
});

test("Saving and removing a project survives reloads without opening its dialog", async ({
  page,
}) => {
  await page.goto("/#projects");
  const item = page
    .locator("article.portfolio-item")
    .filter({ hasText: "Nova Prep" });
  const heart = item.locator("button.favorite");
  await expect(heart).toHaveAttribute("aria-pressed", "false");
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.reload();
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  const other = page
    .locator("article.portfolio-item")
    .filter({ hasText: "Al Mehdi Online School" })
    .locator("button.favorite");
  await other.click();
  await heart.press("Space");
  await expect(heart).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(other).toHaveAttribute("aria-pressed", "true");
  await expect(heart).toHaveAttribute("aria-pressed", "false");
});
