#!/usr/bin/env node
// Put an iPhone screenshot into the phone frame that every app page uses.
//   node scripts/frame-screenshot.mjs <screenshot.png> <public/apps/.../name.webp>
// The screenshot must not have a frame or a drawn Dynamic Island: both are in design/iphone-frame.png.
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp"; // comes with Next.js

const FRAME = join(dirname(fileURLToPath(import.meta.url)), "../design/iphone-frame.png");
/** The transparent screen inside the frame, in pixels of the frame. */
const SCREEN = { left: 31, top: 27, width: 538, height: 1170 };
/** Less than the corner of the screen, so that the bezel covers the edge of the screenshot. */
const CORNER_RADIUS = 72;
/** A larger difference of the proportions would cut off a visible part of the screenshot. */
const MAX_ASPECT_DIFFERENCE = 0.02;

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("Usage: node scripts/frame-screenshot.mjs <screenshot> <output.webp>");
  process.exit(1);
}

const { width, height } = await sharp(input).metadata();
const aspectDifference = Math.abs(width / height / (SCREEN.width / SCREEN.height) - 1);
if (aspectDifference > MAX_ASPECT_DIFFERENCE) {
  console.error(`${input} is ${width}x${height}. Take a full screenshot of an iPhone with a Dynamic Island, for example 1206x2622.`);
  process.exit(1);
}

const corners = Buffer.from(
  `<svg width="${SCREEN.width}" height="${SCREEN.height}"><rect width="100%" height="100%" rx="${CORNER_RADIUS}"/></svg>`
);
const screen = await sharp(input)
  .resize(SCREEN.width, SCREEN.height, { fit: "cover" })
  .ensureAlpha()
  .composite([{ input: corners, blend: "dest-in" }])
  .png()
  .toBuffer();

const frame = await sharp(FRAME).metadata();
await mkdir(dirname(output), { recursive: true });
await sharp({ create: { width: frame.width, height: frame.height, channels: 4, background: "#00000000" } })
  .composite([{ input: screen, left: SCREEN.left, top: SCREEN.top }, { input: FRAME }])
  .webp({ quality: 88, effort: 6 })
  .toFile(output);
console.log(output);
