import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openChromium } from './chromium.mjs';

const url = process.env.PORTFOLIO_TEST_URL;

test('Contact guide stays in front of the chair and lands in the seated position', {
  skip: !url && 'Set PORTFOLIO_TEST_URL to the running portfolio',
  timeout: 30000,
}, async (t) => {
  const send = await openChromium(t);

  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await t.test(`${width}×${height}`, async () => {
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: 'about:blank' });
      await send('Page.navigate', { url: new URL('#about', url).href });
      const { result, exceptionDetails } = await send('Runtime.evaluate', {
        expression: `(${observeArrival})()`,
        awaitPromise: true,
        returnByValue: true,
      });
      assert.equal(exceptionDetails, undefined, result.description);
      const { frames, coffeeReached, walkingShoeFills } = result.value;
      assert.deepEqual(walkingShoeFills, ['rgb(245, 243, 234)', 'rgb(245, 243, 234)']);
      const stood = frames.findIndex(frame => frame.standing && frame.inFront && Math.abs(frame.groundGap - 3) < 1);
      const jumped = frames.findIndex(frame => frame.standing && frame.inFront && frame.groundGap < -10);
      const seated = frames.findIndex(frame => frame.seated);
      assert.ok(stood >= 0 && jumped > stood && seated > jumped, 'guide stands, hops and sits in order');
      assert.ok(frames.every(frame => frame.standing !== frame.seated), 'one pose visible throughout arrival');
      const { landingBody, seatBody } = frames[seated];
      assert.ok(Math.abs(landingBody.x - seatBody.x) < 1 && Math.abs(landingBody.y - seatBody.y) < 1,
        `the body lines up across the handoff: ${JSON.stringify({ landingBody, seatBody })}`);
      assert.ok(Math.abs(landingBody.width - seatBody.width) < 1, 'the body size matches across the handoff');
      assert.equal(coffeeReached, true, 'the guide continues to the coffee pose');
    });
  }
});

async function observeArrival() {
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const stage = () => document.querySelector('.robot-stage');
  const deadline = performance.now() + 7000;
  while (stage()?.style.getPropertyValue('--progress') !== '2') {
    if (performance.now() > deadline) throw new Error('About scene did not load');
    await frame();
  }

  const actor = stage().querySelector('.robot-actor');
  const coffee = stage().querySelector('.robot-coffee');
  const seated = coffee.querySelector('.coffee-seated');
  const cup = coffee.querySelector('.coffee-cup');
  const orangeBody = 'rect[fill="#ff5c35"]';
  const standingBody = actor.querySelector(`.robot-front ${orangeBody}`);
  const seatedBody = seated.querySelector(orangeBody);
  const shoe = actor.querySelector('.robot-front rect[x="118"]');
  const walkingShoes = actor.querySelectorAll('.robot-leg-one rect, .robot-leg-two rect');
  const ground = coffee.querySelector('svg > ellipse');
  const frames = [];
  let walkingShoeFills;
  stage().querySelector('nav button:last-child').click();
  while (performance.now() < deadline) {
    await frame();
    const progress = Number(stage().style.getPropertyValue('--progress'));
    if (!walkingShoeFills && actor.classList.contains('walking')) {
      walkingShoeFills = Array.from(walkingShoes, shoe => getComputedStyle(shoe).fill);
    }
    if (progress < 3) continue;
    const isSeated = getComputedStyle(seated).visibility === 'visible';
    frames.push({
      standing: getComputedStyle(actor).opacity === '1',
      inFront: Number(getComputedStyle(actor).zIndex) > Number(getComputedStyle(coffee).zIndex),
      seated: isSeated,
      groundGap: shoe.getBoundingClientRect().bottom - ground.getBoundingClientRect().y - ground.getBoundingClientRect().height / 2,
      landingBody: isSeated ? standingBody.getBoundingClientRect().toJSON() : null,
      seatBody: isSeated ? seatedBody.getBoundingClientRect().toJSON() : null,
    });
    if (isSeated) break;
  }

  while (performance.now() < deadline && cup.getAttribute('transform') !== 'translate(201 116)') await frame();
  return { frames, walkingShoeFills, coffeeReached: cup.getAttribute('transform') === 'translate(201 116)' };
}
