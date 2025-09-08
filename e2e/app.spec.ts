import { test, expect } from '@playwright/test';

test('Subscription page shows at least three plans even if price IDs missing', async ({ page }) => {
  await page.goto('/subscription');
  await expect(page.getByRole('heading', { name: /subscription/i })).toBeVisible();
  await expect(page.getByText(/free/i)).toBeVisible();
  await expect(page.getByText(/plus/i)).toBeVisible();
  await expect(page.getByText(/pro/i)).toBeVisible();
});

test('Persona page shows personas or a sign-in prompt', async ({ page }) => {
  await page.goto('/persona');
  await expect(page.getByRole('heading', { name: /persona/i })).toBeVisible();
  const hasPersonas = await page.getByText(/warm|witty|deep/i).count();
  const needsLogin = await page.getByText(/sign in|log in/i).count();
  expect(hasPersonas > 0 || needsLogin > 0).toBeTruthy();
});