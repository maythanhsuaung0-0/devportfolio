import { useCallback, useEffect, useRef, useState } from 'react';
import { createJourneyScroll, journeyPath } from '../../utils/journeyScroll';

const anchors = ['top', 'experiments', 'about', 'contact'];

export default function useRobotJourney(viewportRef, stageRef) {
  const controller = useRef(null);
  const [scene, setScene] = useState(0);
  const [settled, setSettled] = useState(true);
  const go = useCallback(index => controller.current?.go(index), []);

  useEffect(() => {
    const viewport = viewportRef.current;
    const stage = stageRef.current;
    const actor = stage.querySelector('.robot-actor');
    const jump = actor.querySelector('.robot-jump');
    const coffee = stage.querySelector('.robot-coffee');
    const scenes = stage.querySelectorAll('.robot-scene');
    let previousScene = 0;
    let previousSettled = true;
    let previousWidth = 0;
    let previousDistance;
    let previousHeading;
    let margin;
    let travel = 0;
    let direction = 0;
    let facing = 1;
    let turn;

    function render({ progress, settled, width, reduced }) {
      const index = Math.round(progress);
      const displayProgress = reduced ? index : progress;
      if (width !== previousWidth) {
        const maxGuideWidth = Math.max(actor.offsetWidth, coffee.offsetWidth * 200 / 340);
        margin = Math.max(0.16, (maxGuideWidth / 2 + 12) / width);
        previousDistance = undefined;
        previousWidth = width;
      }
      const { x, distance, heading } = journeyPath(displayProgress, margin);
      const delta = previousDistance === undefined ? 0 : (distance - previousDistance) * width;
      if (heading !== previousHeading) {
        turn?.cancel();
        turn = undefined;
      }
      if (!reduced && Math.abs(delta) > 0.15) {
        travel += Math.abs(delta);
        const next = Math.sign(delta);
        if (direction && next !== direction) {
          turn?.cancel();
          turn = jump.animate([
            { transform: 'translateY(0)' },
            { transform: 'translateY(-25px)' },
            { transform: 'translateY(0)' },
          ], { duration: 260, easing: 'ease-in-out' });
        }
        direction = next;
        if (!turn || turn.playState === 'finished' || turn.currentTime >= 130) facing = next * heading;
      }
      if (reduced || settled) {
        if (turn?.playState === 'running') turn.cancel();
        turn = undefined;
        direction = 0;
      }
      const moving = !reduced && Math.abs(progress - index) > 0.001;
      actor.style.setProperty('--guide-offset', `${(x - 0.77) * width}px`);
      actor.style.setProperty('--gait', `${moving ? Math.sin(travel * 0.06) * 26 : 0}deg`);
      actor.dataset.facing = moving ? (facing > 0 ? 'right' : 'left') : 'front';
      actor.classList.toggle('walking', moving);
      scenes.forEach((element, i) => {
        const distance = Math.min(1, Math.abs(displayProgress - i) / 0.64);
        element.style.opacity = String(1 - distance * distance * (3 - 2 * distance));
      });
      stage.style.setProperty('--progress', displayProgress);
      previousDistance = distance;
      previousHeading = heading;

      if (index !== previousScene) {
        previousScene = index;
        setScene(index);
      }
      if (settled !== previousSettled) {
        previousSettled = settled;
        setSettled(settled);
      }
    }

    function hashScene() {
      const fragment = location.hash.slice(1);
      if (fragment === 'journey' || fragment === 'more-about') return 2;
      const index = anchors.indexOf(fragment);
      return index === -1 ? undefined : index;
    }

    const journey = createJourneyScroll({ viewport, initialScene: hashScene(), render });
    controller.current = journey;
    function onHashChange() {
      const index = hashScene();
      if (index !== undefined) journey.go(index);
    }
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      journey.dispose();
      turn?.cancel();
      controller.current = null;
    };
  }, [viewportRef, stageRef]);

  return { scene, settled, go };
}
