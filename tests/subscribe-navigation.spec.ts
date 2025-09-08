import { test, expect } from '@playwright/test';

test("Subscribe navigates to /subscription", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Subscribe" }).click();
  await expect(page).toHaveURL(/\/subscription$/);
  await expect(page.getByRole("heading", { name: "Subscriptions" })).toBeVisible();
});