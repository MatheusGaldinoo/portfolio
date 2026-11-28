import { test } from '@playwright/test';

test('distancias', async ({ page }) => {
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const data = await page.evaluate(() => ({
      viewport: innerHeight,
      total: document.documentElement.scrollHeight,
      tops: Object.fromEntries(['projetos', 'trabalho', 'conquistas', 'contato'].map(id => [
        id,
        Math.round(document.getElementById(id)!.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)),
      ])),
    }));
    console.log(width, JSON.stringify(data));
  }
});
