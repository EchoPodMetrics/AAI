import { test, expect } from '@playwright/test';

test('Subscribe navigates', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('nav-subscribe').click();
  await expect(page).toHaveURL(/\/subscription$/);
  await expect(page.getByRole('heading', { name: /subscription/i })).toBeVisible();
});

test('Persona navigates', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('nav-persona').click();
  await expect(page).toHaveURL(/\/persona$/);
  await expect(page.getByRole('heading', { name: /persona/i })).toBeVisible();
});

test('Profile Assistance navigates', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('nav-profile-assistance').click();
  await expect(page).toHaveURL(/\/profile-assistance$/);
  await expect(page.getByRole('heading', { name: /profile assistance/i })).toBeVisible();
});

test('Discover navigates', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('nav-discover').click();
  await expect(page).toHaveURL(/\/discover$/);
  await expect(page.getByRole('heading', { name: /discover/i })).toBeVisible();
});

test('Messages navigates', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('nav-messages').click();
  await expect(page).toHaveURL(/\/messages$/);
  await expect(page.getByRole('heading', { name: /messages/i })).toBeVisible();
});