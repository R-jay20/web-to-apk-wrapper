import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const assetsDir = join(root, 'assets');
const configPath = join(root, 'shell.config.json');

const MONOCHROME = '#121212';

function loadConfig() {
  if (!existsSync(configPath)) {
    throw new Error('shell.config.json not found. Run npm run configure first.');
  }
  return JSON.parse(readFileSync(configPath, 'utf8'));
}

function resolveIconPath(config) {
  const relative = config.iconSource ?? './brand/icon.png';
  const iconPath = join(root, relative.replace(/^\.\//, ''));
  if (!existsSync(iconPath)) {
    throw new Error(`Icon source not found: ${iconPath}`);
  }
  return iconPath;
}

async function loadSourceBuffer(iconPath) {
  return readFileSync(iconPath);
}

async function renderLogo(sourceBuffer, size) {
  return sharp(sourceBuffer)
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
}

async function renderOnBackground(sourceBuffer, size, bgColor) {
  const logoSize = Math.round(size * 0.55);
  const logo = await renderLogo(sourceBuffer, logoSize);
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

async function renderForeground(sourceBuffer, size) {
  const logoSize = Math.round(size * 0.66);
  const logo = await renderLogo(sourceBuffer, logoSize);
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

async function renderMonochrome(sourceBuffer, size) {
  const logoSize = Math.round(size * 0.66);
  const logo = await sharp(sourceBuffer)
    .resize(logoSize, logoSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .grayscale()
    .threshold(128)
    .png()
    .toBuffer();

  const tinted = await sharp(logo).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data, info } = tinted;
  const rgb = Buffer.from(MONOCHROME.slice(1), 'hex');
  for (let i = 0; i < data.length; i += info.channels) {
    const alpha = data[i + 3] ?? data[i];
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
  const config = loadConfig();
  const iconPath = resolveIconPath(config);
  const bgColor = config.splashBackgroundColor ?? '#FFFFFF';
  const sourceBuffer = await loadSourceBuffer(iconPath);

  const icon = await renderOnBackground(sourceBuffer, 1024, bgColor);

  const splashLogoSize = Math.round(1024 * 0.55);
  const splashLogo = await renderLogo(sourceBuffer, splashLogoSize);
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

  const foreground = await renderForeground(sourceBuffer, 1024);
  const background = await renderOnBackground(sourceBuffer, 1024, bgColor);
  const monochrome = await renderMonochrome(sourceBuffer, 1024);
  const favicon = await renderOnBackground(sourceBuffer, 48, bgColor);

  await writeAsset('icon.png', icon);
  await writeAsset('splash-icon.png', splashIcon);
  await writeAsset('android-icon-foreground.png', foreground);
  await writeAsset('android-icon-background.png', background);
  await writeAsset('android-icon-monochrome.png', monochrome);
  await writeAsset('favicon.png', favicon);

  console.log('Assets generated from brand icon.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
