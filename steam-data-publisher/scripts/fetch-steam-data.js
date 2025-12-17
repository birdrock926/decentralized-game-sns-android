import { chromium } from "playwright-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import fs from "fs";
import path from "path";

// Add stealth plugin to avoid detection
chromium.use(StealthPlugin());

const TRENDING_TARGET = 300; // Target number of app IDs for top_sellers.json (Trending Steam Games)
const MOST_PLAYED_TARGET = 100; // Target number of app IDs for trending_games.json (Most Played)
const OUTPUT_DIR = path.resolve("dist");

async function ensureDir(dir) {
  await fs.promises.mkdir(dir, { recursive: true });
}

async function fetchSteamDbTable(page, url, limit, waitForCloudflareFunc) {
  const ids = new Set();
  let currentPage = 1;
  const maxPages = Math.ceil(limit / 100); // Assume 100 items per page

  console.log(`  Navigating to ${url}...`);
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });

  // Wait for Cloudflare challenge if present
  await waitForCloudflareFunc(page);
  await page.waitForTimeout(2000);

  // Wait for the table to be visible
  try {
    await page.waitForSelector('table.table-hover tbody tr', { timeout: 15000 });
  } catch (e) {
    console.error('  Table not found, taking screenshot for debug...');
    await page.screenshot({ path: path.join(OUTPUT_DIR, 'debug-screenshot.png'), fullPage: true });
    throw new Error('Failed to find table on page');
  }

  // Collect data from multiple pages
  while (ids.size < limit && currentPage <= maxPages) {
    console.log(`  Processing page ${currentPage}...`);

    // Wait for table to load
    await page.waitForTimeout(1000);

    const rows = await page.$$('table.table-hover tbody tr');
    console.log(`  Found ${rows.length} rows on page ${currentPage}`);

    for (const row of rows) {
      const appid = await row.getAttribute("data-appid");
      if (appid) {
        ids.add(appid);
      }
      if (ids.size >= limit) break;
    }

    console.log(`  Total collected so far: ${ids.size} app IDs`);

    // Try to click next page button if we need more data
    if (ids.size < limit && currentPage < maxPages) {
      try {
        // Scroll to pagination area
        await page.evaluate(() => {
          const pagination = document.querySelector('.dataTables_paginate');
          if (pagination) pagination.scrollIntoView();
        });
        await page.waitForTimeout(500);

        // Look for pagination buttons using various selectors
        let nextButton = null;

        // Try different selectors for next page button
        const selectors = [
          `a.paginate_button:not(.disabled)[data-dt-idx="${currentPage + 1}"]`, // DataTables index (0-based with "next")
          'a.paginate_button.next:not(.disabled)', // DataTables next
          `li.page-item a[aria-label="Page ${currentPage + 1}"]`, // Bootstrap style
          `.pagination a:has-text("${currentPage + 1}")`, // Generic pagination
          'button.dt-paging-button.next:not(.disabled)' // Alternate DataTables button
        ];

        for (const selector of selectors) {
          try {
            nextButton = await page.$(selector);
            if (nextButton) {
              console.log(`  Found next page button with selector: ${selector}`);
              break;
            }
          } catch (e) {
            // Try next selector
          }
        }

        if (nextButton) {
          console.log(`  Clicking page ${currentPage + 1} button...`);
          await nextButton.click();
        await page.waitForTimeout(3000); // Wait longer for page to load
        currentPage++;

        // Wait for Cloudflare again on new page
        await waitForCloudflareFunc(page);

        // Ensure the next page's rows are ready before continuing
        await page.waitForSelector('table.table-hover tbody tr', { timeout: 15000 });
        } else {
          console.log('  No more pages available (tried all selectors)');
          break;
        }
      } catch (e) {
        console.log(`  Could not navigate to next page: ${e.message}`);
        break;
      }
    } else {
      break;
    }
  }

  console.log(`  Total collected: ${ids.size} app IDs from ${currentPage} page(s)`);
  return Array.from(ids);
}

async function waitForCloudflare(page) {
  console.log("  Waiting for Cloudflare challenge...");
  const maxWaitTime = 60000;
  const startTime = Date.now();

  while (Date.now() - startTime < maxWaitTime) {
    const title = await page.title();
    const url = page.url();

    // Try to get page content to check for Cloudflare
    const bodyText = await page.evaluate(() => document.body?.textContent || '').catch(() => '');

    // Try to click the Cloudflare checkbox if it exists
    try {
      const checkbox = await page.$('input[type="checkbox"]');
      if (checkbox) {
        console.log("  Found Cloudflare checkbox, attempting to click...");
        await page.mouse.move(100, 100);
        await page.waitForTimeout(500 + Math.random() * 500);
        await checkbox.click();
        await page.waitForTimeout(3000); // Wait for Cloudflare to process
        console.log("  Clicked Cloudflare checkbox");
      }
    } catch (e) {
      // Checkbox not found or not clickable, continue waiting
    }

    // Check if we're past the Cloudflare challenge
    const hasCloudflareCheck = title.includes("Just a moment") ||
                                bodyText.includes("Checking your browser") ||
                                bodyText.includes("Verifying") ||
                                bodyText.includes("Verify you are human") ||
                                url.includes("challenges.cloudflare.com");

    if (!hasCloudflareCheck) {
      console.log("  Cloudflare challenge passed!");
      await page.waitForTimeout(2000);
      return true;
    }

    console.log(`  Still waiting... (${Math.floor((Date.now() - startTime) / 1000)}s elapsed)`);
    await page.waitForTimeout(2000);
  }

  console.log("  Cloudflare challenge timeout");
  return false;
}

async function simulateHumanBehavior(page) {
  // Simulate human-like mouse movements and scrolling
  await page.mouse.move(100, 100);
  await page.waitForTimeout(100 + Math.random() * 100);
  await page.mouse.move(200, 300);
  await page.waitForTimeout(100 + Math.random() * 100);

  // Random scroll
  await page.evaluate(() => {
    window.scrollTo(0, Math.random() * 200);
  });
  await page.waitForTimeout(200 + Math.random() * 200);
}

async function main() {
  await ensureDir(OUTPUT_DIR);

  // Allow headless mode to be controlled via environment variable
  // GitHub Actions will use Xvfb with headless:false
  const headlessMode = process.env.HEADLESS === 'true';
  console.log(`Running in ${headlessMode ? 'headless' : 'headed'} mode`);

  const browser = await chromium.launch({
    headless: headlessMode,
    args: [
      '--disable-blink-features=AutomationControlled',
      '--disable-dev-shm-usage',
      '--no-sandbox',
      '--disable-setuid-sandbox',
    ]
  });

  const context = await browser.newContext({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    viewport: { width: 1920, height: 1080 },
    locale: 'en-US',
    timezoneId: 'America/New_York',
    extraHTTPHeaders: {
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'sec-ch-ua': '"Chromium";v="131", "Not_A Brand";v="24"',
      'sec-ch-ua-mobile': '?0',
      'sec-ch-ua-platform': '"Windows"',
      'sec-fetch-dest': 'document',
      'sec-fetch-mode': 'navigate',
      'sec-fetch-site': 'none',
      'sec-fetch-user': '?1',
      'upgrade-insecure-requests': '1'
    }
  });

  const page = await context.newPage();

  // Warm up cookies and wait for Cloudflare
  console.log("Warming up cookies...");
  await page.goto("https://steamdb.info/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await simulateHumanBehavior(page);
  await waitForCloudflare(page);
  await simulateHumanBehavior(page);
  await page.waitForTimeout(1000);

  // Fetch data from both SteamDB pages
  console.log("\n1. Fetching Trending Steam Games (targeting 300 items)...");
  const trendingIds = await fetchSteamDbTable(
    page,
    "https://steamdb.info/stats/trendingfollowers/",
    TRENDING_TARGET,
    waitForCloudflare
  );
  console.log(`   Collected ${trendingIds.length} Trending IDs`);

  await page.waitForTimeout(3000); // Wait between requests

  console.log("\n2. Fetching Most Played games (targeting 100 items)...");
  const mostPlayedIds = await fetchSteamDbTable(
    page,
    "https://steamdb.info/charts/",
    MOST_PLAYED_TARGET,
    waitForCloudflare
  );
  console.log(`   Collected ${mostPlayedIds.length} Most Played IDs`);

  const now = new Date().toISOString();

  console.log(`\nTotal: ${trendingIds.length} Trending + ${mostPlayedIds.length} Most Played`);

  // trending.json = Trending Steam Games (up to 300 items)
  // most_played.json = Most Played (up to 100 items)
  const trendingPayload = { fetchedAt: now, appIds: trendingIds };
  const mostPlayedPayload = { fetchedAt: now, appIds: mostPlayedIds };

  await fs.promises.writeFile(path.join(OUTPUT_DIR, "trending.json"), JSON.stringify(trendingPayload, null, 2));
  await fs.promises.writeFile(path.join(OUTPUT_DIR, "most_played.json"), JSON.stringify(mostPlayedPayload, null, 2));

  console.log("\n✓ Files written:");
  console.log(`  - trending.json: ${trendingIds.length} Trending Steam Games`);
  console.log(`  - most_played.json: ${mostPlayedIds.length} Most Played games`);

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
