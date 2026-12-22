import { test, expect } from '@playwright/test';

test.describe('Guess the Country App', () => {
  test('should load landing page with Atlas hero and Expedition setup', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveTitle(/Guess the Country/i);

    await expect(page.locator('.app-container')).toBeVisible({ timeout: 30000 });
    await expect(page.locator('.brand-title')).toBeVisible();
    await expect(page.locator('.main-hero-title')).toContainText(/Conquer the world/i);
    await expect(page.locator('.main-launch-card')).toBeVisible();
    await expect(page.locator('.main-btn-start-large')).toBeVisible();
  });

  test('should switch editions and update territory options', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('.main-launch-card')).toBeVisible({ timeout: 30000 });

    await page.getByRole('button', { name: /US States/i }).click();
    await expect(page.getByRole('button', { name: /All 50 states/i })).toBeVisible();

    await page.getByRole('button', { name: /Brazil/i }).click();
    await expect(page.getByRole('button', { name: /All 27 states/i })).toBeVisible();
  });

  test('should open and close the Leaderboard modal', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('.main-launch-card')).toBeVisible({ timeout: 30000 });

    await page.getByRole('button', { name: /Open full leaderboard/i }).click();
    const modal = page.locator('.leaderboard-modal-content');
    await expect(modal).toBeVisible();

    await page.getByRole('button', { name: /Close Leaderboard/i }).click();
    await expect(modal).toBeHidden();
  });

  test('should have no horizontal overflow on mobile (390x844)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./');

    await expect(page.locator('.main-launch-card')).toBeVisible({ timeout: 30000 });
    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);

    const cardBox = await page.locator('.main-launch-card').boundingBox();
    expect(cardBox).not.toBeNull();
    if (cardBox) {
      expect(cardBox.x).toBeGreaterThanOrEqual(0);
      expect(cardBox.x + cardBox.width).toBeLessThanOrEqual(390);
    }
  });

  test('should have no horizontal overflow on iPhone SE (375x667)', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('./');

    await expect(page.locator('.main-launch-card')).toBeVisible({ timeout: 30000 });
    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);

    const startBtn = page.locator('.main-btn-start-large');
    await expect(startBtn).toBeVisible();
    const btnBox = await startBtn.boundingBox();
    expect(btnBox).not.toBeNull();
    if (btnBox) {
      expect(btnBox.x).toBeGreaterThanOrEqual(0);
      expect(btnBox.x + btnBox.width).toBeLessThanOrEqual(375);
    }
  });
});
