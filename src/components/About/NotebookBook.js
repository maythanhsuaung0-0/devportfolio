import { useLayoutEffect, useMemo, useRef } from 'react';
import { bindingOffset, bookTurnFrame, createBookTurn, turnedLeaves } from '../../../utils/notebookBook.js';
import { paperPerspective, paperStripCount } from '../../../utils/notebookCurl.js';
import NotebookPageTurn, { createSheetPainter, SheetPrint } from './NotebookPageTurn';

const face = (spread, side) => ({ page: spread[side], chapter: spread.chapter });

function buildLeaves(spreads) {
  return [
    { id: 'cover', front: { cover: true }, back: face(spreads[0], 'left'), flex: .3 },
    ...spreads.slice(0, -1).map((spread, index) => ({
      id: spread.id, front: face(spread, 'right'), back: face(spreads[index + 1], 'left'),
      flex: .92 + (index % 3) * .08,
    })),
  ];
}

export default function NotebookBook({ spreads, index, turn, pageNumbers, coverPrint, leftEntry, rightEntry, onComplete }) {
  const root = useRef(null);
  const binding = useRef(null);
  const leaves = useMemo(() => buildLeaves(spreads), [spreads]);
  const schedule = useMemo(() => turn ? createBookTurn(turn.from, turn.to) : null, [turn]);
  const stripCount = schedule?.leaves.length > 1 ? 10 : paperStripCount;

  useLayoutEffect(() => {
    const book = root.current;
    const spine = binding.current;
    const sheets = Array.from(spine.querySelectorAll('[data-leaf]'));
    const base = spine.querySelector('.notebook-rear');
    const firstRight = turnedLeaves(index);
    const frontScroll = index < 0 ? 0 : rightEntry.current?.scrollTop || 0;
    const backScroll = index < 0 ? 0 : leftEntry.current?.scrollTop || 0;
    const painters = sheets.map((sheet, i) => createSheetPainter(
      sheet, i === firstRight ? frontScroll : 0, i === firstRight - 1 ? backScroll : 0,
    ));
    const depths = new Array(sheets.length);
    let width = spine.clientWidth;
    let height = spine.clientHeight;
    let frameId;
    let start;

    function paint(progress) {
      const left = progress.filter(value => value === 1).length;
      const right = progress.filter(value => value === 0).length;
      book.dataset.leftSheets = left;
      book.dataset.rightSheets = right;
      spine.style.setProperty('--spine-offset', `${bindingOffset(progress[0], width, height)}%`);
      const rightFirst = progress.findIndex(value => value === 0);
      const leftLast = progress.lastIndexOf(1);

      sheets.forEach((sheet, i) => {
        const value = progress[i];
        const side = value === 0 ? 'right' : value === 1 ? 'left' : 'turn';
        const depth = side === 'right' ? i - rightFirst : side === 'left' ? leftLast - i : 0;
        const angle = Math.atan2(depth * 1.6, Math.max(width, 1)) * 180 / Math.PI;
        if (depths[i] !== angle) {
          depths[i] = angle;
          sheet.style.setProperty('--sheet-angle', `${angle}deg`);
        }
        if (sheet.dataset.side !== side) sheet.dataset.side = side;
        const order = String(side === 'turn'
          ? 100 + (schedule?.forward ? leaves.length - i : i)
          : side === 'left' ? 20 + i : 20 + leaves.length - i);
        if (sheet.style.zIndex !== order) sheet.style.zIndex = order;
        if (side === 'turn') painters[i](width, height, value, leaves[i].flex, schedule.forward ? 'forward' : 'backward');
      });
      base.style.setProperty('--sheet-angle', `${Math.atan2(right * 1.6, Math.max(width, 1)) * 180 / Math.PI}deg`);
    }

    const initial = leaves.map((_, i) => i < turnedLeaves(index) ? 1 : 0);
    if (!schedule) {
      paint(initial);
      const observer = new ResizeObserver(() => { width = spine.clientWidth; height = spine.clientHeight; paint(initial); });
      observer.observe(spine);
      return () => observer.disconnect();
    }

    const observer = new ResizeObserver(() => { width = spine.clientWidth; height = spine.clientHeight; });
    observer.observe(spine);
    paint(bookTurnFrame(schedule, 0, leaves.length));
    const front = sheets[firstRight]?.querySelector('[data-face="front"] .notebook-entry') || base.querySelector('.notebook-entry');
    const back = sheets[firstRight - 1]?.querySelector('[data-face="back"] .notebook-entry');
    if (front && frontScroll) front.scrollTop = frontScroll;
    if (back && backScroll) back.scrollTop = backScroll;

    function advance(now) {
      start ??= now;
      const elapsed = Math.min(schedule.duration, now - start);
      paint(bookTurnFrame(schedule, elapsed, leaves.length));
      if (elapsed < schedule.duration) frameId = requestAnimationFrame(advance);
      else onComplete();
    }

    frameId = requestAnimationFrame(advance);
    return () => { observer.disconnect(); cancelAnimationFrame(frameId); };
  }, [index, leaves, leftEntry, onComplete, rightEntry, schedule]);

  return <div className="notebook-physical" ref={root} data-animating={Boolean(turn)} aria-hidden="true" inert>
    <div className="notebook-binding" ref={binding} style={{ '--spine-offset': index < 0 ? '-50%' : '0%', '--paper-perspective': `${paperPerspective}px` }}>
      <div className="notebook-rear"><SheetPrint face={face(spreads.at(-1), 'right')} pageNumbers={pageNumbers} /></div>
      {leaves.map((leaf, i) => {
        const side = i < turnedLeaves(index) ? 'left' : 'right';
        return <div className="notebook-sheet" key={leaf.id} data-leaf={i} data-kind={i === 0 ? 'cover' : 'paper'} data-side={side}>
          <div className="notebook-sheet-flat" data-face="front">
            <SheetPrint face={leaf.front} pageNumbers={pageNumbers} coverPrint={coverPrint} />
          </div>
          <div className="notebook-sheet-flat" data-face="back">
            <SheetPrint face={leaf.back} left pageNumbers={pageNumbers} coverPrint={coverPrint} />
          </div>
          {schedule?.leaves.some(item => item.index === i) && <NotebookPageTurn leaf={leaf} pageNumbers={pageNumbers}
            coverPrint={coverPrint} stripCount={stripCount} />}
        </div>;
      })}
      <div className="notebook-spine-line" />
    </div>
  </div>;
}
