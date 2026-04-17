import { chromium } from "playwright";
import axios from "axios";

const API_URL = process.env.VITE_API_URL || "http://localhost:5050/api";
const RIP_SECRET = process.env.RIP_SECRET;

async function scrapeRealData() {
  console.log("--- [RIP] GRIOT REGULATORY SCRAPER STARTING ---");
  
  const browser = await chromium.launch({
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  // Create context with downloads disabled to avoid Protocol error
  const context = await browser.newContext({
    acceptDownloads: false
  });

  const page = await context.newPage();

  const targets = [
    {
      name: "EU Official Journal (MiCA)",
      url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R1114",
      jurisdiction: "EU",
      isDraft: false
    },
    {
      name: "SEC Newsroom",
      url: "https://www.sec.gov/news/pressreleases",
      jurisdiction: "US",
      isDraft: true
    }
  ];

  for (const target of targets) {
    try {
      console.log(`[RIP] Scraping: ${target.name}...`);
      await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 30000 });
      
      let content = "";
      if (target.url.includes("eur-lex")) {
        content = await page.innerText("body");
      } else {
        content = await page.innerText("main") || await page.innerText("body");
      }

      // Limit content size for demo/stability
      const rawContent = content.substring(0, 10000);

      console.log(`[RIP] Ingesting: ${target.name} (${rawContent.length} chars)`);
      
      const response = await axios.post(`${API_URL}/regulatory-ingestion/ingest`, {
        sourceName: target.name,
        sourceUrl: target.url,
        jurisdiction: target.jurisdiction,
        isDraft: target.isDraft,
        rawContent: rawContent
      }, {
        headers: {
          "x-rip-secret": RIP_SECRET || ""
        }
      });

      console.log(`[RIP] SUCCESS: Ingested regulation ${response.data.id}`);
    } catch (err: any) {
      console.error(`[RIP] FAILED to scrape ${target.name}:`, err.message);
    }
  }

  await browser.close();
  console.log("--- [RIP] SCRAPER LOOP COMPLETED ---");
}

scrapeRealData().catch(err => {
  console.error("[RIP] FATAL ERROR:", err);
  process.exit(1);
});
