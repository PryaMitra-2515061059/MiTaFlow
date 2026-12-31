// Stamp the service-worker cache with the current deployment revision.
// Works on GitHub Actions and Vercel; falls back to a timestamp for local builds.
const fs = require('fs');
const path = require('path');

const serviceWorkerPath = path.join(__dirname, '..', 'sw.js');
const revision =
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.GITHUB_SHA ||
  process.env.BUILD_ID ||
  `local-${Date.now()}`;

const version = revision.slice(0, 12).replace(/[^a-zA-Z0-9_-]/g, '');
let source = fs.readFileSync(serviceWorkerPath, 'utf8');

if (!source.includes("const CACHE_VERSION = 'BUILD_VERSION';")) {
  throw new Error('Penanda CACHE_VERSION tidak ditemukan. Periksa sw.js sebelum build.');
}

source = source.replace(
  "const CACHE_VERSION = 'BUILD_VERSION';",
  `const CACHE_VERSION = '${version}';`
);

fs.writeFileSync(serviceWorkerPath, source, 'utf8');
console.log(`MiTaFlow cache version: ${version}`);
