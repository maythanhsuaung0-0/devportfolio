import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { openChromium } from './chromium.mjs';

const url = process.env.PORTFOLIO_TEST_URL;
const title = "document.querySelector('.notebook-current h3')?.textContent";
const position = "Number(document.querySelector('.robot-stage')?.style.getPropertyValue('--progress'))";
const fold = "document.querySelector('.notebook-turn')";
const next = "document.querySelector('[aria-label=\"Next notebook page\"]')";
const previous = "document.querySelector('[aria-label=\"Previous notebook page\"]')";
const chapter = label => `Array.from(document.querySelectorAll('.notebook-chapters button')).find(button => button.textContent.trim().endsWith(${JSON.stringify(label)}))`;

test('About notebook turns pages in place and stays connected to the portfolio', {
  skip: !url && 'Set PORTFOLIO_TEST_URL to the running portfolio',
  timeout: 40000,
}, async t => {
  const send = await openChromium(t);
  async function evaluate(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    assert.equal(exceptionDetails, undefined, result.description);
    return result.value;
  }

  async function until(expression) {
    const deadline = Date.now() + 4000;
    while (Date.now() < deadline) {
      if (await evaluate(expression)) return;
      await delay(25);
    }
    assert.fail(`Timed out waiting for ${expression}. Page: ${await evaluate(title)}, scene: ${await evaluate(position)}.`);
  }

  async function resize(width, height) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  }

  async function goTo(fragment) {
    await send('Page.navigate', { url: 'about:blank' });
    await send('Page.navigate', { url: new URL(fragment, url).href });
    await until(`${position} === 2 && !!document.querySelector('.notebook-companion[data-docked]')`);
  }

  async function page(expected) {
    await until(`${title} === ${JSON.stringify(expected)} && !${fold}`);
  }

  await t.test('the closed cover opens directly to chapter pairs and turns both printed sides', async () => {
    await resize(1440, 900);
    await goTo('#about');
    assert.equal(await evaluate("document.querySelector('.about-notebook').dataset.closed"), 'true');
    assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.notebook-cover .notebook-chapter-name'), label => label.textContent)"), ['Story', 'Work', 'Study']);
    assert.equal(await evaluate("document.querySelectorAll('.notebook-sheet[data-side=right]').length"), 6);
    assert.equal(await evaluate("document.querySelector('[data-kind=cover] [data-face=back] h3').textContent"), 'How it started');
    assert.equal(await evaluate("document.querySelector('[data-leaf=\"1\"] [data-face=front] h3').textContent"), 'How I learn');
    const opening = await evaluate(`(async () => {
      const root = document.querySelector('.notebook-physical');
      const sheets = Array.from(root.querySelectorAll('.notebook-sheet'));
      const binding = root.querySelector('.notebook-binding');
      ${chapter('Story')}.click();
      const samples = [];
      const deadline = performance.now() + 3000;
      while (performance.now() < deadline) {
        await new Promise(resolve => requestAnimationFrame(resolve));
        samples.push({
          left: Number(root.dataset.leftSheets), right: Number(root.dataset.rightSheets),
          moving: root.querySelectorAll('.notebook-sheet[data-side=turn]').length,
          shift: parseFloat(binding.style.getPropertyValue('--spine-offset')),
          sameSheets: sheets.every((sheet, i) => sheet === root.querySelectorAll('.notebook-sheet')[i])
        });
        if (!document.querySelector('.notebook-turn') && Number(root.dataset.leftSheets) === 1) break;
      }
      return samples;
    })()`);
    assert.ok(opening.some(frame => frame.moving === 1), 'only the cover turns to the first written spread');
    assert.ok(opening.every(frame => frame.moving <= 1), 'no introductory leaves turn');
    assert.ok(opening.some(frame => frame.right < 6 && frame.shift < 0), 'the book expands as the cover lifts');
    assert.ok(opening.every(frame => frame.sameSheets), 'the stack contains the same persistent sheets');
    await until("document.querySelector('.notebook-cover') === null");
    await page('How it started');
    assert.equal(await evaluate("document.querySelector('.notebook-reader .notebook-current h3').textContent"), 'How I learn');
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.notebook-current .notebook-story')).fontSize"), '15px');
    assert.match(await evaluate("getComputedStyle(document.querySelector('.notebook-current .notebook-story')).fontFamily"), /Kalam/);
    const bounds = "JSON.stringify(document.querySelector('.about-notebook').getBoundingClientRect())";
    const initial = await evaluate(bounds);
    await evaluate(`${next}.click(); ${next}.click();`);
    await until(`${fold}?.dataset.direction === 'forward'`);
    assert.equal(await evaluate("document.querySelector('.notebook-turn .notebook-back-print h3').textContent"), 'Outside of coding');
    await page('Outside of coding');
    assert.ok(await evaluate("!!document.querySelector('.notebook-reader .notebook-current .notebook-doodles')"));
    const corner = await evaluate("document.querySelector('.notebook-corner-previous').getBoundingClientRect().toJSON()");
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: corner.left + 10, y: corner.bottom - 10 });
    await until("getComputedStyle(document.querySelector('.notebook-corner-previous'), '::after').transform !== 'none'");
    await evaluate("document.querySelector('.notebook-corner-previous').click()");
    await page('How it started');
    assert.equal(await evaluate(bounds), initial);
    await evaluate(`${chapter('Work')}.click()`);
    await page('Programming Tutor');
    assert.equal(await evaluate("document.querySelector('.notebook-reader .notebook-current h3').textContent"), 'Summer Technical Intern');
    await evaluate(`${next}.click()`);
    await page('Software Developer Resident');
    await evaluate("document.querySelector('.notebook-corner-next').click()");
    await page('Software Engineer Intern');
    assert.ok(await evaluate("!!document.querySelector('.notebook-reader .notebook-current .notebook-doodles')"));
    await evaluate(`${chapter('Study')}.click()`);
    await page('Bachelor’s Degree');
    assert.equal(await evaluate("document.querySelector('.notebook-reader .notebook-current h3').textContent"), 'Diploma in Information Technology');
    assert.equal(await evaluate("!!document.querySelector('.notebook-current .notebook-doodles')"), false);
    assert.equal(await evaluate("document.querySelector('.notebook-close').textContent"), 'Close book');
    assert.equal(await evaluate(`!!${next}`), false);
    assert.equal(await evaluate("!!document.querySelector('.notebook-corner-next')"), false);
    await evaluate("document.querySelector('.notebook-close').click()");
    await until("document.querySelectorAll('.notebook-sheet[data-side=turn]').length >= 2");
    await until("document.querySelector('.about-notebook').dataset.closed === 'true'");
    await evaluate(`${chapter('Study')}.click()`);
    await page('Bachelor’s Degree');
    await evaluate(`${chapter('Story')}.click()`);
    await until("document.querySelectorAll('.notebook-sheet[data-side=turn]').length >= 2");
    await page('How it started');
  });

  await t.test('tablet keeps the spread and wheel travel restores the saved pair', async () => {
    await resize(820, 850);
    const adjacent = await evaluate("Math.abs(document.querySelector('.notebook-reader').getBoundingClientRect().left - document.querySelector('.notebook-left').getBoundingClientRect().right) < 2");
    assert.ok(adjacent);
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 530, y: 420, deltaY: 900, deltaX: 0 });
    await until(`${position} === 3 && !document.querySelector('.notebook-companion[data-docked]')`);
    await evaluate("document.querySelectorAll('.robot-header nav button')[2].click()");
    await until(`${position} === 2 && !!document.querySelector('.notebook-companion[data-docked]')`);
    await page('How it started');
    await goTo('#about');
    await page('How it started');
    assert.equal(await evaluate("!!document.querySelector('.notebook-close')"), false);
    await evaluate(`${previous}.click()`);
    await until("document.querySelector('.about-notebook').dataset.closed === 'true'");
  });

  await t.test('legacy Journey opens Work and reduced motion can close and reopen the cover', async () => {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await resize(390, 844);
    await goTo('#journey');
    await page('Programming Tutor');
    await evaluate(`${chapter('Study')}.click()`);
    await page('Bachelor’s Degree');
    await evaluate("document.querySelector('.notebook-close').click()");
    await until("document.querySelector('.about-notebook').dataset.closed === 'true'");
    await evaluate(`${chapter('Study')}.click()`);
    await page('Bachelor’s Degree');
    assert.equal(await evaluate(position), 2);
  });
});
