import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("Original logo and favicon stay byte-identical", async ({ page }) => {
  await page.goto("/#home");
  const original = await readFile("components/assets/logos/newlychy.png");
  const url = await page.locator("link[rel=icon]").getAttribute("href");
  expect(url).toBe("/lychy-logo.png");
  expect((await page.request.get(url!)).status()).toBe(200);
  expect(await (await page.request.get(url!)).body()).toEqual(original);
  for (const image of await page.locator(".logo img").all())
    await expect(image).toHaveAttribute("src", url!);
});

test("The interactive sphere wakes on mouse movement and can stop and restart", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/#home");
  const canvas = page.locator(".orb-glass canvas");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  await page.mouse.move(1003, 276);
  await expect(canvas).toHaveAttribute("data-ready", "true", {
    timeout: 10000,
  });
  const toggle = page.getByRole("switch");
  await toggle.click();
  await expect(canvas).not.toHaveAttribute("data-ready", "true");
  await expect(page.locator(".orb-glass img")).toBeVisible();
  await toggle.click();
  await page.mouse.move(993, 365);
  await expect(canvas).toHaveAttribute("data-ready", "true", {
    timeout: 10000,
  });
  expect(errors).toEqual([]);
});

test("No WebGL still shows the sphere. Loading project images preserve geometry", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "WebGL2RenderingContext", {
      value: undefined,
    }),
  );
  let release!: () => void;
  const ready = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/images/almehdi2-*.webp", async (route) => {
    await ready;
    await route.continue();
  });
  await page.goto("/#home", { waitUntil: "domcontentloaded" });
  await page.mouse.move(994, 291);
  const poster = page.locator(".orb-glass img");
  await poster.evaluate(async (image) => {
    await (image as HTMLImageElement).decode();
  });
  await expect(poster).toBeVisible();
  await expect(page.locator(".orb-glass canvas")).not.toHaveAttribute(
    "data-ready",
    "true",
  );
  const image = page.locator(".image-1").first();
  await image.scrollIntoViewIfNeeded();
  await expect(image.locator("img")).toHaveCSS("opacity", "0");
  const before = await image.boundingBox();
  release();
  await expect(image.locator("img")).toHaveCSS("opacity", "1");
  const after = await image.boundingBox();
  expect(before!.height).toEqual(after!.height);
  expect(before!.width).toEqual(after!.width);
});
