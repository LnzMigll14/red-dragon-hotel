// Turns the logo's cream background into real transparency.
// usage: node scripts/make-transparent.mjs <input.png> <output.png>
import sharp from "sharp";

const [input, output] = process.argv.slice(2);
const BG = [255, 255, 249]; // the logo's background colour (#FFFFF9)
const SOLID = 6;  // this close to the background = fully transparent
const FADE = 40;  // then fade to fully solid over this range, so edges stay smooth

const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

for (let i = 0; i < data.length; i += 4) {
  // how far this pixel is from the background colour
  const d = Math.max(
    Math.abs(data[i] - BG[0]),
    Math.abs(data[i + 1] - BG[1]),
    Math.abs(data[i + 2] - BG[2]),
  );
  const a = Math.min(1, Math.max(0, (d - SOLID) / FADE));

  // Edge pixels are part dragon, part cream. Take the cream out of their colour,
  // or they'd leave a pale outline on dark backgrounds.
  if (a > 0 && a < 1) {
    for (let c = 0; c < 3; c++) {
      data[i + c] = Math.min(255, Math.max(0, Math.round((data[i + c] - BG[c] * (1 - a)) / a)));
    }
  }
  data[i + 3] = Math.round(a * 255);
}

await sharp(data, { raw: info }).png().toFile(output);
console.log("saved", output);