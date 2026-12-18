import lighthouse from "lighthouse";
import { launch } from "chrome-launcher";
import fs from "node:fs/promises";
import { preview } from "vite";
await fs.mkdir("docs/performance", { recursive: true });
const summary = {};
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const { port } = server.httpServer.address();
const chrome = await launch({
  chromePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  chromeFlags: ["--headless"],
});
try {
  for (const mode of ["mobile", "desktop"]) {
    const result = await lighthouse(`http://127.0.0.1:${port}/`, {
      port: chrome.port,
      output: ["json", "html"],
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
      ...(mode === "desktop"
        ? {
            formFactor: "desktop",
            screenEmulation: {
              mobile: false,
              width: 1440,
              height: 900,
              deviceScaleFactor: 1,
              disabled: false,
            },
            throttling: {
              rttMs: 40,
              throughputKbps: 10240,
              cpuSlowdownMultiplier: 1,
              requestLatencyMs: 0,
              downloadThroughputKbps: 0,
              uploadThroughputKbps: 0,
            },
          }
        : {}),
    });
    if (result.lhr.runtimeError)
      throw new Error(result.lhr.runtimeError.message);
    await fs.writeFile(`docs/performance/${mode}.json`, result.report[0]);
    await fs.writeFile(`docs/performance/${mode}.html`, result.report[1]);
    summary[mode] = {
      scores: Object.fromEntries(
        Object.entries(result.lhr.categories).map(([k, v]) => [
          k,
          v.score * 100,
        ]),
      ),
      LCP: result.lhr.audits["largest-contentful-paint"].numericValue,
      CLS: result.lhr.audits["cumulative-layout-shift"].numericValue,
      TBT: result.lhr.audits["total-blocking-time"].numericValue,
      fetchTime: result.lhr.fetchTime,
      chrome: result.lhr.userAgent,
      benchmarkIndex: result.lhr.environment.benchmarkIndex,
    };
    console.log(mode, JSON.stringify(summary[mode]));
  }
  await fs.writeFile(
    "docs/performance/summary.json",
    JSON.stringify(summary, null, 2) + "\n",
  );
} finally {
  await server.close();
  await chrome.kill();
}
