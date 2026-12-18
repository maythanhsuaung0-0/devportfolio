'use client';
import { Fragment, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import RobotGuide from './RobotGuide';
import { projectExpansionFinished } from './projectViewTransition';

gsap.registerPlugin(useGSAP);

export default function ProjectDelivery({ tools = [] }) {
  const [run, setRun] = useState(0);
  const widget = useRef(null);
  const cargo = useRef(null);

  useGSAP(() => {
    const panel = widget.current;
    const targets = [...panel.closest('.robot-detail').querySelectorAll('[data-delivery-target]')];
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const flights = [];
    let cancelled = false;
    let timer;

    const reveal = target => { target.dataset.landed = ''; };
    const detachListeners = () => {
      window.removeEventListener('scroll', finishDelivery);
      window.removeEventListener('resize', finishDelivery);
    };
    function clearFlights() {
      clearTimeout(timer);
      detachListeners();
      flights.forEach(({ pill, animation }) => {
        animation.kill();
        pill.remove();
      });
    }
    function finishDelivery() {
      clearFlights();
      panel.dataset.released = '';
      targets.forEach(reveal);
    }
    function onMotionChange() {
      if (motion.matches) finishDelivery();
    }

    function dropPills() {
      const origins = [...(cargo.current?.querySelectorAll('span') || [])];
      let remaining = targets.length;
      targets.forEach((target, index) => {
        const origin = origins[index];
        const from = origin?.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        if (!from?.width || !to.width) {
          reveal(target);
          if (--remaining === 0) finishDelivery();
          return;
        }

        const pill = document.createElement('span');
        pill.className = 'delivery-flying-pill';
        pill.textContent = origin.textContent;
        pill.setAttribute('aria-hidden', 'true');
        Object.assign(pill.style, {
          left: `${from.left}px`,
          top: `${from.top}px`,
          width: `${from.width}px`,
          height: `${from.height}px`,
          backgroundColor: getComputedStyle(target).backgroundColor,
          fontSize: getComputedStyle(origin).fontSize,
        });
        document.body.appendChild(pill);
        const dx = to.left + to.width / 2 - from.left - from.width / 2;
        const dy = to.top + to.height / 2 - from.top - from.height / 2;
        const animation = gsap.timeline({
          delay: index * .10,
          onStart: () => {
            origin.style.visibility = 'hidden';
            pill.style.visibility = 'visible';
            if (index === targets.length - 1) panel.dataset.released = '';
          },
          onComplete: () => {
            reveal(target);
            pill.remove();
            if (--remaining === 0) {
              panel.dataset.released = '';
              detachListeners();
            }
          },
        });
        animation
          .to(pill, { x: dx * .25, y: Math.max(40, dy + 55), rotation: 12, duration: .42, ease: 'power2.in' })
          .to(pill, { x: dx * .55, y: dy - 35, rotation: -5, duration: .3, ease: 'power2.out' })
          .to(pill, { x: dx, y: dy, rotation: 0, scaleX: to.width / from.width, scaleY: to.height / from.height, duration: .33, ease: 'bounce.out' });
        flights.push({ pill, animation });
      });
      if (remaining > 0) {
        window.addEventListener('scroll', finishDelivery, { passive: true });
        window.addEventListener('resize', finishDelivery, { passive: true });
      }
    }

    function start() {
      if (cancelled) return;
      if (motion.matches) {
        finishDelivery();
        return;
      }
      panel.dataset.playing = '';
      if (targets.length) timer = window.setTimeout(dropPills, 2400);
    }

    motion.addEventListener('change', onMotionChange);
    const expansion = projectExpansionFinished();
    if (expansion) expansion.then(start);
    else start();
    return () => {
      cancelled = true;
      motion.removeEventListener('change', onMotionChange);
      clearFlights();
      delete panel.dataset.playing;
      delete panel.dataset.released;
      targets.forEach(target => { delete target.dataset.landed; });
    };
  }, { dependencies: [run, tools], revertOnUpdate: true });

  return <div className="delivery-widget" ref={widget} aria-label="Project technology delivery">
    <Fragment key={run}>
      <div className="delivery-walkway"><div className="delivery-guide"><RobotGuide /></div></div>
      <div className={`delivery-courier${tools.length ? ' is-carrying' : ''}`}>
        <RobotGuide courier />
        {tools.length > 0 && <>
          <div className="delivery-cargo" ref={cargo} aria-hidden="true">
            {tools.map((tool, index) => <span key={`${tool}-${index}`}>{tool}</span>)}
          </div>
          <svg className="delivery-arms" viewBox="0 0 200 205" aria-hidden="true">
            <g stroke="#181818" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M47 113 Q17 127 27 150 L43 160"/>
              <path d="M151 113 Q181 127 172 150 L157 160"/>
            </g>
            <rect x="33" y="157" width="134" height="10" rx="4" fill="#f6d28d" stroke="#181818" strokeWidth="2.5"/>
            <g fill="#f6d28d" stroke="#181818" strokeWidth="2.5">
              <circle cx="43" cy="160" r="7"/><circle cx="157" cy="160" r="7"/>
            </g>
          </svg>
        </>}
      </div>
    </Fragment>
    <div className="delivery-labels"><span>MAY&apos;S GUIDE</span><span>STACK DELIVERY</span></div>
    <button type="button" onClick={() => setRun(value => value + 1)}>↻ Replay delivery</button>
  </div>;
}
