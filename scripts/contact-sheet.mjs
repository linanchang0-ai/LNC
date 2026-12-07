// 生成 3x3 拼图（带序号），用于让视觉模型批量判断正反面
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const CELL = 420;
const PAD = 8;
const COLS = 3;
const ROWS = 3;

export async function buildSheet(files, outPath) {
  const W = COLS * CELL + (COLS + 1) * PAD;
  const H = ROWS * CELL + (ROWS + 1) * PAD;
  const comps = [];
  for (let i = 0; i < files.length; i += 1) {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const left = PAD + col * (CELL + PAD);
    const top = PAD + row * (CELL + PAD);
    const cell = await sharp(files[i])
      .resize({ width: CELL - 2, height: CELL - 2, fit: "contain", background: "#ffffff" })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 88 })
      .toBuffer();
    comps.push({ input: cell, left, top });
    const label = Buffer.from(
      `<svg width="64" height="44"><rect width="64" height="44" fill="#111111"/><text x="32" y="32" font-family="Arial" font-size="28" font-weight="bold" fill="#ffffff" text-anchor="middle">${i + 1}</text></svg>`,
    );
    comps.push({ input: label, left: left + 6, top: top + 6 });
  }
  await sharp({ create: { width: W, height: H, channels: 3, background: "#d8d8d8" } })
    .composite(comps)
    .jpeg({ quality: 88 })
    .toFile(outPath);
  return { W, H };
}

if (process.argv[1] && process.argv[1].endsWith("contact-sheet.mjs")) {
  const files = process.argv.slice(3);
  await buildSheet(files, process.argv[2]);
}
