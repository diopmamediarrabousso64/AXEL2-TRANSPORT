import { test, expect } from '@playwright/test';

test.describe('Full Ride Lifecycle and Driver Actions', () => {
    test.beforeEach(async ({ page }) => {
        page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
        page.on('pageerror', err => console.error('BROWSER ERROR:', err.message));
        page.on('response', response => {
            if (response.url().includes('/api/rides') && response.status() >= 400) {
                console.log(`API ERROR: ${response.status()} ${response.url()}`);
            }
        });
    });

    test('should complete a ride from booking to completion', async ({ page }) => {
        console.log('Navigating to login...');
        await page.goto('/login');

        console.log('Client logging in...');
        await page.fill('input[type="email"]', 'client.test@axel.sn');
        await page.fill('input[type="password"]', 'Client1234');
        await page.click('button[type="submit"]');

        console.log('Waiting for redirect to dashboard...');
        await page.waitForURL(/.*role=client/, { timeout: 20000 });

        console.log('Client booking ride...');
        await expect(page.locator('text=Réserver une Course')).toBeVisible();
        await page.fill('input[placeholder="Destination"]', 'Mermoz, Dakar');
        // Select VTC AXEL
        await page.click('button:has-text("VTC AXEL")');
        // Reserve
        await page.click('button:has-text("Réserver un chauffeur")');

        console.log('Waiting for "Course en Cours" on client side...');
        await expect(page.locator('text=Course en Cours')).toBeVisible({ timeout: 15000 });

        console.log('Switching to Driver role...');
        // We go to the root with role=driver to force the driver view
        await page.goto('/?role=driver');
        await expect(page.locator('text=Chauffeur')).toBeVisible();

        console.log('Waiting for pending ride to appear...');
        // Wait for the pending rides card or the Accepter button
        // The driver view should poll for pending rides
        const acceptButton = page.locator('button:has-text("Accepter")');
        await expect(acceptButton).toBeVisible({ timeout: 30000 });

        console.log('Accepting ride...');
        await acceptButton.click();

        console.log('Waiting for active ride card...');
        await expect(page.locator('text=Course en Cours')).toBeVisible({ timeout: 15000 });

        console.log('Testing "Arrivé" button...');
        const arriveBtn = page.locator('button:has-text("Arrivé")');
        await expect(arriveBtn).toBeEnabled({ timeout: 10000 });
        await arriveBtn.click();
        await expect(page.locator('text=Statut mis à jour')).toBeVisible();

        console.log('Testing "Démarrer" button...');
        const startBtn = page.locator('button:has-text("Démarrer")');
        await expect(startBtn).toBeEnabled({ timeout: 10000 });
        await startBtn.click();
        await expect(page.locator('text=Statut mis à jour')).toBeVisible();

        console.log('Testing "Appeler" button...');
        await page.click('button:has-text("Appeler")');
        await expect(page.locator('text=Appel du client')).toBeVisible();

        console.log('Testing "Terminer" button...');
        const completeBtn = page.locator('button:has-text("Terminer")');
        await expect(completeBtn).toBeEnabled({ timeout: 10000 });
        await completeBtn.click();
        await expect(page.locator('text=Course terminée')).toBeVisible();

        console.log('Verifying earnings refresh...');
        await expect(page.locator('text=Gains du Jour')).toBeVisible();
    });
});
