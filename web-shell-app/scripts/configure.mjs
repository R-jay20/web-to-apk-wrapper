import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const configPath = join(root, 'shell.config.json');
const brandDir = join(root, 'brand');
const brandIconPath = join(brandDir, 'icon.png');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--name') args.name = argv[++i];
    else if (arg === '--url') args.url = argv[++i];
    else if (arg === '--icon') args.icon = argv[++i];
    else if (arg === '--package') args.package = argv[++i];
    else if (arg === '--slug') args.slug = argv[++i];
    else if (arg === '--splash-bg') args.splashBg = argv[++i];
    else if (arg === '--help' || arg === '-h') args.help = true;
  }
  return args;
}

function printHelp() {
  console.log(`Usage: npm run configure -- [options]

Options:
  --name      App display name (required)
  --url       Website URL to load (required)
  --icon      Path to source PNG icon, min 512x512 recommended (required)
  --package   Android package id e.g. com.example.app (required)
  --slug      Expo slug (optional, derived from name)
  --splash-bg Splash/adaptive icon background hex color (default: #FFFFFF)

Example:
  npm run configure -- --name "Acme Portal" --url "https://acme.com" --icon "./brand/acme.png" --package "com.norsamelco.acme"
`);
}

function normalizeUrl(input) {
  const trimmed = input.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function isValidUrl(input) {
  const normalized = normalizeUrl(input);
  if (!/^https?:\/\/.+/i.test(normalized)) return false;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidName(name) {
  return name.trim().length > 0;
}

function isValidPackageId(pkg) {
  return /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/i.test(pkg.trim());
}

function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function loadExistingConfig() {
  if (!existsSync(configPath)) return {};
  return JSON.parse(readFileSync(configPath, 'utf8'));
}

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printHelp();
    return;
  }

  const existing = loadExistingConfig();
  const name = args.name ?? existing.appName;
  const url = args.url ?? existing.url;
  const iconArg = args.icon ?? existing.iconSource;
  const androidPackage = args.package ?? existing.androidPackage;
  const splashBackgroundColor = args.splashBg ?? existing.splashBackgroundColor ?? '#FFFFFF';
  const slug = args.slug ?? (args.name ? slugify(args.name) : existing.slug ?? slugify(name ?? ''));

  const missing = [];
  if (!name) missing.push('--name');
  if (!url) missing.push('--url');
  if (!iconArg) missing.push('--icon');
  if (!androidPackage) missing.push('--package');

  if (missing.length > 0) {
    console.error(`Missing required options: ${missing.join(', ')}`);
    printHelp();
    process.exit(1);
  }

  if (!isValidName(name)) {
    console.error('Invalid app name.');
    process.exit(1);
  }

  if (!isValidUrl(url)) {
    console.error('Invalid URL. Use http:// or https://');
    process.exit(1);
  }

  if (!isValidPackageId(androidPackage)) {
    console.error('Invalid Android package id. Example: com.example.myapp');
    process.exit(1);
  }

  const iconSource = resolve(root, iconArg.replace(/^\.\//, ''));
  if (!existsSync(iconSource)) {
    console.error(`Icon file not found: ${iconSource}`);
    process.exit(1);
  }

  if (!existsSync(brandDir)) {
    mkdirSync(brandDir, { recursive: true });
  }

  copyFileSync(iconSource, brandIconPath);
  console.log(`Copied icon to brand/icon.png`);

  const config = {
    appName: name.trim(),
    slug: slug || slugify(name),
    url: normalizeUrl(url),
    androidPackage: androidPackage.trim(),
    iconSource: './brand/icon.png',
    splashBackgroundColor,
  };

  writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
  console.log(`Updated shell.config.json`);

  const result = spawnSync(process.execPath, [join(__dirname, 'generate-assets.mjs')], {
    cwd: root,
    stdio: 'inherit',
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  console.log('\nConfiguration complete. Next steps:');
  console.log('  npx expo prebuild --platform android   (if android/ folder missing)');
  console.log('  npm run build:apk');
}

main();
