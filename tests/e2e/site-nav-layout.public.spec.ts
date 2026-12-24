import { test, expect } from '@playwright/test';

// The desktop bar starts at 1024px. The longest labels (de, fr) must still fit there on one line.
const WIDTHS = [1024, 1100, 1205, 1280, 1440];
const LANGS = ['tr', 'en', 'de', 'fr', 'zh'];

for (const lang of LANGS) {
  for (const signedIn of [false, true]) {
    test(`site nav fits on one line: ${lang}, ${signedIn ? 'signed in' : 'guest'}`, async ({ page, baseURL }) => {
      const user = { id: 'fixture-user', email: 'nav@example.invalid', name: 'Fixture', role: 'user', status: 'ACTIVE' };
      await page.context().addCookies([
        { name: 'deployvera_lang', value: lang, url: baseURL! },
        ...(signedIn ? [{ name: 'deployvera_user', value: encodeURIComponent(JSON.stringify(user)), url: baseURL! }] : []),
      ]);
      await page.goto('/about');
      await expect(page.locator('html')).toHaveAttribute('lang', new RegExp(`^${lang}`));
      await expect(page.locator('.site-nav-actions .site-nav-login')).toHaveCount(signedIn ? 0 : 1);

      // Headless Chromium has overlay scrollbars; reserve the 15px a classic one takes from the bar.
      await page.addStyleTag({ content: '.site-nav-bar { max-width: min(1280px, 100% - 15px) !important; }' });
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 });
        const m = await page.evaluate(() => {
          const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
          const lines = [...document.querySelectorAll('.site-nav-link, .site-nav-actions > a')].map((el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
          });
          const bar = box('.site-nav-bar'), links = box('.site-nav-links'), actions = box('.site-nav-actions');
          return {
            maxLines: Math.max(...lines),
            theme: box('.site-nav-actions [role="radiogroup"]').width,
            logoGap: links.left - document.querySelector('.site-nav-bar > :first-child')!.getBoundingClientRect().right,
            actionsGap: document.querySelector('.site-nav-actions > :first-child')!.getBoundingClientRect().left - links.right,
            rightRoom: bar.right - actions.right,
          };
        });
        expect.soft(m.maxLines, `${width}: labels stay on one line`).toBe(1);
        expect.soft(m.theme, `${width}: theme switch keeps its three icons`).toBeGreaterThan(90);
        expect.soft(m.logoGap, `${width}: links clear the logo`).toBeGreaterThanOrEqual(12);
        expect.soft(m.actionsGap, `${width}: links clear the actions`).toBeGreaterThanOrEqual(12);
        expect.soft(m.rightRoom, `${width}: actions keep the 32px bar padding`).toBeGreaterThanOrEqual(31.5);
      }
    });
  }
}
