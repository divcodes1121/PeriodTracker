// Screenshot the running Mensia web preview, seeded past onboarding.
// Traps this workflow has already hit (see CLAUDE.md gotcha #8):
//   - inactive tabs stay MOUNTED, so finding an element proves nothing
//   - puppeteer's auto-scroll does not work inside RN-web ScrollViews
const puppeteer = require('puppeteer-core');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = 'http://localhost:8082';
const OUT = process.argv[2] || 'shot';
const DARK = process.argv[3] === 'dark';

const now = new Date();
const iso = (d) => new Date(d).toISOString();
// Day 3 of the cycle so the Bloom Ring shows a partly-open flower, and enough
// history that the garden has grown past bare soil.
const lastPeriod = new Date(now.getTime() - 2 * 864e5);

const seed = {
  state: {
    user: {
      id: 'u1',
      email: 'a@b.co',
      name: 'Divyanshu',
      dateOfBirth: iso('1998-05-04'),
      cycleLength: 28,
      periodLength: 5,
      averageCycleLength: 28,
      lastPeriodStart: iso(lastPeriod),
      createdAt: iso(now),
      updatedAt: iso(now),
      privacySettings: { biometricLock: false, pinLock: null, allowPartnerMode: false, dataEncrypted: true },
      preferences: { theme: DARK ? 'dark' : 'light', notifications: true, aiInsights: true, language: 'en' },
    },
    theme: DARK ? 'dark' : 'light',
    showOnboarding: false,
    enableNotifications: true,
    enableAIInsights: true,
    periodEntries: [0, 28, 57].map((d, i) => ({
      id: 'p' + i,
      userId: 'u1',
      startDate: iso(new Date(lastPeriod.getTime() - d * 864e5)),
      endDate: iso(new Date(lastPeriod.getTime() - (d - 5) * 864e5)),
      flowIntensity: 'medium',
      symptoms: [],
      mood: null,
      notes: '',
      createdAt: iso(now),
      updatedAt: iso(now),
    })),
    symptomLogs: Array.from({ length: 9 }, (_, i) => ({
      id: 's' + i,
      userId: 'u1',
      date: iso(new Date(now.getTime() - (i * 3 + 1) * 864e5)),
      symptoms: [{ id: 'x' + i, type: 'cramps', severity: 3, timestamp: iso(now) }],
      flowIntensity: 'none',
      notes: '',
      createdAt: iso(now),
      updatedAt: iso(now),
    })),
    moodEntries: Array.from({ length: 8 }, (_, i) => ({
      id: 'm' + i,
      userId: 'u1',
      timestamp: iso(new Date(now.getTime() - (i * 4 + 2) * 864e5)),
      mood: 3 + (i % 3) - 1,
      stress: 3,
      energy: 3,
      sleep: 7,
      waterIntake: 8,
      exercise: '',
      notes: '',
      createdAt: iso(now),
    })),
    healthMetrics: [],
    aiInsights: [],
    partnerAccess: [],
    resetSessions: [{ id: 'r1', userId: 'u1', escapeId: 'zen', startedAt: iso(now), plannedSec: 120, actualSec: 130, response: 'better', createdAt: iso(now) }],
  },
  version: 0,
};

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--force-device-scale-factor=2'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 414, height: 896, deviceScaleFactor: 2 });
  if (DARK) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);

  // Both gotos need the long timeout, not just the second. The dev bundle is
  // ~8MB and Metro can take 20s+ to serve a cold one, so the default 30s here
  // failed while the seeded reload below (already at 120s) would have been
  // fine — which looks exactly like a broken page rather than a slow server.
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.evaluate((s) => localStorage.setItem('period-tracker-store', s), JSON.stringify(seed));
  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 120000 });
  await new Promise((r) => setTimeout(r, 6000));

  await page.screenshot({ path: `${OUT}-home.png` });
  console.log('captured', OUT);

  // Home again, scrolled. Everything below the ring -- the insight and reset
  // panes, the check-in row, the garden -- is off-screen at rest, so a
  // top-of-page capture silently reviews half a screen. That is the same blind
  // spot that hid Today's Care and AI Insights entirely.
  await page.evaluate(() => {
    const sc = [...document.querySelectorAll('div')].find((e) => e.scrollHeight > e.clientHeight + 200);
    if (sc) sc.scrollTop = 900;
  });
  await new Promise((r) => setTimeout(r, 2000));
  await page.screenshot({ path: `${OUT}-home-lower.png` });
  console.log('captured home-lower');
  await page.evaluate(() => {
    const sc = [...document.querySelectorAll('div')].find((e) => e.scrollHeight > e.clientHeight + 200);
    if (sc) sc.scrollTop = 0;
  });
  await new Promise((r) => setTimeout(r, 800));

  // Navigate for real -- an inactive tab's DOM is still mounted, so querying
  // an element is not proof it is on screen.
  //
  // Matched on aria-label, NOT on visible text. The bar went icon-only in the
  // revamp, so innerText is now empty for every tab and a text match silently
  // found nothing; `tabBarAccessibilityLabel` is set precisely so this (and a
  // screen reader) still has something stable to hold onto.
  const goTab = async (name) => {
    const ok = await page.evaluate((n) => {
      const tabs = [...document.querySelectorAll('[role="tab"]')];
      const label = (el) =>
        `${el.getAttribute('aria-label') || ''} ${el.innerText || ''}`.trim().toLowerCase();
      const t = tabs.find((el) => label(el).includes(n));
      if (t) { t.click(); return true; }
      return false;
    }, name);
    if (!ok) console.log('tab not found:', name);
    await new Promise((r) => setTimeout(r, 2500));
  };

  for (const tab of ['calendar', 'analytics', 'settings']) {
    await goTab(tab);
    await page.screenshot({ path: `${OUT}-${tab}.png` });
    console.log('captured', tab);
  }

  // Home-stack screens. Reached by pressing a card, not by a tab -- and
  // puppeteer's auto-scroll does not work inside RN-web ScrollViews, so the
  // target must be scrolled into view and clicked by bounding-box centre or
  // the click clamps to the viewport edge and lands on the tab bar.
  await goTab('home');
  const openByText = async (needle) => {
    const box = await page.evaluate((n) => {
      const els = [...document.querySelectorAll('[role="button"]')];
      const el = els.find((e) => (e.innerText || '').includes(n));
      if (!el) return null;
      el.scrollIntoView({ block: 'center' });
      const r = el.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    }, needle);
    if (!box) { console.log('not found:', needle); return false; }
    await new Promise((r) => setTimeout(r, 600));
    await page.mouse.click(box.x, box.y);
    await new Promise((r) => setTimeout(r, 2200));
    // Reaching the button needed scrollIntoView, and that offset survives into
    // the screen we just pushed -- so the capture started ~60px down and every
    // pushed screen looked like its title collided with the nav arrows. A real
    // tap never scrolls first. Reset every scroller before shooting.
    await page.evaluate(() => {
      window.scrollTo(0, 0);
      document.querySelectorAll('*').forEach((el) => {
        if (el.scrollTop) el.scrollTop = 0;
      });
    });
    await new Promise((r) => setTimeout(r, 500));
    return true;
  };

  // Today's Care is in here because the seed puts the user on a *logged*
  // period day, which is the only condition that unlocks it. It was missing
  // from this list, so the screen with the most cards on it was also the one
  // nobody could see -- which is how it accumulated three `hero` Surfaces
  // against a documented budget of one.
  for (const [needle, name] of [
    ['Symptoms', 'symptoms'],
    ['Mood', 'mood'],
    ['Need a moment', 'reset'],
    ["Today's Care", 'care'],
    // Matches the subtitle, not the title. Home's primary CTA is a
    // GradientHero whose heading is the cycle day ("Day 3"); only the
    // subtitle carries a stable phrase, and it differs by state
    // ("Log today's flow" once Today's Care is unlocked, "Log period"
    // before). Matching on the title is what left this screen with no
    // visual coverage at all.
    ["Log today's flow", 'logger'],
    ['Insights', 'insights'],
  ]) {
    if (await openByText(needle)) {
      await page.screenshot({ path: `${OUT}-${name}.png` });
      console.log('captured', name);
    }
    await goTab('home');
  }

  // Today's Care opens on its check-in, so the screenshot above is the *form*.
  // The plan it builds is the substantive screen -- it is where the evidence
  // cards, the safety card and the focus card live -- and it only exists once
  // the check-in is answered. Every step ships a sensible default, so walking
  // it is just pressing Continue until the button stops being there.
  await goTab('home');
  if (await openByText("Today's Care")) {
    for (let i = 0; i < 10; i++) {
      const box = await page.evaluate(() => {
        const el = [...document.querySelectorAll('[role="button"]')].find((e) =>
          ['Continue', "See today's plan", 'See today’s plan', 'Save'].includes(
            (e.innerText || '').trim()
          )
        );
        if (!el) return null;
        el.scrollIntoView({ block: 'center' });
        const r = el.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      if (!box) break;
      await new Promise((r) => setTimeout(r, 400));
      await page.mouse.click(box.x, box.y);
      await new Promise((r) => setTimeout(r, 900));
    }
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: `${OUT}-care-plan.png`, fullPage: true });
    console.log('captured care-plan');
  }

  await browser.close();
})().catch((e) => { console.error('FAILED', e.message); process.exit(1); });
