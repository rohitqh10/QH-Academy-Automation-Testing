console.log("🚀 Script started...");

const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

console.log("✅ Playwright imported successfully...");

async function crawlWebsite(baseUrl, searchWord, maxPages = 30) {
  console.log(`🔎 Searching for "${searchWord}" on ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  let visited = new Set();
  let toVisit = [baseUrl];
  let results = [];

  while (toVisit.length > 0 && visited.size < maxPages) {
    const url = toVisit.shift();
    if (visited.has(url)) continue;

    try {
      console.log(`🌐 Visiting: ${url}`);
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
      console.log(`✅ Page loaded: ${url}`);

      const content = await page.content();

      // count occurrences of the phrase
      const regex = new RegExp(searchWord, "gi");
      const matches = content.match(regex);
      const count = matches ? matches.length : 0;

      results.push({
        url: url,
        found: count > 0 ? "YES" : "NO",
        count: count,
      });

      if (count > 0) {
        console.log(`🔴 Found "${searchWord}" ${count} times on: ${url}`);
      }

      // collect internal links
      const links = await page.$$eval("a[href]", (anchors) =>
        anchors.map((a) => a.href)
      );

      for (const link of links) {
        if (link.startsWith(baseUrl) && !visited.has(link)) {
          toVisit.push(link);
        }
      }

      visited.add(url);
    } catch (err) {
      console.error(`❌ Failed to visit ${url}: ${err.message}`);
    }
  }

  await browser.close();

  // Save results into CSV
  const csvFile = path.join(__dirname, "total_security_results.csv");
  const header = "URL,Word Found,Count\n";
  const rows = results.map((r) => `${r.url},${r.found},${r.count}`).join("\n");
  fs.writeFileSync(csvFile, header + rows);

  console.log("\n=== ✅ Search Completed ===");
  console.log(`📄 Results saved to ${csvFile}`);
}

// Run for "Total Security"
crawlWebsite("https://www.quickheal.co.in", "Total Security", 30);




