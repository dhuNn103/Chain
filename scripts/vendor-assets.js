'use strict';

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const packageRoot = path.join(root, 'node_modules', '@fortawesome', 'fontawesome-free');
const cssSource = path.join(packageRoot, 'css', 'all.min.css');
const fontsSource = path.join(packageRoot, 'webfonts');
const vendorRoot = path.join(root, 'public', 'assets', 'vendor', 'fontawesome');

if (!fs.existsSync(cssSource) || !fs.existsSync(fontsSource)) {
  throw new Error('Font Awesome package is missing. Run npm install to prepare local offline assets.');
}

fs.mkdirSync(path.join(vendorRoot, 'css'), { recursive: true });
fs.copyFileSync(cssSource, path.join(vendorRoot, 'css', 'all.min.css'));
fs.cpSync(fontsSource, path.join(vendorRoot, 'webfonts'), { recursive: true });
const licenseSource = path.join(packageRoot, 'LICENSE.txt');
if (fs.existsSync(licenseSource)) fs.copyFileSync(licenseSource, path.join(vendorRoot, 'LICENSE.txt'));
console.log('Font Awesome assets copied locally for offline use.');
