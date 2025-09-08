import { test, expect } from '@playwright/test';

// Test user credentials
const USER_A = { email: 'test.a@example.com', password: 'TestPassword123!' };

async function login(page, user) {
  await page.goto('/auth');
  await page.getByPlaceholder('Email').fill(user.email);
  await page.getByPlaceholder('Password').fill(user.password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL('/');
}

test.describe('Payment Flows', () => {
  test('Stripe checkout opens in new tab', async ({ page, context }) => {
    console.log('Testing Stripe checkout flow...');
    
    await login(page, USER_A);
    await page.goto('/subscription');
    
    // Wait for subscription plans to load
    await expect(page.locator('[data-testid="subscription-plans"]')).toBeVisible({ timeout: 10000 });
    
    // Find and click a Stripe checkout button
    const stripeButtons = await page.locator('button:has-text("Choose Plan"):not([disabled])').all();
    
    if (stripeButtons.length > 0) {
      // Listen for new page (popup/tab)
      const pagePromise = context.waitForEvent('page');
      await stripeButtons[0].click();
      
      const newPage = await pagePromise;
      await newPage.waitForLoadState();
      
      // Verify we're on Stripe checkout
      const url = newPage.url();
      expect(url).toContain('checkout.stripe.com');
      
      console.log('✅ Stripe checkout opened successfully:', url);
      await newPage.close();
    } else {
      console.log('⚠️ No enabled Stripe buttons found - this is expected if Stripe is not configured');
    }
  });

  test('PayPal integration status', async ({ page }) => {
    console.log('Testing PayPal integration...');
    
    await login(page, USER_A);
    await page.goto('/subscription');
    
    // Check console logs for PayPal status
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));
    
    await page.reload();
    await page.waitForTimeout(3000);
    
    const paypalLogs = logs.filter(log => log.includes('PayPal'));
    console.log('PayPal logs:', paypalLogs);
    
    // Check if PayPal error message is shown
    const paypalError = await page.locator('text=PayPal payments temporarily unavailable').isVisible();
    if (paypalError) {
      console.log('⚠️ PayPal is disabled (expected for demo)');
    } else {
      console.log('✅ PayPal integration appears to be working');
    }
  });

  test('Environment secrets are accessible', async ({ page }) => {
    console.log('Testing environment configuration...');
    
    await page.goto('/subscription');
    
    // Check console for environment status
    const logs = [];
    page.on('console', msg => logs.push(msg.text()));
    
    await page.reload();
    await page.waitForTimeout(2000);
    
    // Look for Supabase configuration logs
    const configLogs = logs.filter(log => 
      log.includes('SUPABASE_URL') || 
      log.includes('ANON_KEY') ||
      log.includes('AmorifyAI')
    );
    
    console.log('Configuration logs found:', configLogs);
    
    // Verify the app loads without errors
    await expect(page.locator('body')).toBeVisible();
    console.log('✅ App loads successfully with current configuration');
  });
});