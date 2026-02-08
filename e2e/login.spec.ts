import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
    test('should show login page', async ({ page }) => {
        await page.goto('/login');
        await expect(page.locator('h1')).toContainText('AXEL');
        await expect(page.locator('text=Connexion')).toBeVisible();
    });

    test('should fail login with invalid credentials', async ({ page }) => {
        await page.goto('/login');
        await page.fill('#email', 'wrong@example.com');
        await page.fill('#password', 'wrongpass');
        await page.click('button[type="submit"]');

        // Check for toast error message
        // RTL and Sonner usually use roles or text
        await expect(page.getByText('Échec de la connexion')).toBeVisible();
    });
});
