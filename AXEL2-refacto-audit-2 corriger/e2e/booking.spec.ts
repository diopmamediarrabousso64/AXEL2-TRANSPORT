import { test, expect } from '@playwright/test';
import fs from 'fs';

test.describe('Ride Booking Flow', () => {
    test('client should book a ride', async ({ page }) => {
        // Clear log file
        fs.writeFileSync('browser_logs.txt', '');

        // Enable detailed logging to file
        page.on('console', msg => fs.appendFileSync('browser_logs.txt', `BROWSER LOG: ${msg.text()}\n`));
        page.on('pageerror', err => fs.appendFileSync('browser_logs.txt', `BROWSER ERROR: ${err.message}\n`));
        page.on('request', request => fs.appendFileSync('browser_logs.txt', `Request: ${request.method()} ${request.url()}\n`));
        page.on('response', response => fs.appendFileSync('browser_logs.txt', `Response: ${response.status()} ${response.url()}\n`));

        console.log('Navigating to login page...');
        await page.goto('/login');

        console.log('Filling login form...');
        await page.fill('input[type="email"]', 'client.test@axel.sn');
        await page.fill('input[type="password"]', 'Client1234');
        await page.click('button[type="submit"]');

        console.log('Waiting for potential redirect...');
        // Wait for URL to change to dashboard
        await page.waitForURL(/.*role=client/, { timeout: 30000 });
        console.log('Redirected to dashboard. Checking for client view...');

        // Check for specific text
        await expect(page.locator('text=Réserver une Course')).toBeVisible({ timeout: 30000 });
        console.log('Client view visible. Filling booking details...');

        await page.fill('input[placeholder="Point de départ"]', 'Plateau, Dakar');
        await page.fill('input[placeholder="Destination"]', 'Mermoz, Dakar');

        console.log('Selecting ride type...');
        await page.click('button:has-text("VTC AXEL")');

        console.log('Confirming booking...');
        await page.click('button:has-text("Réserver un chauffeur")');

        console.log('Waiting for ride creation...');
        await expect(page.locator('text=Course en Cours')).toBeVisible({ timeout: 30000 });
        await expect(page.locator('text=Plateau, Dakar')).toBeVisible();
        console.log('Ride booked successfully.');
    });
});
