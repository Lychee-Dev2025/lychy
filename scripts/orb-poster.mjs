// Bake the same WebGL surface at rest for initial paint and motion-free devices.
import { chromium } from "playwright";
import { build } from "esbuild";
import sharp from "sharp";

const source = await build({
  entryPoints: ["components/glass.ts"],
  bundle: true,
  write: false,
  globalName: "Orb",
  format: "iife",
  define: { "import.meta.env.DEV": "true" },
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.on("console", (message) => console.log(message.text()));
  await page.addScriptTag({ content: source.outputFiles[0].text });
  const image = await page.evaluate(() => {
    const canvas = globalThis.document.createElement("canvas");
    canvas.width = canvas.height = 2048;
    const mesh = globalThis.Orb.sculpture(canvas);
    if (!mesh) throw new Error("WebGL 2 required to generate the poster");
    mesh.render();
    return canvas.toDataURL();
  });
  const pixels = Buffer.from(image.split(",")[1], "base64");
  await sharp(pixels)
    .resize(1344)
    .webp({ quality: 86, effort: 6, smartSubsample: true })
    .toFile("public/images/orb.webp");
  await sharp(pixels)
    .resize(720)
    .webp({ quality: 79, effort: 6, smartSubsample: true })
    .toFile("public/images/orb-720.webp");
} finally {
  await browser.close();
}
