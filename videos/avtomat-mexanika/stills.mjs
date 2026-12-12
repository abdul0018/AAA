import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'path';
const times = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell', chromiumOptions: {gl: 'angle'}});
const composition = await selectComposition({serveUrl, id: 'AvtoReel', puppeteerInstance: browser});
for (const t of times) {
  await renderStill({composition, serveUrl, output: `out/st_${t}.png`, frame: Math.round(t * 30), scale: 0.4, puppeteerInstance: browser, chromiumOptions: {gl: 'angle'}});
  console.log('ok', t);
}
await browser.close({silent: true});
