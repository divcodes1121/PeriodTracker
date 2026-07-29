// Store-listing screenshots.
//
//   node scripts/store-shots.js [dark]
//
// Separate from screenshot.js because the two want different things. That one
// is a *diagnostic* at phone size — it captures every screen including empty
// and error states, because its job is to catch regressions. This one captures
// a curated five at Play's phone dimensions, seeded with enough history that
// the charts and the garden have something in them: a listing screenshot of an
// empty state is an advert for an empty app.
//
// 1080x1920 is the Play minimum for phone shots and satisfies App Store 6.5"
// after scaling. Output lands in store-shots/.
const puppeteer = require('puppeteer-core');
const fs = require('fs');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'http://localhost:8082';
const DARK = process.argv[2] === 'dark';
const OUT = 'store-shots';

const now = new Date();
const iso = (d) => new Date(d).toISOString();
// Mid-cycle so the BloomRing shows a partly open flower rather than day 1.
const lastPeriod = new Date(now.getTime() - 13 * 864e5);

const seed = {
  state: {
    user: {
      id: 'u1', email: '', name: 'Sophia', dateOfBirth: iso('1998-05-04'),
      cycleLength: 28, periodLength: 5, averageCycleLength: 28,
      lastPeriodStart: iso(lastPeriod), createdAt: iso(new Date(now - 120 * 864e5)),
      updatedAt: iso(now), pcos: 'no',
      privacySettings: { biometricLock: false, pinLock: null, allowPartnerMode: false, dataEncrypted: true },
      preferences: { theme: DARK ? 'dark' : 'light', notifications: true, aiInsights: true, language: 'en' },
    },
    theme: DARK ? 'dark' : 'light',
    showOnboarding: false, enableNotifications: true, enableAIInsights: true,
    // Asked already: a rating prompt must never appear in a store screenshot.
    ratingAsked: true,
    periodEntries: [13, 41, 70, 98, 127].map((d, i) => ({
      id: 'p' + i, userId: 'u1',
      startDate: iso(new Date(now.getTime() - d * 864e5)),
      endDate: iso(new Date(now.getTime() - (d - 5) * 864e5)),
      flowIntensity: 'medium', symptoms: [], mood: null, notes: '',
      createdAt: iso(now), updatedAt: iso(now),
    })),
    symptomLogs: Array.from({ length: 22 }, (_, i) => ({
      id: 's' + i, userId: 'u1',
      date: iso(new Date(now.getTime() - (i * 4 + 1) * 864e5)),
      symptoms: [{ id: 'x' + i, type: ['cramps', 'fatigue', 'headache'][i % 3], severity: 2 + (i % 3), timestamp: iso(now) }],
      flowIntensity: 'none', notes: '', createdAt: iso(now), updatedAt: iso(now),
    })),
    moodEntries: Array.from({ length: 18 }, (_, i) => ({
      id: 'm' + i, userId: 'u1',
      timestamp: iso(new Date(now.getTime() - (i * 5 + 2) * 864e5)),
      mood: 3 + (i % 3) - 1, stress: 2 + (i % 3), energy: 3, sleep: 7,
      waterIntake: 8, exercise: '', notes: '', createdAt: iso(now),
    })),
    healthMetrics: [], aiInsights: [], partnerAccess: [], careCheckIns: [],
    resetSessions: [{ id: 'r1', userId: 'u1', escapeId: 'zen', startedAt: iso(now), plannedSec: 120, actualSec: 130, response: 'better', createdAt: iso(now) }],
  },
  version: 0,
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox', '--force-device-scale-factor=3'],
  });
  const page = await browser.newPage();
  // 360x640 at DSF 3 = 1080x1920, Play's phone minimum.
  await page.setViewport({ width: 360, height: 640, deviceScaleFactor: 3 });
  if (DARK) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);

  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.evaluate((s) => localStorage.setItem('period-tracker-store', s), JSON.stringify(seed));
  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 8000));

  const suffix = DARK ? '-dark' : '';
  const shoot = async (name) => {
    await page.screenshot({ path: `${OUT}/${name}${suffix}.png` });
    console.log('captured', name + suffix);
  };

  const goTab = async (n) => {
    await page.evaluate((needle) => {
      const t = [...document.querySelectorAll('[role="tab"]')]
        .find((el) => (el.getAttribute('aria-label') || '').toLowerCase().includes(needle));
      if (t) t.click();
    }, n);
    await new Promise((r) => setTimeout(r, 2600));
  };

  await shoot('1-home');
  await goTab('calendar'); await shoot('2-calendar');
  await goTab('analytics'); await shoot('3-analytics');
  await goTab('home');

  const open = async (needle) => {
    const box = await page.evaluate((n) => {
      const el = [...document.querySelectorAll('[role="button"]')].find((e) => (e.innerText || '').includes(n));
      if (!el) return null;
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, needle);
    if (!box) { console.log('not found:', needle); return false; }
    await new Promise((r) => setTimeout(r, 500));
    await page.mouse.click(box.x, box.y);
    await new Promise((r) => setTimeout(r, 2200));
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      document.querySelectorAll('*').forEach((el) => { if (el.scrollTop) el.scrollTop = 0; });
    });
    await new Promise((r) => setTimeout(r, 600));
    return true;
  };

  if (await open('Mood')) await shoot('4-mood');
  await goTab('home');
  if (await open('Need a moment')) await shoot('5-reset');

  await browser.close();
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
