import { readFileSync, writeFileSync } from 'node:fs';

// Embed the Expo web export in one file so design reviews can run offline.
function dataUri(asset, mime) {
  return 'data:' + mime + ';base64,' + readFileSync('dist' + asset).toString('base64');
}

const html = readFileSync('dist/index.html', 'utf8');
const scriptTag = /<script src="(\/_expo\/[^"]+\.js)" defer><\/script>/;
const match = html.match(scriptTag);
if (!match) throw new Error('Expected one Expo web bundle in dist/index.html');

const bundle = readFileSync('dist' + match[1], 'utf8').replace(
  /"(\/assets\/[^"]+\.(png|ttf))"/g,
  (_, asset, extension) =>
    JSON.stringify(dataUri(asset, extension === 'ttf' ? 'font/ttf' : 'image/png')),
);
const result = html
  .replace('"/favicon.ico"', JSON.stringify(dataUri('/favicon.ico', 'image/x-icon')))
  .replace(scriptTag, () => '<script>' + bundle.replace(/<\/script/gi, '<\\/script') + '</script>');
writeFileSync('dist/Loop.html', result);
