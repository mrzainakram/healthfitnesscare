const { chromium } = require('playwright');

(async () => {
  const url = process.env.PLAYWRIGHT_URL ?? 'http://localhost:3000';
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('console', (msg) => {
    console.log(`[console:${msg.type()}] ${msg.text()}`);
  });
  page.on('pageerror', (err) => {
    console.error(`[pageerror] ${err.message}\n${err.stack}`);
  });
  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
  } catch (error) {
    console.error('Navigation failed:', error);
  }
  await browser.close();
})();
