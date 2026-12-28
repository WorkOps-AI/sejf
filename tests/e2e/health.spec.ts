import { expect, test } from '@playwright/test';

test('strona pokazuje, że baza działa', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('status')).toHaveText('Baza danych działa');
});
