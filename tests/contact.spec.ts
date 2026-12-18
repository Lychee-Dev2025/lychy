import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.use({ baseURL: "http://127.0.0.1:3001", reducedMotion: "reduce" });

test("Configured contact validates, prevents duplicates, handles failure and succeeds", async ({
  page,
}) => {
  let calls = 0;
  let succeed = false;
  let correctTopic = false;
  let finishSend: () => void;
  const pending = new Promise<void>((resolve) => {
    finishSend = resolve;
  });
  await page.route("https://api.web3forms.com/submit", async (route) => {
    calls++;
    correctTopic = !!route
      .request()
      .postData()
      ?.includes("Mobile App Development");
    await pending;
    await route.fulfill({
      status: succeed ? 200 : 500,
      json: { success: succeed },
    });
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Discuss App Development", exact: true })
    .click();
  const send = page.getByRole("button", { name: "Send inquiry", exact: true });
  await send.click();
  expect(calls).toBe(0);
  await expect(page.getByRole("combobox")).toHaveValue("App Development");
  await expect(page.getByRole("option", { name: "Other" })).toHaveCount(1);
  await page.getByLabel("Your name").fill("        ");
  await page.getByLabel("Email address").fill("visitor@example.com");
  await page
    .getByLabel("A little about your project")
    .fill("This is a mocked test inquiry, never delivered.");
  await send.click();
  expect(
    await page
      .getByLabel("Your name")
      .evaluate((field: HTMLInputElement) => field.validity.customError),
  ).toBe(true);
  await page.getByLabel("Your name").fill("Test Visitor");
  await page.locator(".honeypot").evaluate((field: HTMLInputElement) => {
    field.checked = true;
  });
  await send.click();
  expect(calls).toBe(0);
  await page.locator(".honeypot").evaluate((field: HTMLInputElement) => {
    field.checked = false;
  });
  await send.click();
  await expect(
    page.getByRole("button", { name: "Sending your inquiry…" }),
  ).toBeDisabled();
  await page
    .locator(".contact-form")
    .evaluate((form: HTMLFormElement) => form.requestSubmit());
  finishSend!();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(send).toBeFocused();
  expect(calls).toBe(1);
  expect(correctTopic).toBe(true);
  await expect(page.getByLabel("Your name")).toHaveValue("Test Visitor");
  succeed = true;
  await send.click();
  await expect(
    page.getByRole("heading", { name: "Message sent." }),
  ).toBeFocused();
  expect(calls).toBe(2);
  await page.getByRole("button", { name: "Send another message" }).click();
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(page.getByLabel("Your name")).toHaveValue("");
  await expect(page.getByRole("combobox")).toHaveValue("App Development");
  await page.getByLabel("Your name").fill("Second Visitor");
  await page.getByLabel("Email address").fill("visitor@example.com");
  await page.getByLabel("A little about your project").fill("A second test.");
  await send.click();
  await page.getByRole("button", { name: "Back to exploring" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(calls).toBe(3);
});

test("AI quick replies, retry, memory and deliberate pointer and keyboard clearing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  let online = false;
  let calls = 0;
  let finishReply: () => void;
  const pending = new Promise<void>((resolve) => {
    finishReply = resolve;
  });
  await page.route("**/api/chat", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({ json: { available: online } });
      return;
    }
    calls++;
    await pending;
    await route.fulfill({ json: { text: "Here is a test reply." } });
  });
  await page.goto("/");
  const launcher = page.getByRole("button", { name: "Open Lychy AI chat" });
  const suggestion = page.getByRole("button", {
    name: "How do I get started?",
  });
  const reply = page.getByText("Here is a test reply.");
  const clear = page.getByRole("button", { name: "Hold to clear chat" });
  await launcher.click();
  await expect(page.getByText("CURRENTLY UNAVAILABLE")).toBeVisible();
  await page.locator(".chat-faq summary").first().click();
  await expect(
    page.locator(".chat-faq").getByText(/We design and develop websites/),
  ).toBeVisible();
  expect(calls).toBe(0);
  online = true;
  await page.getByRole("button", { name: "Try again" }).click();
  await suggestion.click();
  await expect(page.getByText("Lychy AI is typing…")).toBeAttached();
  finishReply!();
  await expect(reply).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(launcher).toBeFocused();
  await launcher.click();
  await expect(reply).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).include("dialog").analyze()).violations,
  ).toEqual([]);
  for (const method of ["keyboard", "pointer"]) {
    await clear.click();
    await clear.press("Space");
    await expect(reply).toBeVisible();
    if (method === "keyboard") {
      await page.keyboard.down("Space");
      await expect(clear).toContainText("Release to clear");
      await page.keyboard.up("Space");
    } else {
      await clear.hover();
      await page.mouse.down();
      await expect(clear).toContainText("Release to clear");
      await page.mouse.up();
    }
    await expect(reply).toHaveCount(0);
    await expect(page.getByLabel("Your question")).toBeFocused();
    await expect(suggestion).toBeVisible();
    if (method === "keyboard") await suggestion.click();
  }
  expect(calls).toBe(2);
});
