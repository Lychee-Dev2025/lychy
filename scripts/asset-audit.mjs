import sharp from "sharp";
import fs from "node:fs/promises";
const files = await fs.readdir("components/assets/logos");
const layers = [];
for (let i = 0; i < files.length; i++) {
  layers.push({
    input: await sharp(`components/assets/logos/${files[i]}`)
      .resize(240, 180, { fit: "contain", background: "#142031" })
      .png()
      .toBuffer(),
    left: (i % 4) * 260 + 10,
    top: Math.floor(i / 4) * 220 + 10,
  });
  layers.push({
    input: Buffer.from(
      `<svg width="240" height="25"><text x="4" y="18" fill="white" font-family="Arial" font-size="14">${files[i]}</text></svg>`,
    ),
    left: (i % 4) * 260 + 10,
    top: Math.floor(i / 4) * 220 + 190,
  });
}
await sharp({
  create: {
    width: 1040,
    height: Math.ceil(files.length / 4) * 220,
    channels: 3,
    background: "#080c12",
  },
})
  .composite(layers)
  .png()
  .toFile("docs/asset-audit.png");
