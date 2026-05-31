import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const assetsDir = join(root, 'assets');
const svgPath = join(assetsDir, 'brand', 'geometric-logo.svg');

const BRAND_BG = '#F0F0F0';
const MONOCHROME = '#121212';

const svgBuffer = readFileSync(svgPath);

async function renderLogo(size) {
  return sharp(svgBuffer).resize(size, size).png().toBuffer();
}

async function renderOnBackground(size, bgColor) {
  const logoSize = Math.round(size * 0.55);
  const logo = await renderLogo(logoSize);
  const offset = Math.round((size - logoSize) / 2);
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: bgColor,
    },
  })
    .composite([{ input: logo, left: offset, top: offset }])
    .png()
    .toBuffer();
}

async function renderForeground(size) {
  const logoSize = Math.round(size * 0.66);
  const logo = await renderLogo(logoSize);
  const offset = Math.round((size - logoSize) / 2);
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: logo, left: offset, top: offset }])
    .png()
    .toBuffer();
}

async function renderMonochrome(size) {
  const logoSize = Math.round(size * 0.66);
  const logo = await sharp(svgBuffer)
    .resize(logoSize, logoSize)
    .grayscale()
    .threshold(128)
    .png()
    .toBuffer();

  const tinted = await sharp(logo)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { data, info } = tinted;
  const rgb = Buffer.from(MONOCHROME.slice(1), 'hex');
  for (let i = 0; i < data.length; i += info.channels) {
    const alpha = data[i];
    if (alpha > 0) {
      data[i] = rgb[0];
      data[i + 1] = rgb[1];
      data[i + 2] = rgb[2];
      data[i + 3] = 255;
    } else {
      data[i + 3] = 0;
    }
  }

  const monoLogo = await sharp(data, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png()
    .toBuffer();

  const offset = Math.round((size - logoSize) / 2);
  return sharp({
    create: {
      width: size,
      height: size,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: monoLogo, left: offset, top: offset }])
    .png()
    .toBuffer();
}

async function writeAsset(filename, buffer) {
  const path = join(assetsDir, filename);
  writeFileSync(path, buffer);
  console.log(`Wrote ${filename}`);
}

async function main() {
  const icon = await renderOnBackground(1024, BRAND_BG);

  const splashLogoSize = Math.round(1024 * 0.55);
  const splashLogo = await renderLogo(splashLogoSize);
  const splashIcon = await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([
      {
        input: splashLogo,
        left: Math.round((1024 - splashLogoSize) / 2),
        top: Math.round((1024 - splashLogoSize) / 2),
      },
    ])
    .png()
    .toBuffer();

  const foreground = await renderForeground(1024);
  const background = await renderOnBackground(1024, BRAND_BG);
  const monochrome = await renderMonochrome(1024);
  const favicon = await renderOnBackground(48, BRAND_BG);

  await writeAsset('icon.png', icon);
  await writeAsset('splash-icon.png', splashIcon);
  await writeAsset('android-icon-foreground.png', foreground);
  await writeAsset('android-icon-background.png', background);
  await writeAsset('android-icon-monochrome.png', monochrome);
  await writeAsset('favicon.png', favicon);

  console.log('Brand assets generated.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
