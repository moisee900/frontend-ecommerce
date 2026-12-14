const fs = require('node:fs');
const path = require('node:path');

// Supprime uniquement le cache de développement généré par Next.js.
// Cela évite de réutiliser des chunks Turbopack après un changement de bundler.
const cachePath = path.join(__dirname, '..', '.next', 'dev');

try {
  fs.rmSync(cachePath, { recursive: true, force: true });
} catch (error) {
  console.warn(`Impossible de nettoyer le cache Next.js : ${error.message}`);
}
