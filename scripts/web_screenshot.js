#!/usr/bin/env node
// web_screenshot.js — capture above-the-fold screenshot of a URL via headless Playwright.
// Used by the news-song pipeline's capture stage.
//
// Usage: node web_screenshot.js <url> <output_path> [width] [height]
//   width  default 1080
//   height default 1920
//
// Auto-dismisses common cookie banners. Returns JSON status to stdout.

const { chromium } = require('playwright');

async function capture(url, outputPath, width = 1080, height = 1920) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: parseInt(width, 10), height: parseInt(height, 10) },
    deviceScaleFactor: 2,
    userAgent:
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
      '(KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  });
  const page = await context.newPage();

  let pageStatus = 0;
  let qualityFlags = [];

  try {
    const response = await page.goto(url, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });
    pageStatus = response ? response.status() : 0;
  } catch (e) {
    qualityFlags.push(`load_error: ${e.message.split('\n')[0]}`);
  }

  // Try to dismiss common cookie banners (best-effort, ignore failures)
  const dismissSelectors = [
    'button:has-text("Accept all")',
    'button:has-text("Accept All")',
    'button:has-text("Accept")',
    'button:has-text("I Accept")',
    'button:has-text("Agree")',
    'button:has-text("OK")',
    'button:has-text("Got it")',
    '[aria-label*="accept" i]',
    '[id*="accept" i][role="button"]',
    '#onetrust-accept-btn-handler',
  ];
  for (const sel of dismissSelectors) {
    try {
      const btn = await page.$(sel);
      if (btn) {
        await btn.click({ timeout: 1000 }).catch(() => {});
        await page.waitForTimeout(300);
        qualityFlags.push(`dismissed_consent: ${sel.slice(0, 40)}`);
        break;
      }
    } catch (_) {}
  }

  // Detect paywalls by scanning for common phrases in DOM
  try {
    const bodyText = await page.evaluate(() => document.body.innerText.slice(0, 4000));
    const paywallSignals = [
      /subscribe to (read|continue)/i,
      /create (an )?account to (read|continue)/i,
      /you've reached your.*free articles?/i,
      /sign in to read/i,
    ];
    for (const re of paywallSignals) {
      if (re.test(bodyText)) {
        qualityFlags.push('paywall_visible');
        break;
      }
    }
  } catch (_) {}

  await page.waitForTimeout(800); // let lazy-loaded images settle

  try {
    await page.screenshot({ path: outputPath, fullPage: false });
  } catch (e) {
    qualityFlags.push(`screenshot_error: ${e.message.split('\n')[0]}`);
  }

  await browser.close();

  console.log(JSON.stringify({
    url,
    output_path: outputPath,
    viewport: `${width}x${height}`,
    page_load_status: pageStatus,
    quality_flags: qualityFlags,
    captured_at: new Date().toISOString(),
  }));
}

const [, , url, output, w, h] = process.argv;
if (!url || !output) {
  console.error('Usage: node web_screenshot.js <url> <output_path> [width] [height]');
  process.exit(2);
}

capture(url, output, w, h).catch((e) => {
  console.error(JSON.stringify({ error: e.message }));
  process.exit(1);
});
