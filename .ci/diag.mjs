// Measures the letter and agreement layout in real WebKit (Apple's browser engine) for comparison with Chrome.
import { webkit, devices } from 'playwright';
import fs from 'fs';
const out = 'diag-out'; fs.mkdirSync(out, { recursive: true });
const src = fs.readFileSync('.ci/diag-page.js', 'utf8');
for (const [name, dev] of [['iphone', devices['iPhone 14']], ['ipad', devices['iPad (gen 7)']]]) {
  const browser = await webkit.launch();
  const ctx = await browser.newContext({ ...dev });
  const page = await ctx.newPage();
  const logs = []; page.on('pageerror', e => logs.push('pageerror: ' + e.message));
  await page.goto('http://localhost:8080/manage-knpmu9fi/', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500); await page.click('#lg-preview'); await page.waitForTimeout(2500);
  let r;
  try { r = await page.evaluate(src); } catch (e) { r = { err: String(e) }; }
  r.logs = logs;
  fs.writeFileSync(`${out}/diag-${name}.json`, JSON.stringify(r));
  console.log(name, r.err || '', r.letter && r.letter.height, r.agreementPages);
  await browser.close();
}
