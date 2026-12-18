const sceneCount = 4;
const idleDelay = 160;
const anchorTolerance = 0.003;
const anchorBlendTime = 120;
const scrollDamping = 7.5;
const lastScene = sceneCount - 1;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function journeyPath(progress, margin) {
  const index = Math.min(lastScene - 1, Math.floor(progress));
  const heading = index % 2 === 0 ? 1 : -1;
  const from = heading > 0 ? 0.77 : 0.23;
  const entrance = heading > 0 ? -margin : 1 + margin;
  const legLength = 0.23 + margin;
  const phase = (progress - index) * 2;
  return {
    x: phase < 1 ? from + phase * legLength * heading : entrance + (phase - 1) * legLength * heading,
    distance: progress * 2 * legLength,
    heading,
  };
}

export function wheelTravel(deltaX, deltaY, mode, height) {
  const delta = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
  const units = mode === 1 ? 16 : mode === 2 ? height : 1;
  return clamp(delta * units / height, -1, 1);
}

export function dampScroll(position, target, elapsedMs) {
  const blend = -Math.expm1(-scrollDamping * elapsedMs / 1000);
  return position + (target - position) * blend;
}

export function directionalAnchor(progress, direction, advance = false) {
  const nearest = Math.round(progress);
  if (Math.abs(nearest - progress) < anchorTolerance) {
    return clamp(nearest + (advance ? direction : 0), 0, lastScene);
  }
  return direction === 1 ? Math.ceil(progress) : Math.floor(progress);
}

function usesNativeWheel(target) {
  if (target.closest('input, select, textarea')) return true;
  const nested = target.closest('.robot-project-list');
  const copy = target.closest('.robot-scene-copy');
  return [nested, copy].some(node => node
    && node.scrollHeight > node.clientHeight + 1
    && getComputedStyle(node).overflowY === 'auto');
}

export function createJourneyScroll({ viewport, initialScene, render }) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = Math.max(viewport.clientWidth, 1);
  let height = Math.max(viewport.clientHeight, 1);
  let progress = clamp(initialScene ?? viewport.scrollTop / height, 0, lastScene);
  let expectedTop = viewport.scrollTop;
  let animation = null;
  let wheel = null;
  let frame = 0;
  let timer;
  let direction = 1;
  let touchHeld = false;
  let settled = Math.abs(progress - Math.round(progress)) < anchorTolerance;

  function publish() {
    render({ progress, settled, width, reduced: motion.matches });
  }

  function write(next) {
    progress = next;
    viewport.scrollTop = next * height;
    // Match the offset the browser accepted so pixel rounding cannot look like reversed input.
    expectedTop = viewport.scrollTop;
    publish();
  }

  function queueFrame() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = 0;
    if (!animation) {
      publish();
      return;
    }

    const { target, kind } = animation;
    const elapsed = clamp(now - animation.lastTime, 0, 64);
    animation.lastTime = now;
    const blend = kind === 'settle' ? clamp((now - animation.start) / anchorBlendTime, 0, 1) : 1;
    // Blend in the circle destination from the current wheel target to carry motion through release.
    const eased = blend * blend * (3 - 2 * blend);
    const nextTarget = blend === 1 ? target : animation.fromTarget + (target - animation.fromTarget) * eased;
    const next = dampScroll(progress, nextTarget, elapsed);
    if (blend < 1 || Math.abs(target - next) * height > 1) {
      write(next);
      queueFrame();
      return;
    }
    if (kind === 'settle') settled = true;
    animation = null;
    write(target);
  }

  function go(index, fromTarget = progress) {
    clearTimeout(timer);
    wheel = null;
    const target = clamp(index, 0, lastScene);
    if (animation?.kind === 'settle' && animation.target === target && !motion.matches) return;
    const distance = Math.abs(target - progress);
    if (motion.matches || distance * height <= 1) {
      animation = null;
      settled = true;
      write(target);
      return;
    }
    const now = performance.now();
    animation = {
      kind: 'settle',
      fromTarget,
      target,
      start: now,
      lastTime: animation?.lastTime ?? now,
    };
    direction = Math.sign(target - progress);
    settled = false;
    publish();
    queueFrame();
  }

  function scheduleSettle() {
    clearTimeout(timer);
    if (touchHeld) return;
    timer = setTimeout(() => go(wheel?.boundary ?? directionalAnchor(progress, direction), wheel?.target), idleDelay);
  }

  function onWheel(event) {
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || !event.target.closest) return;
    if (usesNativeWheel(event.target)) return;

    // Read deltaMode first so browsers report deltaX/Y in the matching units.
    const { deltaMode, deltaX, deltaY } = event;
    const amount = wheelTravel(deltaX, deltaY, deltaMode, height);
    if (!amount) return;
    event.preventDefault();
    const nextDirection = Math.sign(amount);
    if (!wheel || nextDirection !== direction) {
      if (wheel && Math.abs(amount * height) < 1.5) return;
      direction = nextDirection;
      wheel = { target: progress, boundary: directionalAnchor(progress, direction, true) };
    }
    wheel.target = direction > 0 ? Math.min(wheel.boundary, wheel.target + amount) : Math.max(wheel.boundary, wheel.target + amount);
    if (settled && wheel.target === progress) {
      wheel = null;
      return;
    }
    settled = false;
    if (motion.matches) {
      animation = null;
      write(wheel.target);
    } else {
      const lastTime = animation?.kind === 'wheel' ? animation.lastTime : performance.now();
      animation = { kind: 'wheel', target: wheel.target, lastTime };
      queueFrame();
    }
    scheduleSettle();
  }

  function onScroll() {
    const top = viewport.scrollTop;
    if (Math.abs(top - expectedTop) <= 0.5) return;
    animation = null;
    wheel = null;
    direction = Math.sign(top - expectedTop);
    expectedTop = top;
    settled = false;
    progress = clamp(top / height, 0, lastScene);
    queueFrame();
    scheduleSettle();
  }

  function onTouchStart() {
    touchHeld = true;
    clearTimeout(timer);
    wheel = null;
    animation = null;
  }

  function onTouchEnd(event) {
    if (event.touches.length || !touchHeld) return;
    touchHeld = false;
    scheduleSettle();
  }

  function onResize() {
    const nextWidth = viewport.clientWidth;
    const nextHeight = viewport.clientHeight;
    if (!nextWidth || !nextHeight || (width === nextWidth && height === nextHeight)) return;
    width = nextWidth;
    height = nextHeight;
    write(progress);
  }

  function onMotionChange() {
    if (motion.matches && animation?.kind === 'settle') go(animation.target);
    else if (motion.matches && animation?.kind === 'wheel') {
      const { target } = animation;
      animation = null;
      write(target);
    } else publish();
  }

  const observer = new ResizeObserver(onResize);
  observer.observe(viewport);
  viewport.addEventListener('scroll', onScroll, { passive: true });
  viewport.addEventListener('wheel', onWheel, { passive: false });
  viewport.addEventListener('touchstart', onTouchStart, { passive: true });
  viewport.addEventListener('touchend', onTouchEnd, { passive: true });
  viewport.addEventListener('touchcancel', onTouchEnd, { passive: true });
  motion.addEventListener('change', onMotionChange);
  write(settled ? Math.round(progress) : progress);
  if (!settled) scheduleSettle();

  return {
    go,
    dispose() {
      observer.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      viewport.removeEventListener('scroll', onScroll);
      viewport.removeEventListener('wheel', onWheel);
      viewport.removeEventListener('touchstart', onTouchStart);
      viewport.removeEventListener('touchend', onTouchEnd);
      viewport.removeEventListener('touchcancel', onTouchEnd);
      motion.removeEventListener('change', onMotionChange);
    },
  };
}
