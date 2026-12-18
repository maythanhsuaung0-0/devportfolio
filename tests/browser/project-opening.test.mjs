import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { openChromium } from './chromium.mjs';

const url = process.env.PORTFOLIO_TEST_URL;
const rows = '.robot-project-list a';

test('project rows highlight, expand into case studies and introduce the walking guide', {
  skip: !url && 'Set PORTFOLIO_TEST_URL to the running portfolio',
  timeout: 30000,
}, async (t) => {
  const send = await openChromium(t);
  async function evaluate(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true });
    assert.equal(exceptionDetails, undefined, result.description);
    return result.value;
  }
  async function until(expression) {
    const deadline = Date.now() + 4400;
    while (Date.now() < deadline) {
      const value = await evaluate(expression);
      if (value) return value;
      await delay(20);
    }
    assert.fail(`Timed out waiting for ${expression}`);
  }
  async function openWork(width, height, mobile = false) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
    await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
    await send('Page.navigate', { url: 'about:blank' });
    await send('Page.navigate', { url: new URL('#experiments', url).href });
    await until("document.querySelector('.scene-1')?.classList.contains('is-active')");
  }
  async function rowCenter(index) {
    return evaluate(`(() => {
      const rect = document.querySelectorAll('${rows}')[${index}].getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    })()`);
  }

  await t.test('desktop hover tint and shared view transition', async () => {
    await openWork(1440, 900);
    const fills = ['rgb(220, 232, 182)', 'rgb(207, 195, 245)', 'rgb(255, 189, 165)'];
    for (const [index, fill] of fills.entries()) {
      const center = await rowCenter(index);
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...center });
      await until(`getComputedStyle(document.querySelectorAll('${rows}')[${index}]).backgroundColor === '${fill}'`);
    }

    const center = await rowCenter(0);
    const href = await evaluate(`document.querySelector('${rows}').pathname`);
    const expanded = await evaluate(`(() => {
      const row = document.querySelector('${rows}');
      window.projectOpening = { sourceWidth: row.getBoundingClientRect().width };
      const start = document.startViewTransition.bind(document);
      document.startViewTransition = callback => {
        const transition = start(callback);
        transition.ready.then(() => {
          const group = getComputedStyle(document.documentElement, '::view-transition-group(project-surface)');
          const title = getComputedStyle(document.documentElement, '::view-transition-group(project-title)');
          window.projectOpening.surface = group.animationName;
          window.projectOpening.surfaceColor = group.backgroundColor;
          window.projectOpening.title = title.animationName;
          window.projectOpening.color = document.querySelector('[data-project-surface]') && getComputedStyle(document.querySelector('[data-project-surface]')).backgroundColor;
          window.projectOpening.robotWaited = !document.querySelector('.delivery-widget')?.hasAttribute('data-playing');
          const widths = [];
          function sample() {
            if (!document.documentElement.hasAttribute('data-project-transition')) return;
            const width = parseFloat(getComputedStyle(document.documentElement, '::view-transition-group(project-surface)').width);
            if (Number.isFinite(width)) widths.push(width);
            requestAnimationFrame(sample);
          }
          sample();
          window.projectOpening.widths = widths;
        }, error => { window.projectOpening.error = error.message; });
        transition.finished.then(() => { window.projectOpening.finished = true; });
        return transition;
      };
      return true;
    })()`);
    assert.ok(expanded);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...center });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...center });
    await until("window.projectOpening.finished && !!document.querySelector('.delivery-widget[data-playing]')");
    const opening = await evaluate('window.projectOpening');
    assert.equal(opening.error, undefined);
    assert.equal(await evaluate('location.pathname'), href);
    assert.match(opening.surface, /project-surface/);
    assert.doesNotMatch(opening.title, /project-title/);
    assert.equal(opening.color, fills[0]);
    assert.equal(opening.surfaceColor, fills[0]);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.robot-detail')).backgroundColor"), fills[0]);
    assert.ok(opening.robotWaited);
    assert.ok(Math.max(...opening.widths) > opening.sourceWidth * 1.5);
    assert.ok(await evaluate("document.querySelector('.delivery-guide').getAnimations().some(({animationName}) => animationName === 'delivery-enter')"));
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.delivery-guide .robot-leg-one')).animationName"), 'delivery-step');
    const guideCenter = "(() => { const guide = document.querySelector('.delivery-guide').getBoundingClientRect(); return guide.left + guide.width / 2; })()";
    const entryEdge = await evaluate("document.querySelector('.delivery-walkway').getBoundingClientRect().left");
    assert.ok(await evaluate(guideCenter) < entryEdge, 'the guide starts beyond the left edge');
    await until(`${guideCenter} > ${entryEdge + 50}`);

    await evaluate(`(() => {
      window.projectOpening = {};
      window.scrollTo(0, 500);
      document.querySelector('.detail-footer a').click();
    })()`);
    await until("window.projectOpening.finished && !!document.querySelector('.scene-1.is-active')");
    const closing = await evaluate('window.projectOpening');
    assert.equal(closing.error, undefined);
    assert.match(closing.surface, /project-surface/);
    assert.equal(closing.color, fills[0]);
    assert.equal(closing.surfaceColor, fills[0]);
    assert.ok(Math.max(...closing.widths) > Math.min(...closing.widths) * 1.5, 'the fullscreen surface shrinks');
    assert.equal(await evaluate('document.activeElement.pathname'), href);
  });

  await t.test('touch opens a project and plays the same entrance', async () => {
    await openWork(390, 844, true);
    const href = await evaluate(`document.querySelectorAll('${rows}')[1].pathname`);
    const center = await rowCenter(1);
    await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [center] });
    await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await until("!!document.querySelector('.delivery-widget[data-playing]')");
    assert.equal(await evaluate('location.pathname'), href);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.delivery-guide')).animationName"), 'delivery-enter');
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.robot-detail')).backgroundColor"), 'rgb(207, 195, 245)');
    await evaluate("document.querySelector('.detail-header a').click()");
    await until("!!document.querySelector('.scene-1.is-active') && !document.documentElement.hasAttribute('data-project-transition')");
    assert.equal(await evaluate('document.activeElement.pathname'), href);
  });

  await t.test('keyboard opens the case study with reduced motion', async () => {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await openWork(1440, 900);
    await evaluate(`document.querySelectorAll('${rows}')[2].focus()`);
    const enter = { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 };
    await send('Input.dispatchKeyEvent', { type: 'keyDown', text: '\r', ...enter });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', ...enter });
    await until("!!document.querySelector('.robot-detail')");
    assert.equal(await evaluate("document.documentElement.hasAttribute('data-project-transition')"), false);
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.robot-detail')).backgroundColor"), 'rgb(255, 189, 165)');
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.delivery-guide')).animationName"), 'none');
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.delivery-guide')).opacity"), '1');
  });
});
