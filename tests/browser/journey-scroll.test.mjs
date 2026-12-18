import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { openChromium } from './chromium.mjs';

const url = process.env.PORTFOLIO_TEST_URL;
const progress = "Number(document.querySelector('.robot-stage')?.style.getPropertyValue('--progress'))";
const arrived = "!!document.querySelector('.robot-actor.arrived')";

test('journey wheel, touch and header navigation work without bottom controls', {
  skip: !url && 'Set PORTFOLIO_TEST_URL to the running portfolio',
  timeout: 55000,
}, async (t) => {
  const send = await openChromium(t);

  async function evaluate(expression) {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    assert.equal(exceptionDetails, undefined, result.description);
    return result.value;
  }

  async function until(expression) {
    const deadline = Date.now() + 3000;
    while (Date.now() < deadline) {
      if (await evaluate(expression)) return;
      await delay(20);
    }
    assert.fail(`Timed out waiting for ${expression}. Progress was ${await evaluate(progress)}`);
  }

  async function open(width, height, hash = '') {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: 'about:blank' });
    await send('Page.navigate', { url: new URL(hash || '/', url).href });
    await until("!!document.querySelector('.robot-stage')?.style.getPropertyValue('--progress')");
  }

  const wheel = (deltaY, x = 700, y = 680) => send('Input.dispatchMouseEvent', {
    type: 'mouseWheel', deltaY, deltaX: 0, x, y,
  });

  await t.test('fast burst stops at Work and reversing mid-settle returns there', async () => {
    await open(1440, 900);
    for (let n = 0; n < 8; n++) {
      await wheel(2000);
      await delay(45);
      assert.ok(await evaluate(`${progress} <= 1 && !(${arrived})`));
    }
    await until(`${progress} === 1 && ${arrived}`);

    const robotLeft = "document.querySelector('.robot-actor').getBoundingClientRect().left";
    for (const [start, end] of [[1.2, 1.3], [1.64, 1.77]]) {
      await wheel(240);
      await until(`${progress} > ${start} && ${progress} < ${end}`);
      await evaluate(`window.addEventListener('wheel', () => {
        window.reversalStart = { progress: ${progress}, x: ${robotLeft} };
      }, { capture: true, once: true })`);
      await wheel(-180);
      const { progress: before, x: beforeX } = await evaluate('window.reversalStart');
      await until("document.querySelector('.robot-actor .robot-jump').getAnimations().length > 0");
      assert.ok(await evaluate(progress) <= before);
      await until(`${progress} < ${before - 0.025}`);
      if (before < 1.5 || await evaluate(progress) > 1.5) {
        assert.ok(await evaluate(robotLeft) > beforeX, 'the guide retraces the same side');
      }
      await until(`${progress} === 1 && ${arrived}`);
    }
  });

  await t.test('native scroll position survives a resize while touch is held', async () => {
    await open(1440, 900, '#experiments');
    await evaluate(`(() => {
      const viewport = document.querySelector('.robot-scroll');
      viewport.dispatchEvent(new TouchEvent('touchstart'));
      viewport.scrollTop = viewport.clientHeight * 1.46;
    })()`);
    await delay(260);
    assert.equal(await evaluate(progress), 1.46);
    await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 764, deviceScaleFactor: 1, mobile: false });
    await delay(160);
    assert.equal(await evaluate(progress), 1.46);
    await evaluate("document.querySelector('.robot-scroll').dispatchEvent(new TouchEvent('touchend'))");
    await until(`${progress} === 2 && ${arrived}`);
  });

  await t.test('a native mobile swipe reaches Work', async () => {
    await send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await open(390, 844, '#top');
    const startingY = await evaluate(`(() => {
      const rect = document.querySelector('.scene-0 .robot-scene-copy').getBoundingClientRect();
      return Math.round(rect.top + rect.height / 2);
    })()`);
    const touch = (type, y) => send('Input.dispatchTouchEvent', {
      type, touchPoints: y === undefined ? [] : [{ x: 190, y }],
    });
    await touch('touchStart', startingY);
    for (const distance of [45, 80, 125, 170]) {
      await touch('touchMove', startingY - distance);
      await delay(65);
    }
    assert.ok(await evaluate(`${progress} > 0 && ${progress} < 1`));
    await delay(250);
    assert.ok(await evaluate(`${progress} > 0 && ${progress} < 1`));
    await touch('touchEnd');
    await until(`${progress} === 1 && ${arrived}`);
  });

  await t.test('keyboard destinations respect reduced motion', async () => {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await evaluate(`(() => {
      const main = document.querySelector('.robot-portfolio');
      main.focus({ preventScroll: true });
      main.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    })()`);
    assert.equal(await evaluate(progress), 0);
    await until(arrived);
    await evaluate("document.querySelector('.robot-portfolio').dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }))");
    assert.equal(await evaluate(progress), 3);
    await until("document.querySelector('.coffee-cup').getAttribute('transform') === 'translate(201 116)'");
  });

  await t.test('Work list and project detail scroll independently', async () => {
    await send('Emulation.setEmulatedMedia', { features: [] });
    await send('Emulation.setTouchEmulationEnabled', { enabled: false });
    await open(390, 500, '#experiments');
    await until(`${progress} === 1`);
    const { x, y, href } = await evaluate(`(() => {
      const list = document.querySelector('.robot-project-list');
      const rect = list.getBoundingClientRect();
      return { x: rect.left + 20, y: rect.top + 20, href: list.querySelector('a').href };
    })()`);
    await wheel(150, x, y);
    await until("document.querySelector('.robot-project-list').scrollTop > 0");
    assert.equal(await evaluate(progress), 1);

    await send('Page.navigate', { url: href });
    await until("!!document.querySelector('.robot-detail')");
    await wheel(350, 200, 300);
    await until('window.scrollY > 0');
  });

  await t.test('header navigation uses the closest edges on desktop and mobile', async () => {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      await open(width, height, '#top');
      assert.equal(await evaluate("document.querySelector('.robot-brand').textContent"), 'May Aung');
      const bottomControls = '.robot-controls, input[type="range"], button[aria-label="Next scene"], button[aria-label="Previous scene"]';
      assert.equal(await evaluate(`!!document.querySelector(${JSON.stringify(bottomControls)})`), false);
      for (const [from, to] of [[0, 1], [1, 2], [2, 3], [3, 2], [2, 1], [1, 0]]) {
        const samples = await evaluate(`(${observeEdgeTravel})(${from}, ${to})`);
        const exitRight = from % 2 === 0;
        const route = `${width}×${height}, ${from} → ${to}`;
        const handoff = samples.filter(sample => Math.abs(sample.phase - 0.5) < 0.000001);
        const departure = samples.filter(sample => sample.phase <= 0.499999);
        const arrival = samples.filter(sample => sample.phase >= 0.500001);
        assert.ok(handoff.every(sample => sample.left >= 1 || sample.right <= 0), `${route} changes sides out of view`);
        assert.ok(departure.length > 0 && arrival.length > 0, `${route} animates on both sides`);
        assert.ok(departure.every(sample => exitRight ? sample.center >= 0.765 : sample.center <= 0.235), `${route} leaves on the current circle side`);
        const wrongSide = arrival.filter(sample => exitRight ? sample.center > 0.235 : sample.center < 0.765);
        assert.deepEqual(wrongSide, [], `${route} enters on the next circle side`);
        const walking = samples.filter(sample => sample.phase > 0.1 && sample.phase < 0.9);
        assert.ok(walking.every(sample => sample.facing === (exitRight ? 'right' : 'left')), `${route} faces the actual travel direction`);
      }
      const [outgoing, incoming] = await evaluate(`(async () => {
        const stage = document.querySelector('.robot-stage');
        const actor = stage.querySelector('.robot-actor');
        const viewport = document.querySelector('.robot-scroll');
        viewport.dispatchEvent(new TouchEvent('touchstart'));
        const measure = async progress => {
          viewport.scrollTop = viewport.clientHeight * progress;
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const stageRect = stage.getBoundingClientRect();
          const actorRect = actor.getBoundingClientRect();
          return { left: actorRect.left - stageRect.right, right: actorRect.right - stageRect.left };
        };
        const samples = [await measure(0.498), await measure(0.502)];
        viewport.dispatchEvent(new TouchEvent('touchcancel'));
        return samples;
      })()`);
      assert.ok(outgoing.left >= 0 && incoming.right <= 0, `${width}×${height} wraps while fully offscreen`);
    }
  });

  await t.test('scene transitions and project navigation keep the same scrollbar gutter', async () => {
    await open(1440, 900, '#top');
    const bounds = `(() => {
      const header = document.querySelector('.robot-header, .detail-header').getBoundingClientRect();
      const surface = document.querySelector('.robot-stage, .robot-detail');
      return { left:header.left, right:header.right, width:surface.clientWidth,
        scrollbarWidth:getComputedStyle(document.documentElement).scrollbarWidth };
    })()`;
    const home = await evaluate(bounds);
    assert.notEqual(home.scrollbarWidth, 'none');
    for (const [from, to] of [[0, 1], [1, 2], [2, 3]]) {
      const samples = await evaluate(`(${observeEdgeTravel})(${from}, ${to})`);
      assert.ok(samples.every(sample => sample.width === home.width), 'stage width stays fixed throughout the transition');
      assert.deepEqual(await evaluate(bounds), home, 'the header and gutter stay fixed at each scene');
    }

    await evaluate("document.querySelector('.robot-header nav button:nth-child(2)').click()");
    await until(`${progress} === 1 && ${arrived}`);
    await evaluate("document.querySelector('.robot-project-list a').click()");
    await until("!!document.querySelector('.detail-header')");
    assert.deepEqual(await evaluate(bounds), home, 'the case study uses the same page width');
    assert.equal(await evaluate("document.querySelector('.robot-brand').textContent"), 'May Aung');
    assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.detail-footer a'), link => link.textContent.trim())"), ['← All projects']);
    await evaluate("document.querySelector('.detail-header a:first-child').click()");
    await until(`${progress} === 1 && ${arrived}`);
    assert.deepEqual(await evaluate(bounds), home, 'the return to Work uses the same page width');
  });
});

async function observeEdgeTravel(from, to) {
  const stage = document.querySelector('.robot-stage');
  const actor = stage.querySelector('.robot-actor');
  const direction = Math.sign(to - from);
  const samples = [];
  const deadline = performance.now() + 2800;
  stage.querySelectorAll('.robot-header nav button')[to].click();
  while (performance.now() < deadline) {
    await new Promise(resolve => requestAnimationFrame(resolve));
    const phase = (Number(stage.style.getPropertyValue('--progress')) - from) * direction;
    if (phase >= 1) return samples;
    if (phase <= 0) continue;
    const bounds = stage.getBoundingClientRect();
    const rect = actor.getBoundingClientRect();
    const left = (rect.left - bounds.left) / bounds.width;
    const right = (rect.right - bounds.left) / bounds.width;
    samples.push({ phase, left, right, width:stage.clientWidth, center: (left + right) / 2, facing: actor.dataset.facing });
  }
  throw new Error(`Scene ${to} was never reached`);
}
