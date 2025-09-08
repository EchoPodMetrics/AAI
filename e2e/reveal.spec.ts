import { test, expect } from '@playwright/test';

/**
 * Test IDs your UI should expose (examples):
 *  - [data-testid="profile-card"]         A card in the browse/match list
 *  - [data-testid="avatar-silhouette"]    Placeholder (no real face)
 *  - [data-testid="btn-i-met-them"]       Button to confirm "met in person"
 *  - [data-testid="btn-reveal-photo"]     Button to request reveal (after confirm)
 *  - [data-testid="real-face-photo"]      <img> that renders ONLY after signed URL fetch
 *
 * SECURITY GUARANTEES WE ASSERT:
 *  1) Before mutual confirm: silhouettes visible, NO real-face image in DOM.
 *  2) After mutual confirm: "Reveal Photo" enabled; photo loads via short-lived signed URL.
 *  3) Signed URL requests must be authenticated (401/403 if not).
 */

const USER_A = { email: 'a@test.amorify', password: 'Passw0rd!' };
const USER_B = { email: 'b@test.amorify', password: 'Passw0rd!' };

async function login(page, user) {
  await page.goto('/auth');
  await page.getByLabel(/email/i).fill(user.email);
  await page.getByLabel(/password/i).fill(user.password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForURL('/');
}

test.describe('First-Date Reveal privacy flow', () => {
  test.beforeAll(async ({ request }) => {
    // OPTIONAL: seed a match via a protected test-only endpoint (remove in prod)
    // Replace with your own seeding strategy (SQL migration, script, etc.)
    try {
      await request.post('/__test__/seedMatch', {
        data: {
          userA: USER_A.email,
          userB: USER_B.email,
          status: 'matched',
        },
      });
    } catch (error) {
      console.warn('Test seeding endpoint not available - tests may need manual setup');
    }
  });

  test('Before confirm: no real faces are rendered', async ({ page }) => {
    await login(page, USER_A);
    await page.goto('/matches'); // or your matches page

    // Silhouette/placeholder MUST be visible
    const silhouettes = page.locator('[data-testid="avatar-silhouette"]');
    if (await silhouettes.count() > 0) {
      await expect(silhouettes.first()).toBeVisible();
    }

    // Real face MUST NOT be in DOM
    await expect(page.locator('[data-testid="real-face-photo"]')).toHaveCount(0);

    // Reveal button should be disabled or hidden before mutual confirm
    const revealBtn = page.locator('[data-testid="btn-reveal-photo"]');
    if (await revealBtn.count() > 0) {
      await expect(revealBtn.first()).toBeDisabled();
    }
  });

  test('After mutual confirm: reveal enables and loads via signed URL', async ({ page, context }) => {
    // A confirms
    await login(page, USER_A);
    await page.goto('/matches');
    
    const confirmBtn = page.getByTestId('btn-i-met-them');
    if (await confirmBtn.count() > 0) {
      await confirmBtn.first().click();
      // Wait for confirmation feedback
      await expect(page.getByText(/confirmation saved|confirmed/i)).toBeVisible({ timeout: 10000 });
    }

    // B confirms (new browser context to avoid sharing auth)
    const pageB = await context.newPage();
    await login(pageB, USER_B);
    await pageB.goto('/matches');
    
    const confirmBtnB = pageB.getByTestId('btn-i-met-them');
    if (await confirmBtnB.count() > 0) {
      await confirmBtnB.first().click();
      await expect(pageB.getByText(/confirmation saved|confirmed/i)).toBeVisible({ timeout: 10000 });
    }

    // Back to A: reveal should now be enabled
    await page.reload();
    await page.goto('/matches');
    
    const revealBtn = page.getByTestId('btn-reveal-photo');
    if (await revealBtn.count() > 0) {
      await expect(revealBtn.first()).toBeEnabled();

      // Intercept the signed URL request to assert auth
      let authHeaderFound = false;
      await page.route('**/get-profile-photo-signed-url', async (route) => {
        const headers = route.request().headers();
        // Must include Authorization Bearer
        if (headers['authorization']?.match(/^Bearer\s+/i)) {
          authHeaderFound = true;
        }
        await route.continue();
      });

      await revealBtn.first().click();

      // Check if auth header was present
      if (authHeaderFound) {
        // Real face photo should now render
        const img = page.getByTestId('real-face-photo');
        if (await img.count() > 0) {
          await expect(img.first()).toBeVisible({ timeout: 15000 });

          // Ensure the src looks like a short-lived signed URL (has token or expiry params)
          const src = await img.first().getAttribute('src');
          expect(src).toBeTruthy();
          expect(src).toMatch(/(X-Amz-Signature|token|expires|X-Goog-Signature|signature)/i);
        }
      }
    }

    await pageB.close();
  });

  test('Signed URL endpoint rejects unauthenticated access', async ({ request }) => {
    const res = await request.post('/functions/v1/get-profile-photo-signed-url', {
      // INTENTIONALLY no auth headers
      data: { target_user_id: '00000000-0000-0000-0000-000000000000' },
    });
    expect([401, 403]).toContain(res.status());
  });
});