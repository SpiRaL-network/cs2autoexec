// Drives the real CS2Config.exe on Windows, on a fake Steam folder: load, edit, apply, check the disk.
//   node test/ui/app.mjs <CS2Config.exe> <screenshot dir>
import { execSync, spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const [exe, shots] = process.argv.slice(2).map(p => path.resolve(p));
const root = mkdtempSync(path.join(tmpdir(), 'cs2config-')), steam = path.join(root, 'steam');
const cfg = path.join(steam, 'steamapps/common/Counter-Strike Global Offensive/game/csgo/cfg'), user = path.join(steam, 'userdata/100/730/local/cfg');
mkdirSync(cfg, { recursive: true }); mkdirSync(user, { recursive: true }); mkdirSync(shots, { recursive: true });
for (const f of ['cs2_machine_convars.vcfg', 'cs2_user_convars_0_slot0.vcfg', 'cs2_user_keys_0_slot0.vcfg', 'cs2_video.txt']) cpSync('test/fixtures/' + f, path.join(user, f));
writeFileSync(path.join(cfg, 'autoexec.cfg'), 'cl_crosshair_gap "0"\n');
const port = 9333; // set through the WebView2 policy, see build.yml
async function open() {
  const app = spawn(exe, { env: { ...process.env, CS2CONFIG_TEST: root }, stdio: 'inherit' });
  let browser;
  app.on('exit', code => console.log('app exit', code));
  for (let i = 0; !browser; i++) try { browser = await chromium.connectOverCDP('http://127.0.0.1:' + port); } catch (e) { if (i > 60) { console.log(execSync('powershell -c "Get-CimInstance Win32_Process | ? Name -match \'CS2|webview\' | % CommandLine"').toString()); throw e; } await new Promise(r => setTimeout(r, 500)); }
  let page;
  for (let i = 0; !(page = browser.contexts().flatMap(c => c.pages()).find(p => p.url().includes('wails'))); i++) {
    if (i > 60) throw Error('no page: ' + browser.contexts().flatMap(c => c.pages()).map(p => p.url()));
    await new Promise(r => setTimeout(r, 500));
  }
  page.on('pageerror', e => console.log('page error', e.message));
  await page.waitForFunction(() => document.querySelectorAll('.row').length > 3);
  return { app, page, close: async () => { const done = new Promise(r => app.once('exit', r)); await browser.close().catch(() => {}); app.kill(); await done; } };
}
let run = await open(), { page } = run;
await page.locator('#tabs button').nth(4).click();
const gap = page.locator('input[type=number]').nth(3);
assert.equal(await gap.inputValue(), '1');
await gap.fill('3'); await gap.press('Tab');
await page.screenshot({ path: path.join(shots, 'crosshair.png') });
await page.locator('#tabs button').nth(5).click(); await page.screenshot({ path: path.join(shots, 'practice.png') });
await page.locator('#apply').click(); await page.locator('dialog[open]').waitFor(); await page.screenshot({ path: path.join(shots, 'apply.png') });
await page.locator('dialog .primary').click();
for (let i = 0; i < 40 && !existsSync(path.join(cfg, 'practice_kz.cfg')); i++) await new Promise(r => setTimeout(r, 100));
await new Promise(r => setTimeout(r, 500));
assert.match(readFileSync(path.join(cfg, 'autoexec.cfg'), 'utf8'), /cl_crosshair_gap\s+"3"/);
for (const f of ['practice.cfg', 'practice_bhop.cfg', 'practice_surf.cfg', 'practice_kz.cfg']) assert.ok(existsSync(path.join(cfg, f)), f);
assert.equal(readFileSync(path.join(user, 'cs2_video.txt'), 'utf8'), readFileSync('test/fixtures/cs2_video.txt', 'utf8'));
await run.close();
run = await open(); page = run.page; // reopened before the game saved: the applied value is shown
await page.locator('#tabs button').nth(4).click();
assert.equal(await page.locator('input[type=number]').nth(3).inputValue(), '3');
await page.locator('#apply').click(); await page.locator('dialog[open]').waitFor();
await page.locator('dialog .actions button').nth(1).click(); // restore
for (let i = 0; i < 40 && existsSync(path.join(cfg, 'practice.cfg')); i++) await new Promise(r => setTimeout(r, 100));
await new Promise(r => setTimeout(r, 300));
assert.equal(readFileSync(path.join(cfg, 'autoexec.cfg'), 'utf8'), 'cl_crosshair_gap "0"\n');
await run.close();
console.log('ok'); process.exit(0);
