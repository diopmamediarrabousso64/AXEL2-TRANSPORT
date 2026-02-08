import { test, expect } from '@playwright/test';

test.describe('Ride Booking Flow', () => {
    test('client should book a ride', async ({ page }) => {
        // 1. Login as Client
        await page.goto('/login');
        await page.click('button:has-text("Client")');
        await page.click('button:has-text("client.test.1769088708375@example.com")'); // Quick login
        await page.click('button[type="submit"]');

        // 2. Wait for Dashboard to load
        await expect(page).toHaveURL(/.*role=client/);
        await expect(page.locator('text=Tableau de Bord Client')).toBeVisible();

        // 3. Open Booking Dialog
        // Use role and name to be more robust
        await page.click('button:has-text("Commander une course")');

        // 4. Fill booking details
        await page.fill('input[placeholder="D\'où partez-vous ?"]', 'Plateau, Dakar');
        await page.fill('input[placeholder="Où allez-vous ?"]', 'Medina, Dakar');

        // Select VTC
        await page.click('text=VTC AXEL');

        // 5. Confirm Booking
        await page.click('button:has-text("Confirmer la commande")');

        // 6. Check for success notification and active ride
        await expect(page.locator('text=Course créée avec succès')).toBeVisible();
        await expect(page.locator('text=Course en cours')).toBeVisible();
        await expect(page.locator('text=Plateau, Dakar')).toBeVisible();
    });
});
