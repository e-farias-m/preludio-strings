const fs = require('fs');
const assert = require('assert');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('css/styles.css', 'utf8');
const i18n = fs.readFileSync('js/i18n.js', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');

assert.match(html, /class="skip-link"/, 'skip link missing');
assert.match(html, /<main id="app"/, 'main landmark missing');
assert.match(css, /:focus-visible/, 'global focus-visible missing');
assert.match(css, /prefers-reduced-motion: reduce/, 'reduced-motion rule missing');
assert.match(css, /\.skip-link:focus/, 'skip link focus style missing');
assert.match(i18n, /applyLangAttr/, 'html lang updates missing');
assert.match(app, /aria-label="\$\{t\('Back'\)\}"/, 'back button labels missing');
assert.match(app, /aria-label="\$\{t\('Close'\)\}"/, 'close button labels missing');

console.log('a11y: 9 checks passed');
