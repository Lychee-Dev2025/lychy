import fs from "node:fs/promises";
import { createServer } from "vite";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

// Static content is emitted at build time; React hydrates the same app in the browser.
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
try {
  const { default: App } = await server.ssrLoadModule("/App.tsx");
  const markup = renderToString(createElement(App));
  const html = await fs.readFile("dist/index.html", "utf8");
  if (!html.includes('<div id="root"></div>'))
    throw new Error("Missing prerender root");
  await fs.writeFile(
    "dist/index.html",
    html.replace('<div id="root"></div>', `<div id="root">${markup}</div>`),
  );
  console.log(
    "Prerendered the complete landing page for fast first paint and search indexing.",
  );
} finally {
  await server.close();
}
