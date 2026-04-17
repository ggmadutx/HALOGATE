import { chromium } from "playwright";

async function testBrowser() {
  console.log("Checking browser initialization...");
  try {
    const browser = await chromium.launch({
      args: ["--no-sandbox", "--disable-setuid-sandbox"]
    });
    
    // The error Browser.setDownloadBehavior often happens when creating a context 
    // or when the browser environment is missing certain CDP capabilities.
    const context = await browser.newContext({
      acceptDownloads: false // Explicitly disable to avoid the setDownloadBehavior call
    });
    
    const page = await context.newPage();
    console.log("Browser successfully initialized and page created.");
    
    await page.goto("https://example.com");
    console.log("Page title:", await page.title());
    
    await browser.close();
    process.exit(0);
  } catch (err: any) {
    console.error("Browser error:", err);
    process.exit(1);
  }
}

testBrowser();
