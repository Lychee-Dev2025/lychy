import sharp from "sharp";
import fs from "node:fs/promises";
const files = [
  "almehdi2",
  "nova1",
  "freightpower",
  "eventoury",
  "pc",
  "karakchai",
];
await fs.mkdir("public/images", { recursive: true });
for (const name of files)
  for (const width of [480, 960])
    await sharp(`components/assets/logos/${name}.png`)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(`public/images/${name}-${width}.webp`);
await fs.copyFile(
  "components/assets/logos/newlychy.png",
  "public/lychy-logo.png",
);
// Use the actual hero, typefaces and logo in the sharing card.
const { chromium } = await import("playwright");
const { createServer } = await import("vite");
const server = await createServer({ server: { host: "127.0.0.1", port: 0 } });
await server.listen();
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  await page.goto(server.resolvedUrls.local[0], { waitUntil: "networkidle" });
  await page.addStyleTag({
    content: `
 .hero {padding:0; height:630px}
 .hero-actions, .hero-bottom, .header,.chat-launcher {display:none}
 .hero-grid {width:87%}
 .hero h1 {margin:40px 0 24px}
 .hero .logo {font-size:32px}
 .hero .logo img {width:58px;height:50px}
 `,
  });
  await page.evaluate(async () => {
    globalThis.document
      .querySelector(".availability")
      .replaceWith(globalThis.document.querySelector(".nav .logo"));
    await globalThis.document.fonts.ready;
  });
  await page.screenshot({ path: "public/social-preview.png" });
} finally {
  await browser.close();
  await server.close();
}
let data = await fs.readFile("components/projects-data.ts", "utf8");
for (const name of files) {
  const metadata = await sharp(
    `components/assets/logos/${name}.png`,
  ).metadata();
  const width = Math.min(960, metadata.width);
  data = data.replace(
    new RegExp(`/images/${name}-960.webp \\d+w`, "g"),
    `/images/${name}-960.webp ${width}w`,
  );
}
await fs.writeFile("components/projects-data.ts", data);
console.log(
  "Generated responsive project images and social preview; original logo preserved.",
);
