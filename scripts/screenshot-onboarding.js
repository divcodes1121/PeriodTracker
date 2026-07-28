// Capture the onboarding flow.
//
//   node scripts/screenshot-onboarding.js <name> [dark] [steps]
//
// A sibling of screenshot.js rather than a flag on it, because the two want
// opposite fixtures: that one *seeds* localStorage to skip onboarding, this one
// clears it to force onboarding. There was no way to see this screen otherwise,
// which is how it kept a heading that did not match the form under it.
//
// It only walks as far as validation allows — step 2 wants a name and a date,
// and this does not fill them, so a run stops there with the error banner
// showing. That is a useful capture in itself; do not "fix" it by weakening the
// guard. Everything past it shares the same shell.
const puppeteer = require('puppeteer-core');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'http://localhost:8082';
const OUT = process.argv[2] || 'onb';
const DARK = process.argv[3] === 'dark';
const STEPS = Number(process.argv[4] || 3);

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--force-device-scale-factor=2'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 414, height: 896, deviceScaleFactor: 2 });
  if (DARK) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);

  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.evaluate(() => localStorage.removeItem('period-tracker-store'));
  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 7000));

  for (let i = 0; i < STEPS; i++) {
    await page.screenshot({ path: `${OUT}-${i}.png` });
    console.log('captured step', i);
    // The footer CTA is the only button with these labels; click by box centre
    // because RN-web ScrollViews defeat puppeteer's auto-scroll.
    const hit = await page.evaluate(() => {
      const wanted = ['Begin', 'Continue', 'Start tracking'];
      const el = [...document.querySelectorAll('[role="button"]')].find((n) =>
        wanted.includes((n.innerText || '').trim())
      );
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    if (!hit) {
      console.log('no CTA found, stopping at step', i);
      break;
    }
    await page.mouse.click(hit.x, hit.y);
    await new Promise((r) => setTimeout(r, 1200));
  }

  await browser.close();
})().catch((e) => {
  console.log('FAILED', e.message);
  process.exit(1);
});
