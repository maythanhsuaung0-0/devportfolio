import { useEffect, useLayoutEffect, useRef } from 'react';
import RobotGuide from '../RobotGuide';

function handoff(source, destination) {
  const from = source.getBoundingClientRect();
  const to = destination.getBoundingClientRect();
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const y = to.bottom - from.bottom;
  const scale = to.width / from.width;
  return [
    { transform: 'translate(0, 0) scale(1)', offset: 0 },
    { transform: `translate(${x * 0.52}px, ${y * 0.52 - 28}px) scale(${(1 + scale) / 2})`, offset: 0.52 },
    { transform: `translate(${x}px, ${y}px) scale(${scale})`, offset: 1 },
  ];
}

export default function NotebookRobot({ actor, arrived, page, last }) {
  const slot = useRef(null);
  const pose = useRef(null);
  const waved = useRef(false);
  const animation = useRef(null);
  const previousPage = useRef(page.id);

  useEffect(() => {
    const guide = actor.current;
    const companion = slot.current;
    const motion = guide.querySelector('.notebook-guide-motion');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let waveTimer;

    function dock() {
      companion.dataset.docked = '';
      guide.dataset.notebookSeated = '';
      if (!reduce.matches && !waved.current) {
        waved.current = true;
        companion.dataset.wave = '';
        waveTimer = setTimeout(() => { delete companion.dataset.wave; }, 760);
      }
    }

    function undock() {
      delete companion.dataset.docked;
      delete companion.dataset.wave;
      delete guide.dataset.notebookSeated;
    }

    function onMotionChange(event) {
      if (!event.matches) return;
      animation.current?.cancel();
      if (arrived) dock();
    }
    reduce.addEventListener('change', onMotionChange);

    if (arrived) {
      if (reduce.matches) dock();
      else {
        animation.current = motion.animate(handoff(motion, companion), {
          duration: 530, easing: 'cubic-bezier(.32,.64,.32,1)',
        });
        animation.current.onfinish = dock;
      }
    } else if (Object.hasOwn(companion.dataset, 'docked')) {
      const frames = reduce.matches ? null : handoff(motion, companion).reverse().map(frame => ({ ...frame, offset: 1 - frame.offset }));
      undock();
      if (frames) animation.current = motion.animate(frames, { duration: 300, easing: 'ease-out' });
    }

    return () => {
      animation.current?.cancel();
      animation.current = null;
      clearTimeout(waveTimer);
      delete companion.dataset.wave;
      reduce.removeEventListener('change', onMotionChange);
    };
  }, [actor, arrived]);

  useEffect(() => {
    const guide = actor.current;
    return () => { delete guide.dataset.notebookSeated; };
  }, [actor]);

  useLayoutEffect(() => {
    if (page.id === previousPage.current) return;
    previousPage.current = page.id;
    if (!arrived || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const transforms = last ? ['none', 'translateY(-13px) rotate(4deg)', 'none']
      : page.chapter === 'work' ? ['none', 'translateY(3px) rotate(6deg)', 'none']
      : ['none', 'rotate(-5deg)', 'none'];
    const reaction = pose.current.animate(transforms.map(transform => ({ transform })), {
      duration: last ? 440 : 330, easing: 'ease-in-out',
    });
    return () => reaction.cancel();
  }, [arrived, last, page]);

  return <div className="notebook-companion" data-chapter={page.chapter} ref={slot} aria-hidden="true">
    <div className="notebook-robot-pose" ref={pose}>
      <RobotGuide reading={page.chapter} guitar={page.id === 'outside-of-coding'} />
    </div>
  </div>;
}
